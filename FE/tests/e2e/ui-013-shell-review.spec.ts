import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";

// UI-013 visual review: captures the shared shell at the required widths in both themes.
// Run with UI013_RUN=<run-id>; images land in docs/reviews/evidence/UI-013/<run-id>/ (outside test-results).
const run = process.env.UI013_RUN ?? "local";
const out = resolve(__dirname, "../../../docs/reviews/evidence/UI-013", run);
const widths = [390, 768, 1280, 1440];
const origin = "http://127.0.0.1:3100";

test.describe.configure({ mode: "serial" });

for (const theme of ["light", "dark"] as const) test(`UI-013 shell capture ${theme}`, async ({ page, context, progress }, info) => {
  test.skip(info.project.name !== "desktop", "Widths are set explicitly; one project is enough.");
  test.setTimeout(240_000);
  mkdirSync(out, { recursive: true });
  await page.addInitScript(value => localStorage.setItem("theme", value), theme);
  const shot = async (name: string, width: number) => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}-${width} overflow`).toBe(true);
    await expect(page.locator("html")).toHaveClass(new RegExp(theme === "dark" ? "dark" : "^(?!.*dark)"));
    await page.screenshot({ path: resolve(out, `${name}-${width}-${theme}.png`), fullPage: true });
  };
  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
    await context.clearCookies();
    await page.goto("/login");
    await expect(page.locator(".google-button").first()).toBeVisible();
    await shot("login", width);

    await context.addCookies([{ name: "e2e_admin", value: "2", url: origin }]);
    await page.goto("/home");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await shot("chooser", width);

    await page.goto("/home/english");
    await expect(page.locator("#learning-main a[href='/home/ipa']").first()).toBeVisible();
    await shot("english-home", width);
    expect((await new AxeBuilder({ page }).include(".learning-header").include(".learning-sidebar").withTags(["wcag2a", "wcag2aa"]).analyze()).violations, `shell axe ${width}`).toEqual([]);
    for (const target of await page.locator(".learning-header a:visible, .learning-header button:visible").all()) {
      const box = await target.boundingBox();
      if (width > 760 && box) expect(Math.min(box.width, box.height), `header target ${await target.getAttribute("aria-label") ?? await target.textContent()} at ${width}`).toBeGreaterThanOrEqual(32);
    }

    if (width <= 760) {
      await page.locator(".mobile-menu-button:visible").click();
      await expect(page.locator(".learning-sidebar.open")).toBeVisible();
      await page.screenshot({ path: resolve(out, `nav-open-${width}-${theme}.png`) });
      await page.locator(".mobile-menu-button:visible").click();
    } else {
      await page.locator(".features-menu > button").click();
      await expect(page.locator(".features-popover")).toBeVisible();
      await page.screenshot({ path: resolve(out, `features-open-${width}-${theme}.png`) });
      await page.keyboard.press("Escape");
      await page.locator(".features-menu > button").click();
    }

    for (const mode of ["success", "empty", "unavailable"] as const) {
      progress.mode = mode;
      await page.goto("/home/history");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await page.waitForLoadState("networkidle");
      await shot(`history-${mode}`, width);
    }
    progress.mode = "success";
  }
});
