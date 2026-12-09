import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";
import { japaneseKanaCopy } from "@/i18n/japanese-kana";

// JPN-010: kana practice for a guest, keyboard only for the type mode; axe in light and dark. Captures when JPN010_RUN is set.
const q = japaneseKanaCopy.vi.quiz;
const run = process.env.JPN010_RUN;
const smallTargets = (page: Page) => page.locator("main button, main label:has(input), main input").evaluateAll(nodes => nodes.filter(node => {
  const box = node.getBoundingClientRect(); return box.width > 0 && (box.width < 44 || box.height < 44);
}).map(node => node.textContent));

for (const theme of ["light", "dark"] as const) {
  test(`kana practice: choose and type rounds (${theme})`, async ({ page }, info) => {
    await page.addInitScript(([th]) => { localStorage.setItem("theme", th); localStorage.setItem("tenglish-locale", "vi"); }, [theme]);
    await page.goto("/guest/japanese-kana");
    const check = async (name: string) => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: no horizontal scroll`).toBe(true);
      expect(await smallTargets(page), name).toEqual([]);
      expect((await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
      if (run) { const dir = resolve(__dirname, "../../../docs/reviews/evidence/JPN-010", run); mkdirSync(dir, { recursive: true }); await page.screenshot({ path: resolve(dir, `${info.project.name}-${theme}-${name}.png`), fullPage: true }); }
    };
    await page.getByRole("button", { name: q.tab }).click();
    await page.getByText(q.scripts.mixed).click();
    await check("setup");
    await page.getByRole("button", { name: q.start }).click();
    await expect(page.getByText(q.progress(1, 20))).toBeVisible();
    await check("question");
    await page.getByRole("group", { name: q.prompt }).getByRole("button").first().click();
    await expect(page.getByRole("button", { name: q.hear })).toBeVisible();
    await expect(page.getByRole("button", { name: q.next })).toBeFocused();
    await check("feedback");
    for (let n = 1; n < 20; n++) {
      await page.keyboard.press("Enter");
      await page.getByRole("group", { name: q.prompt }).getByRole("button").first().click();
    }
    await page.getByRole("button", { name: q.finish }).click();
    await expect(page.getByRole("heading", { name: q.resultTitle })).toBeFocused();
    await check("result");

    // Type mode by keyboard only.
    await page.getByRole("button", { name: q.setup }).click();
    await page.getByText(q.modes.type).click();
    await page.getByRole("button", { name: q.start }).click();
    const box = page.getByRole("textbox", { name: q.typeLabel });
    await expect(box).toBeFocused();
    await page.keyboard.type("zz"); await page.keyboard.press("Enter");
    await expect(page.getByText(/^Chưa đúng — đáp án: /)).toBeVisible();
    await check("type-feedback");
    await page.keyboard.press("Enter");
    await expect(page.getByText(q.progress(2, 20))).toBeVisible();
  });
}
