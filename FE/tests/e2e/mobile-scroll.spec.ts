import { test, expect } from "./fixtures";

test("mobile learning pages stay within the viewport with a sticky header", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => localStorage.setItem("tenglish-text-size", "L"));
  for (const section of ["ipa", "listening", "reading", "speaking", "teleprompter"]) {
    await page.goto(`/guest/${section}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.evaluate(() => window.scrollTo(0, 400));
    const header = await page.locator(".learning-header").boundingBox();
    expect(header).not.toBeNull();
    expect(Math.abs(header!.y)).toBeLessThanOrEqual(1);
    expect(header!.height).toBeLessThan(370);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
