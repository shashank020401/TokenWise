import {test,expect} from "@playwright/test";

test("loading screen before startup", async ({page}, info) => {
  let resume!: () => void;
  const hold = new Promise<void>(resolve => { resume = resolve; });
  await page.route("**/assets/index-*.js", async route => {
    await hold;
    await route.continue();
  });
  await page.goto("/", {waitUntil:"commit"});
  const loader = page.getByRole("status", {name:"Loading TokenWise"});
  await expect(loader).toBeVisible();
  await loader.locator("img").evaluate((img: HTMLImageElement) => img.decode());
  await page.screenshot({path:info.outputPath("loader.png"), animations:"disabled"});
  resume();
  await expect(loader).toBeHidden({timeout:30000});
});
