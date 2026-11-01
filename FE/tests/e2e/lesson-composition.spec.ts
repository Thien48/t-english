import { test, expect } from "./fixtures";

for (const theme of ["light", "dark"]) test(`lesson selection composition ${theme}`, async ({ page, context }, info) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(value => { localStorage.setItem("theme", value); localStorage.setItem("tenglish-locale", "vi"); }, theme);
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const base of ["home", "guest"]) for (const section of ["reading", "listening"]) {
      await page.goto(`/${base}/${section}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const start = page.getByRole("button", { name: section === "reading" ? /^Bắt đầu đọc:/ : /^Bắt đầu nghe:/ }).first();
      await expect(start).toBeVisible();
      expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: info.outputPath(`${base}-${section}-${width}.png`) });
    }
  }
});
