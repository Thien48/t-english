import { test, expect } from "./fixtures";

for (const theme of ["light", "dark"]) for (const width of [375, 768, 1024, 1440]) {
  test(`shared foundation ${theme} at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    await page.goto("/login");
    await expect(page.locator("html")).toHaveClass(new RegExp(theme));
    const action = page.locator('.google-button[href="/oauth2/authorization/google"]');
    await expect(action).toBeVisible();
    const colors = await action.evaluate(element => {
      const style = getComputedStyle(element);
      return { background: style.backgroundColor, foreground: style.color };
    });
    const luminance = (color: string) => {
      const values = color.match(/\d+/g)!.slice(0, 3).map(Number).map(value => {
        const channel = value / 255;
        return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
      });
      return values[0] * .2126 + values[1] * .7152 + values[2] * .0722;
    };
    const values = [luminance(colors.background), luminance(colors.foreground)];
    expect((Math.max(...values) + .05) / (Math.min(...values) + .05)).toBeGreaterThanOrEqual(4.5);
    await action.focus();
    expect(await action.evaluate(element => getComputedStyle(element).outlineStyle)).toBe("solid");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`foundation-${theme}-${width}.png`) });
  });
}
