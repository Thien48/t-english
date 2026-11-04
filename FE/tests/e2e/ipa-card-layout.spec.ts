import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";

for (const theme of ["light", "dark"]) {
  for (const width of [320, 375, 430, 768, 1024, 1440]) {
    test(`IPA cards ${width}px ${theme}: readable targets and no overlap`, async ({ page, context }, testInfo) => {
      test.skip(testInfo.project.name !== "desktop", "Explicit viewport matrix runs once.");
      await page.setViewportSize({ width, height: 900 });
      await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
      await page.addInitScript(theme => localStorage.setItem("theme", theme), theme);
      await page.goto("/home/ipa");
      const card = page.locator(".ipa-lesson-card").first();
      await expect(card.getByRole("button", { name: "Đánh dấu hoàn thành" })).toBeEnabled();
      for (const size of ["M", "L"]) {
        // Exercise the same CSS preference applied by the global size control.
        await page.locator("html").evaluate((node, size) => { node.dataset.textSize = size; }, size);
        const problems = await page.locator(".ipa-lesson-card").evaluateAll(cards => cards.flatMap(card => {
          const bounds = card.getBoundingClientRect();
          const errors: string[] = [];
          const controls = [...card.querySelectorAll("button")];
          for (const el of [...controls, ...card.querySelectorAll("h3, p, strong")]) {
            const r = el.getBoundingClientRect();
            if (r.left < bounds.left || r.right > bounds.right || el.scrollWidth > el.clientWidth + 1) errors.push("clipped: " + el.textContent);
            if (el.tagName === "BUTTON" && (r.width < 44 || r.height < 44)) errors.push("target: " + el.textContent);
          }
          controls.forEach((a, i) => controls.slice(i + 1).forEach(b => {
            const x = a.getBoundingClientRect(), y = b.getBoundingClientRect();
            if (x.left < y.right && x.right > y.left && x.top < y.bottom && x.bottom > y.top) errors.push("overlap");
          }));
          return errors;
        }));
        expect(problems, `${width}px ${size}`).toEqual([]);
        const rowPositions = await page.locator(".ipa-lesson-card").evaluateAll(cards => cards.map(card => ({
          row: Math.round(card.getBoundingClientRect().top),
          listen: card.querySelector(":scope > button")!.getBoundingClientRect().top,
          examples: card.querySelector(".ipa-examples")!.getBoundingClientRect().top,
        })));
        for (const position of rowPositions) {
          const first = rowPositions.find(item => item.row === position.row)!;
          expect(Math.abs(position.listen - first.listen)).toBeLessThan(1);
          expect(Math.abs(position.examples - first.examples)).toBeLessThan(1);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        if (size === "M") {
          await card.scrollIntoViewIfNeeded();
          await page.screenshot({ path: testInfo.outputPath("cards.png") });
          expect((await new AxeBuilder({ page }).include(".ipa-lessons-grid").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
        }
      }
    });
  }
}
