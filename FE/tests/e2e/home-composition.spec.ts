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
    await page.goto("/home");
    await expect(page.getByRole("heading", { level: 1, name: "Bạn muốn học ngôn ngữ nào?" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(`course-chooser-${width}.png`) });
    await page.goto("/guest");
    await expect(page.getByRole("heading", { level: 1, name: "Bạn muốn học ngôn ngữ nào?" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(`guest-course-chooser-${width}.png`) });
    await page.goto("/home/english");
    const ipaCourse = page.locator("#learning-main a[href='/home/ipa']").first();
    await expect(ipaCourse).toContainText("IPA Foundation");
    await expect(ipaCourse).toBeVisible();
    if (width === 375) {
      const header = await page.locator(".learning-header").boundingBox();
      const selector = await page.locator(".course-switch").boundingBox();
      expect(header && header.height).toBeLessThan(70);
      if (header && selector) expect(selector.y + selector.height).toBeLessThan(header.y + header.height);
      else throw new Error("Mobile course selector/header is not rendered");
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(`home-${width}.png`) });
    await context.clearCookies();
  }
});
