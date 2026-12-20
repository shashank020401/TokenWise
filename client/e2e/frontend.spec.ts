import { test, expect } from "@playwright/test";

for (const route of ["/", "/optimizer", "/methodology", "/privacy", "/results/demo", "/report/demo", "/missing", "/results/offline", "/report/offline"]) {
  test(route, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(route);
    await expect(page.locator("main h1").first()).toBeVisible({ timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    const clipped = await page.locator("main :is(h1,h2,button,input,select)").evaluateAll(nodes =>
      nodes.filter(el => {
        const rect = el.getBoundingClientRect();
        return rect.width && el.checkVisibility({checkOpacity:true}) && (rect.left < -2 || rect.right > innerWidth + 2);
      }).map(el => el.outerHTML.slice(0,90)));
    expect(clipped).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("configure, persist, duplicate, delete and reset", async ({page}) => {
  await page.goto("/optimizer");
  const button = (name: string) => page.getByRole("button", {name, exact:true});
  await page.getByRole("button",{name:/Manual Configuration/}).click();
  const addWorkload = page.getByRole("region",{name:"Workload configuration"}).getByRole("button",{name:"Add Workload"});
  await expect(addWorkload).toBeEnabled({ timeout: 30000 });
  await addWorkload.click();
  await expect(page.locator("#workload-name")).toHaveAttribute("aria-invalid","true");
  await page.locator("#workload-name").fill("Frontend QA");
  for (const id of ["workload-task","workload-quality"]) await page.locator("#"+id).selectOption({index:1});
  await page.getByRole("button",{name:/OpenAI/i}).first().click();
  await button("Select GPT-6.2 Sol").click();
  for (const id of ["monthly-requests","input-tokens","output-tokens"]) await page.locator("#"+id).fill("1000");
  for (const field of await page.locator('input[placeholder="%"]').all()) await field.fill("25");
  await page.getByRole("region",{name:"Workload configuration"}).getByRole("button",{name:"Add Workload"}).click();
  await expect(button("Edit Frontend QA")).toBeVisible();
  await page.reload();
  await button("Duplicate Frontend QA").click();
  await expect(page.getByRole("button",{name:/^Edit Frontend QA/})).toHaveCount(2);
  await button("Delete Frontend QA").click();
  await button("Delete").click();
  await expect(button("Edit Frontend QA")).toHaveCount(0);
  await button("Reset Workspace").click();
  await page.getByLabel("Confirm workspace reset").getByText("Reset Workspace",{exact:true}).click();
  await expect(page.getByRole("button",{name:/^Edit Frontend QA/})).toHaveCount(0);
});

test("FAQ, footer navigation and strategies", async ({page}) => {
  await page.goto("/");
  const search = page.getByLabel("Search questions and answers");
  await search.fill("cost");
  await page.getByLabel("Clear search").click();
  await expect(search).toHaveValue("");
  await page.getByRole("link",{name:"Optimization Strategies",exact:true}).click();
  await expect(page.locator("#strategies h2")).toBeInViewport();
  const selected = page.locator("#strategies [aria-pressed=true]");
  const first = (await selected.textContent())!;
  await page.getByLabel("Next strategy").click();
  await expect(selected).not.toHaveText(first);
  await page.getByLabel("Previous strategy").click();
  await expect(selected).toHaveText(first);
});

test("demo chart and report details", async ({page}) => {
  await page.goto("/results/demo");
  const annual = page.getByRole("group", { name: "Cost comparison period" }).getByRole("button", { name: "annual" });
  await annual.click();
  await expect(annual).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link",{name:/Preview public report/}).click();
  const details = page.locator("details").first();
  await details.locator("summary").click();
  await expect(details).toHaveJSProperty("open",true);
});

test("privacy exposure toggle and navigation", async ({page,isMobile}) => {
  await page.goto("/privacy");
  const toggle = page.locator("main button[aria-pressed]").first();
  await toggle.waitFor();
  const before = await toggle.getAttribute("aria-pressed");
  await toggle.click();
  await expect(toggle).not.toHaveAttribute("aria-pressed",before!);
  if(isMobile) await page.getByLabel("Open navigation menu").click();
  await page.getByRole("navigation",{name:isMobile?"Mobile navigation":"Main navigation"}).getByRole("link",{name:/Optimizer/i}).click();
  await expect(page.getByRole("button",{name:/Manual Configuration/})).toBeVisible();
});



