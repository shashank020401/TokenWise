import { test, expect, type Page, type Route } from "@playwright/test";

const token = "a".repeat(64);
const unsubscribeToken = "b".repeat(64);
async function mockApi(page: Page, pattern: string, handler: (route: Route) => Promise<void>) {
  await page.route(pattern, async route => {
    if (route.request().method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: {
        "access-control-allow-origin": "http://127.0.0.1:5184",
        "access-control-allow-methods": "POST, OPTIONS",
        "access-control-allow-headers": "content-type",
        "access-control-allow-credentials": "true",
      } });
      return;
    }
    await handler(route);
  });
}
const headers = { "access-control-allow-origin": "http://127.0.0.1:5184", "access-control-allow-credentials": "true" };

test("explicit opt-in requests confirmation without claiming active subscription", async ({ page }) => {
  await mockApi(page, "**/subscriptions", async route => {
    expect(route.request().postDataJSON()).toEqual({ email: "test@example.com", consent: true });
    await route.fulfill({ status: 202, headers, json: { success: true, message: "If confirmation is needed, check your inbox for a confirmation link." } });
  });
  await page.goto("/pricing-updates");
  await page.getByLabel("Email address").fill("test@example.com");
  const submit = page.getByRole("button", { name: "Request pricing updates" });
  await expect(submit).toBeDisabled();
  await page.getByRole("checkbox").check();
  await submit.click();
  await expect(page.getByRole("heading", { name: "Request received." })).toBeVisible();
  await expect(page.getByText("Your subscription is not active until you confirm.", { exact: false })).toBeVisible();
});

test("confirmation waits for explicit click, then supports unsubscribe", async ({ page }) => {
  let confirms = 0;
  await mockApi(page, "**/subscriptions/confirm", async route => {
    confirms++;
    expect(route.request().postDataJSON()).toEqual({ token });
    await route.fulfill({ status: 200, headers, json: { success: true, message: "Your TokenWise pricing subscription is active.", unsubscribeToken } });
  });
  await mockApi(page, "**/subscriptions/unsubscribe", async route => {
    expect(route.request().postDataJSON()).toEqual({ token: unsubscribeToken });
    await route.fulfill({ status: 200, headers, json: { success: true, message: "You have unsubscribed from TokenWise pricing updates." } });
  });
  await page.goto("/pricing-updates/confirm#token=" + token);
  await expect(page.getByRole("heading", { name: "Confirm your subscription." })).toBeVisible();
  await expect(page).toHaveURL(/\/pricing-updates\/confirm$/);
  expect(confirms).toBe(0);
  await page.getByRole("button", { name: "Confirm subscription" }).click();
  await expect(page.getByRole("heading", { name: "You're subscribed." })).toBeVisible();
  expect(confirms).toBe(1);
  await page.getByRole("link", { name: "Unsubscribe now" }).click();
  await expect(page.getByRole("heading", { name: "Manage your preferences." })).toBeVisible();
  await page.getByRole("button", { name: "Unsubscribe", exact: true }).click();
  await expect(page.getByRole("heading", { name: "You're unsubscribed." })).toBeVisible();
});

test("invalid link does not submit a request", async ({ page }) => {
  let calls = 0;
  await mockApi(page, "**/subscriptions/confirm", async route => { calls++; await route.abort(); });
  await page.goto("/pricing-updates/confirm#token=invalid");
  await expect(page.getByRole("heading", { name: "This link is unavailable." })).toBeVisible();
  expect(calls).toBe(0);
});

test("expired confirmation stays unconfirmed", async ({ page }) => {
  await mockApi(page, "**/subscriptions/confirm", async route => {
    await route.fulfill({ status: 400, headers, json: { success: false, code: "BAD_REQUEST", message: "Invalid or expired confirmation link.", retryable: false } });
  });
  await page.goto("/pricing-updates/confirm#token=" + token);
  await page.getByRole("button", { name: "Confirm subscription" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByRole("heading", { name: "You're subscribed." })).toHaveCount(0);
});
