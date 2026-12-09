import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";
import { japaneseKanaCopy } from "@/i18n/japanese-kana";

// JPN-009: kana chart for a guest; layout matrix with axe in light and dark. Captures (V2) when JPN009_RUN is set.
const t = japaneseKanaCopy.vi;
const run = process.env.JPN009_RUN;
const smallTargets = (page: Page) => page.locator("main button, main label:has(input)").evaluateAll(nodes => nodes.filter(node => {
  const box = node.getBoundingClientRect(); return box.width > 0 && (box.width < 44 || box.height < 44);
}).map(node => node.textContent));

for (const theme of ["light", "dark"] as const) {
  test(`kana chart: scripts, groups, self-test (${theme})`, async ({ page }, info) => {
    await page.addInitScript(([th]) => { localStorage.setItem("theme", th); localStorage.setItem("tenglish-locale", "vi"); }, [theme]);
    await page.goto("/guest/japanese-kana");
    await expect(page.getByRole("heading", { level: 1, name: t.title })).toBeVisible();
    const chart = page.getByRole("region", { name: `${t.scripts.hiragana} · ${t.groups.basic}` });
    await expect(chart.getByRole("button")).toHaveCount(46);
    const check = async (name: string) => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: no horizontal scroll`).toBe(true);
      expect(await smallTargets(page), name).toEqual([]);
      expect((await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
      if (run) { const dir = resolve(__dirname, "../../../docs/reviews/evidence/JPN-009", run); mkdirSync(dir, { recursive: true }); await page.screenshot({ path: resolve(dir, `${info.project.name}-${theme}-${name}.png`), fullPage: true }); }
    };
    await check("hiragana");
    await page.getByRole("button", { name: t.scripts.both }).click();
    await page.getByRole("button", { name: new RegExp(t.groups.combo) }).click();
    await expect(page.getByRole("region", { name: `${t.scripts.both} · ${t.groups.combo}` }).getByRole("button")).toHaveCount(33);
    await page.getByText(t.hideRomaji).click();
    await expect(page.getByRole("button", { name: "きゃ キャ", exact: true })).toBeVisible();
    await check("both-combo-hidden");
    await page.getByRole("button", { name: t.scripts.katakana }).click();
    await page.getByRole("button", { name: new RegExp(t.groups.voiced) }).click();
    await page.getByRole("button", { name: "ガ", exact: true }).focus();
    await page.keyboard.press("Enter");
    await check("katakana-voiced");
  });
}

test("the kana chart is first in the Japanese menu", async ({ page }, info) => {
  test.skip(info.project.name === "mobile", "The phone menu sits behind the menu button; the order is unit-tested.");
  await page.addInitScript(() => localStorage.setItem("tenglish-locale", "vi"));
  await page.goto("/guest/japanese");
  await expect(page.getByRole("link", { name: /Bảng chữ cái/ }).first()).toHaveAttribute("href", "/guest/japanese-kana");
});
