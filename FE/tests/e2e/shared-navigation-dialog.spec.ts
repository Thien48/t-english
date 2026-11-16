import { test, expect } from "./fixtures";
import { floatingDictionaryCopy } from "@/i18n/floating-dictionary";
import { revealDictionaryLauncher } from "./dictionary-launcher";
import { endingPronunciationCopy } from "@/i18n/ending-pronunciation";

for (const theme of ["light", "dark"]) for (const width of [375, 768, 1024, 1440]) {
  test(`navigation and modal ${theme} ${width}px`, async ({ page, context }, testInfo) => {
    await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(value => { localStorage.setItem("theme", value); localStorage.setItem("tenglish-locale", "vi"); }, theme);
    for (const base of ["/home", "/guest"]) {
      await page.goto(`${base}/ipa`);
      await page.keyboard.press("Tab");
      await expect(page.getByRole("link", { name: "Đến nội dung chính" })).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.locator("#learning-main")).toBeFocused();
      await expect(page.locator(`.learning-sidebar a[href="${base}/ipa"]`)).toHaveAttribute("aria-current", "page");
      const launcher = await revealDictionaryLauncher(page);
      await launcher.click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      expect(await dialog.evaluate(element => element.matches(":modal"))).toBe(true);
      expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
      await page.locator(".learning-logo").evaluate((element: HTMLElement) => element.focus());
      expect(await dialog.evaluate(element => element.contains(document.activeElement))).toBe(true);
      await page.keyboard.press("Shift+Tab");
      expect(await dialog.evaluate(element => element.contains(document.activeElement))).toBe(true);
      const close = dialog.getByRole("button", { name: endingPronunciationCopy.vi.close });
      expect((await close.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (base === "/guest") await page.screenshot({ path: testInfo.outputPath(`dialog-${theme}-${width}.png`) });
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(launcher.or(page.getByRole("button", { name: floatingDictionaryCopy.vi.reveal, exact: true }))).toBeFocused();
      expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
      await (await revealDictionaryLauncher(page)).click();
      await page.mouse.click(2, 2);
      await expect(dialog).toHaveCount(0);
      await expect(launcher.or(page.getByRole("button", { name: floatingDictionaryCopy.vi.reveal, exact: true }))).toBeFocused();
    }
  });
}
