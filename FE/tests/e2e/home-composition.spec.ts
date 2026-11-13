import { test, expect } from "./fixtures";
for (const theme of ["light", "dark"]) test(`login and home composition ${theme}`, async ({ page, context }, info) => {
  await page.addInitScript(value => localStorage.setItem("theme", value), theme);
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/login");
    await expect(page.locator(".google-button").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(`login-${width}.png`) });
    await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
    await page.goto("/home/english");
    await expect(page.locator(".course-card")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(`home-${width}.png`) });
    await context.clearCookies();
  }
});
