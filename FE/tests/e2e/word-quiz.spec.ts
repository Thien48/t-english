import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
import { wordQuizCopy } from "@/i18n/word-quiz";
import { readingWordCopy } from "@/i18n/reading-words";
import type { WordNote } from "@/features/vocabulary/word-notes-api";
const words: WordNote[] = ["apple", "river", "house", "cloud", "flower", "chair"].map((term, i) => ({ term, id: `word-${i}`, ipa: "/test/", meaningEn: `English ${term}`, meaningVi: `Nghĩa ${term}`, meaningEs: `Español ${term}`, example: `An example of ${term}.`, sourceTitle: "", sourceUrl: "", licenseName: "", licenseUrl: "", translationSource: "authored", createdAt: "2026-11-01T00:00:00Z" }));
for (const locale of ["vi", "en", "es"] as const) {
  test(`quiz choices, typed review, reset and account isolation in ${locale}`, async ({ page, context }, testInfo) => {
    const t = wordQuizCopy[locale], w = readingWordCopy[locale]; const writes: string[] = [];
    await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
    await page.addInitScript(locale => {
      localStorage.setItem("tenglish-locale", locale); localStorage.setItem("theme", locale === "vi" ? "light" : "dark");
      class Utterance { lang = ""; rate = 1; constructor(public text: string) {} }
      Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: Utterance });
      Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { cancel() {}, speak() {} } });
    }, locale);
    page.on("request", r => { if (r.url().includes("/api/v1/") && r.method() !== "GET") writes.push(r.url()); });
    await context.route("**/api/v1/me/word-notes**", async route => {
      const cookie = (await route.request().allHeaders()).cookie ?? "";
      await route.fulfill({ json: { items: cookie.includes("e2e_admin=3") ? [] : words, page: 0, size: 50, hasMore: false }, headers: { "Cache-Control": "no-store" } });
    });
    await page.goto("/home/vocabulary"); const trigger = page.getByRole("button", { name: t.open, exact: true }); await trigger.focus(); await trigger.press("Enter");
    const dialog = page.getByRole("dialog", { name: t.title }); await expect(dialog.getByRole("button", { name: t.close })).toBeFocused();
    const count = dialog.getByRole("spinbutton"); await expect(count).toHaveAttribute("max", "6");
    for (const invalid of ["4", "7", "5.5"]) { await count.fill(invalid); await expect(dialog.getByRole("button", { name: t.start })).toBeDisabled(); }
    await count.fill("6");
    expect((await new AxeBuilder({ page }).include("dialog").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
    await dialog.getByRole("button", { name: t.start }).click(); const seen: string[] = [];
    for (let i = 0; i < 6; i++) {
      const heading = dialog.getByRole("heading", { level: 3 }); await expect(heading).toBeFocused(); const term = (await heading.textContent())!; seen.push(term);
      await expect(dialog.getByRole("radio")).toHaveCount(4);
      const meaning = `${locale === "vi" ? "Nghĩa" : locale === "en" ? "English" : "Español"} ${term}`;
      if (i === 0) { await dialog.getByRole("button", { name: w.play, exact: true }).click(); await expect(dialog.getByRole("button", { name: w.playing, exact: true })).toBeDisabled(); await page.screenshot({ path: testInfo.outputPath("quiz-question.png") }); }
      await dialog.getByRole("radio", { name: new RegExp(meaning) }).check(); await dialog.getByRole("button", { name: t.check, exact: true }).click();
      await expect(dialog.getByRole("status")).toBeFocused(); await expect(dialog.getByRole("status")).toContainText(t.correct);
      await dialog.getByRole("button", { name: i === 5 ? t.finish : t.next, exact: true }).click();
    }
    expect(new Set(seen).size).toBe(6); await expect(dialog.getByText(/6\/6 · 100%/)).toBeVisible();
    await dialog.getByRole("button", { name: t.restart }).click(); await expect(dialog.getByText(`${t.question} 1/6`)).toBeVisible();
    await page.keyboard.press("Escape"); await expect(trigger).toBeFocused(); await trigger.click();
    await dialog.getByRole("radio", { name: t.typed, exact: true }).check(); await dialog.getByRole("button", { name: t.start }).click();
    for (let i = 0; i < 5; i++) {
      const term = await dialog.getByRole("heading", { level: 3 }).textContent();
      const meaning = `${locale === "vi" ? "Nghĩa" : locale === "en" ? "English" : "Español"} ${term}`;
      await dialog.getByRole("textbox", { name: t.answer }).fill(i === 0 ? "incorrect" : ` ${meaning.toUpperCase()}! `);
      await dialog.getByRole("button", { name: t.check, exact: true }).click(); await expect(dialog.getByRole("status")).toContainText(meaning);
      await dialog.getByRole("button", { name: i === 4 ? t.finish : t.next, exact: true }).click();
    }
    await expect(dialog.getByText(/4\/5 · 80%/)).toBeVisible(); await expect(dialog.getByRole("listitem")).toHaveCount(1);
    expect((await new AxeBuilder({ page }).include("dialog").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath("quiz-results.png") });
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await dialog.getByRole("button", { name: t.back }).click(); await expect(count).toBeFocused();
    await dialog.getByRole("button", { name: t.start }).click(); await page.reload(); await expect(dialog).toHaveCount(0);
    await trigger.click(); await expect(count).toHaveValue("5");
    await context.addCookies([{ name: "e2e_admin", value: "3", url: "http://127.0.0.1:3100" }]); await page.reload();
    await expect(page.getByText(w.empty, { exact: true })).toBeVisible(); await expect(dialog).toHaveCount(0); await expect(trigger).toHaveCount(0);
    expect(writes).toEqual([]); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
test("quiz uses only loaded words and blocks empty/error/expired notebooks", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  let status = 200; let empty = false;
  await page.route("**/api/v1/me/word-notes**", route => {
    const next = new URL(route.request().url()).searchParams.get("page") === "1";
    return route.fulfill({ status, json: { items: empty ? [] : next ? words.slice(4) : words.slice(0, 4), page: next ? 1 : 0, size: 50, hasMore: !empty && !next } });
  });
  await page.goto("/home/vocabulary"); const t = wordQuizCopy.vi, w = readingWordCopy.vi; const trigger = page.getByRole("button", { name: t.open });
  await trigger.click(); await expect(page.getByText(t.minimum)).toBeVisible(); await expect(page.getByRole("button", { name: t.start })).toBeDisabled(); await page.keyboard.press("Escape");
  await page.getByRole("button", { name: w.more, exact: true }).click(); await trigger.click(); await expect(page.getByRole("spinbutton")).toHaveAttribute("max", "6"); await page.keyboard.press("Escape");
  for (const failure of [503, 401, 403]) { status = failure; await page.reload(); await expect(trigger).toHaveCount(0); await expect(page.locator('section[aria-labelledby="word-notebook-title"]').getByRole("alert")).toBeVisible(); }
  status = 200; empty = true; await page.reload(); await expect(page.getByText(w.empty, { exact: true })).toBeVisible(); await expect(trigger).toHaveCount(0);
});
