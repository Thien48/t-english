import { test, expect } from "./fixtures";

for (const theme of ["light", "dark"]) test(`IPA and Speaking composition ${theme}`, async ({ page, context }, info) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(value => { localStorage.setItem("theme", value); localStorage.setItem("tenglish-locale", "vi"); }, theme);
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const base of ["home", "guest"]) for (const section of ["ipa", "speaking"]) {
      await page.goto(`/${base}/${section}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const primary = section === "ipa" ? page.getByRole("button", { name: "Làm bài kiểm tra" }) : page.getByRole("button", { name: /^Luyện chủ đề:/ }).first();
      await expect(primary).toBeVisible();
      expect((await primary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      if (section === "ipa") await expect(page.locator(".ipa-lesson-card").first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (width === 375 || width === 1440) await page.screenshot({ path: info.outputPath(`${base}-${section}-${width}.png`) });
    }
  }
});
