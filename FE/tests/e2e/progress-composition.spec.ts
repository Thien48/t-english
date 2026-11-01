import { test, expect } from "./fixtures";

for (const theme of ["light", "dark"]) test(`learning history composition ${theme}`, async ({ page, context }, info) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(value => { localStorage.setItem("theme", value); localStorage.setItem("tenglish-locale", "vi"); }, theme);
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/home/history");
    await expect(page.getByRole("heading", { name: "Tiến độ học tập" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Chuỗi ngày học của bạn" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Lịch sử bài tập" })).toBeVisible();
    const resume = page.getByRole("button", { name: "Tiếp tục bài học" });
    await expect(resume).toBeVisible();
    expect((await resume.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(page.getByRole("button", { name: "Tiếp", exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width === 375 || width === 1440) await page.screenshot({ path: info.outputPath(`history-${width}.png`) });
  }
});
