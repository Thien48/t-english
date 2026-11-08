import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
import { wordReviewCopy } from "@/i18n/word-review";
import { readingWordCopy } from "@/i18n/reading-words";
import type { WordNote } from "@/features/vocabulary/word-notes-api";
const words: WordNote[] = ["usually", "shelf"].map((term, i) => ({ term, partOfSpeech: "noun", id: `00000000-0000-0000-0000-00000000090${i}`, ipa: "/test/", meaningEn: `English ${term}`, meaningVi: `Nghĩa ${term}`, meaningEs: `Español ${term}`, example: `An example of ${term}.`, sourceTitle: "", sourceUrl: "", licenseName: "", licenseUrl: "", translationSource: "authored", createdAt: "2026-10-25T00:00:00Z" }));
for (const locale of ["vi", "en", "es"] as const) test(`flashcard reveal, repeat, finish and private session in ${locale}`, async ({ page, context }, testInfo) => {
  const t = wordReviewCopy[locale], w = readingWordCopy[locale]; const writes: string[] = [];
  const stopLabel = locale === "vi" ? "Dừng phát" : locale === "en" ? "Stop" : "Detener";
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(locale => {
    localStorage.setItem("tenglish-locale", locale); localStorage.setItem("theme", locale === "vi" ? "light" : "dark");
    class Utterance { lang = ""; rate = 1; constructor(public text: string) {} }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: Utterance });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { cancel() {}, speak() {} } });
  }, locale);
  page.on("request", request => { if (request.url().includes("/api/v1/") && request.method() !== "GET") writes.push(request.url()); });
  await context.route("**/api/v1/me/word-notes**", async route => {
    const cookie = (await route.request().allHeaders()).cookie ?? "";
    await route.fulfill({ json: { items: cookie.includes("e2e_admin=3") ? [] : words, page: 0, size: 50, hasMore: false }, headers: { "Cache-Control": "no-store" } });
  });
  await page.goto("/home/vocabulary");
  const trigger = page.getByRole("button", { name: `${t.open} · 2`, exact: true }); await trigger.focus(); await trigger.press("Enter");
  const dialog = page.getByRole("dialog", { name: t.title });
  await expect(dialog.getByRole("button", { name: t.close })).toBeFocused();
  await expect(dialog.getByRole("heading", { name: "usually", exact: true })).toBeVisible();
  await expect(dialog.getByText(`${locale === "vi" ? "Nghĩa" : locale === "en" ? "English" : "Español"} usually`, { exact: true })).toHaveCount(0);
  await dialog.getByRole("button", { name: w.play, exact: true }).click(); await expect(dialog.getByRole("button", { name: w.playing, exact: true })).toBeDisabled();
  await expect(dialog.getByRole("button", { name: stopLabel, exact: true })).toHaveCount(0);
  await dialog.getByRole("button", { name: t.reveal }).click(); await expect(dialog.getByRole("region", { name: w.meaning })).toBeFocused();
  const violations = (await new AxeBuilder({ page }).include("dialog").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations; expect(violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("word-review.png") });
  await dialog.getByRole("button", { name: t.again, exact: true }).click();
  await expect(dialog.getByRole("heading", { name: "shelf", exact: true })).toBeVisible(); await expect(dialog.getByRole("progressbar")).toHaveAttribute("value", "0");
  await expect(dialog.getByRole("button", { name: t.reveal })).toBeFocused();
  await dialog.getByRole("button", { name: t.reveal }).press("Enter"); await dialog.getByRole("button", { name: t.known, exact: true }).click();
  await expect(dialog.getByRole("heading", { name: "usually", exact: true })).toBeVisible(); await expect(dialog.getByRole("progressbar")).toHaveAttribute("value", "1");
  await dialog.getByRole("button", { name: t.reveal }).click(); await dialog.getByRole("button", { name: t.known, exact: true }).click();
  await expect(dialog.getByRole("heading", { name: t.complete })).toBeFocused(); await expect(dialog.getByRole("progressbar")).toHaveAttribute("value", "2");
  await dialog.getByRole("button", { name: t.restart }).click(); await expect(dialog.getByRole("button", { name: t.reveal })).toBeFocused(); await expect(dialog.getByRole("progressbar")).toHaveAttribute("value", "0");
  await page.keyboard.press("Escape"); await expect(dialog).toHaveCount(0); await expect(trigger).toBeFocused();
  await trigger.click(); await expect(dialog.getByRole("progressbar")).toHaveAttribute("value", "0");
  await page.reload(); await expect(dialog).toHaveCount(0); await trigger.click(); await expect(dialog.getByRole("progressbar")).toHaveAttribute("value", "0");
  await page.keyboard.press("Escape");
  await context.addCookies([{ name: "e2e_admin", value: "3", url: "http://127.0.0.1:3100" }]); await page.reload();
  await expect(page.getByText(w.empty, { exact: true })).toBeVisible(); await expect(page.getByRole("button", { name: new RegExp(t.open) })).toHaveCount(0); await expect(dialog).toHaveCount(0);
  expect(writes).toEqual([]); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("failed and expired notebook cannot start practice, retry can recover", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  let status = 503;
  await page.route("**/api/v1/me/word-notes**", route => route.fulfill({ status, json: status === 200 ? { items: words, page: 0, size: 50, hasMore: false } : { title: "Unavailable" } }));
  await page.goto("/home/vocabulary"); await expect(page.getByText(readingWordCopy.vi.loadError)).toBeVisible();
  await expect(page.getByRole("button", { name: /Ôn bằng flashcard/ })).toHaveCount(0);
  status = 200; await page.locator('section[aria-labelledby="word-notebook-title"]').getByRole("button", { name: "Thử lại" }).click();
  await page.getByRole("button", { name: /Ôn bằng flashcard/ }).click(); await expect(page.getByRole("dialog")).toBeVisible();
  status = 401; await page.reload(); await expect(page.getByText(readingWordCopy.vi.expired)).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0); await expect(page.getByRole("button", { name: /Ôn bằng flashcard/ })).toHaveCount(0);
});
