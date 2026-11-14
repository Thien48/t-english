import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";

for (const locale of ["vi", "en", "es", "ja"] as const) {
  test(`LOCALE-001 visual matrix ${locale}`, async ({ page, context }, info) => {
    test.skip(info.project.name !== "desktop", "Explicit viewport matrix");
    test.setTimeout(180_000);
    const output = resolve("../docs/reviews/evidence/locale-001/v2-final");
    mkdirSync(output, { recursive: true });
    await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
    for (const width of [375, 768, 1440]) for (const theme of ["light", "dark"]) for (const size of ["S", "M", "L"]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.addInitScript(({ locale, theme, size }) => {
        localStorage.setItem("tenglish-locale", locale);
        localStorage.setItem("theme", theme);
        localStorage.setItem("tenglish-text-size", size);
      }, { locale, theme, size });
      for (const [route, state] of [["/home/english", "navigation"], ["/home/songs", "unavailable"]]) {
        await page.goto(route);
        await expect(page.locator("html")).toHaveAttribute("data-text-size", size);
        await expect(page.locator("html")).toHaveClass(new RegExp(theme));
        await expect(page.locator("main").first()).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await expect(page.locator("a[href='/home/songs'],a[href='/home/course']")).toHaveCount(0);
        expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
        if (state === "navigation") {
          const title = page.getByRole("heading", { name: "IPA Foundation", exact: true });
          expect(await title.evaluate(el => {
            const node = el.firstChild!;
            const range = document.createRange();
            range.setStart(node, 4);
            range.setEnd(node, 14);
            return range.getClientRects().length;
          }), "Foundation must not split inside the word").toBe(1);
        }
        if (state === "unavailable") {
          const back = page.locator(".section-placeholder a");
          await back.focus();
          await page.keyboard.press("Shift+Tab");
          await page.keyboard.press("Tab");
          await expect(back).toBeFocused();
          const focus = await back.evaluate(el => { const s = getComputedStyle(el); return { outline: s.outlineStyle, shadow: s.boxShadow }; });
          expect(focus.outline !== "none" || focus.shadow !== "none").toBe(true);
          expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        }
        await page.screenshot({ path: resolve(output, `${locale}-${width}-${theme}-${size}-${state}.png`), fullPage: true });
        if (state === "navigation" && width === 375) {
          await page.locator(".mobile-menu-button").click();
          await expect(page.locator(".mobile-menu-button")).toHaveAttribute("aria-expanded", "true");
          await expect(page.locator("a[href='/home/songs'],a[href='/home/course']")).toHaveCount(0);
          await page.screenshot({ path: resolve(output, `${locale}-${width}-${theme}-${size}-menu.png`), fullPage: true });
        }
      }
    }
  });
}
