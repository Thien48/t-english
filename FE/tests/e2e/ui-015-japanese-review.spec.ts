import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";

// UI-015 visual review of the Japanese course screens. Run with UI015_RUN=<run-id>;
// images land in docs/reviews/evidence/UI-015/<run-id>/ (outside test-results).
const run = process.env.UI015_RUN ?? "local";
const out = resolve(__dirname, "../../../docs/reviews/evidence/UI-015", run);
const widths = [320, 375, 768, 1024, 1440, 1920];
// Vocabulary on a phone opens the verbs, whose rows carry the "show forms" button.
const screens = [
  ["catalog", "/guest/japanese"], ["vocabulary", "/guest/japanese-vocabulary"], ["grammar", "/guest/japanese-grammar"],
  ["practice", "/guest/japanese-practice"], ["translate", "/guest/japanese-translate"],
] as const;

for (const theme of ["light", "dark"] as const) test(`UI-015 Japanese capture ${theme}`, async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Widths are set explicitly; one project is enough.");
  test.setTimeout(240_000);
  mkdirSync(out, { recursive: true });
  await page.addInitScript(value => { localStorage.setItem("theme", value); localStorage.setItem("tenglish-locale", "vi"); }, theme);
  await page.route("**/api/v1/auth/csrf", route => route.fulfill({ status: 200, json: { token: "fixture-csrf", headerName: "X-XSRF-TOKEN" } }));
  await page.route("**/api/v1/translate/reading", route => route.fulfill({ status: 200, json: { reading: "Gaikokugo ga wakaranakute mo ii desu." } }));
  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 700 ? 812 : 900 });
    for (const [name, path] of screens) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} overflow ${width}`).toBe(true);
      if (name === "catalog") {
        const geometry = await page.evaluate(() => {
          const dock = document.querySelector("[data-ui-015-catalog-dock]")!.getBoundingClientRect();
          const list = document.querySelector("[data-ui-015-catalog-list]")!.getBoundingClientRect();
          return { dock: [dock.top, dock.bottom], list: [list.top, list.bottom], sticky: document.querySelector("[data-ui-015-catalog-dock]")!.getAttribute("data-sticky") };
        });
        const overlaps = geometry.dock[0] < geometry.list[1] && geometry.dock[1] > geometry.list[0];
        expect(overlaps, `catalog dock overlaps list on initial view at ${width}px: ${JSON.stringify(geometry)}`).toBe(false);
      }
      await page.screenshot({ path: resolve(out, `${name}-${width}-${theme}.png`) });
      // Sticky view switches: scroll down and check what stays under the header.
      await page.mouse.wheel(0, 1200);
      await page.waitForTimeout(150);
      await page.screenshot({ path: resolve(out, `${name}-${width}-${theme}-scrolled.png`) });
      if (name === "vocabulary") {
        await page.evaluate(() => scrollTo(0, 0));
        await page.getByRole("button", { name: /Động từ/ }).click();
        await page.getByRole("button", { name: "Xem cách chia" }).first().click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `verbs overflow ${width}`).toBe(true);
        await page.getByRole("button", { name: "Ẩn cách chia" }).first().scrollIntoViewIfNeeded();
        await page.screenshot({ path: resolve(out, `vocabulary-verbs-${width}-${theme}.png`) });
      }
    }
  }
});
