import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
import { readingWordCopy } from "@/i18n/reading-words";
import type { WordNote, WordNoteInput } from "@/features/vocabulary/word-notes-api";

for (const locale of ["vi", "en", "es"] as const) test(`highlighted word and account notebook contract in ${locale}`, async ({ page, context }, testInfo) => {
  const t = readingWordCopy[locale]; const byOwner = new Map<string, WordNote[]>(); const writes: { body: WordNoteInput; csrf: string | undefined }[] = [];
  const stopLabel = locale === "vi" ? "Dừng phát" : locale === "en" ? "Stop" : "Detener";
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(locale => {
    localStorage.setItem("tenglish-locale", locale); localStorage.setItem("theme", locale === "vi" ? "light" : "dark");
    class Utterance { lang = ""; rate = 1; constructor(public text: string) {} }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: Utterance });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { cancel() {}, speak() {} } });
  }, locale);
  await context.route("**/api/v1/me/word-notes**", async route => {
    const request = route.request(); const headers = await request.allHeaders(); const owner = /e2e_admin=([23])/.exec(headers.cookie ?? "")?.[1] ?? "none"; const items = byOwner.get(owner) ?? [];
    if (request.method() === "POST") {
      const body = request.postDataJSON() as WordNoteInput; writes.push({ body, csrf: headers["x-xsrf-token"] });
      const note = { ...body, id: "00000000-0000-0000-0000-000000000901", createdAt: "2026-10-25T00:00:00Z" }; byOwner.set(owner, [note]); await route.fulfill({ status: 201, json: note });
    } else if (request.method() === "DELETE") { byOwner.set(owner, []); await route.fulfill({ status: 204 }); }
    else await route.fulfill({ json: { items, page: 0, size: 50, hasMore: false } });
  });
  await page.goto("/home/reading");
  await expect(page.getByRole("button", { name: /A morning at the café/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /An hour without notifications/ })).toBeVisible();
  await page.getByRole("radio", { name: "B1", exact: true }).check();
  await expect(page.getByRole("button", { name: /A morning at the café/ })).toHaveCount(0);
  await page.getByRole("radio", { name: locale === "vi" ? "Tất cả" : locale === "en" ? "All" : "Todos", exact: true }).check();
  await page.getByRole("button", { name: /A morning at the café/ }).click();
  const word = page.getByRole("button", { name: "usually", exact: true });
  await word.focus(); await word.press("Enter");
  const dialog = page.getByRole("dialog", { name: "usually", exact: true });
  await expect(dialog.getByRole("button", { name: t.close })).toBeFocused();
  await expect(dialog.getByText("/ˈjuːʒuəli/", { exact: true })).toBeVisible();
  await dialog.getByRole("button", { name: t.play, exact: true }).click();
  await expect(dialog.getByRole("button", { name: t.playing, exact: true })).toBeDisabled();
  await expect(dialog.getByRole("button", { name: stopLabel, exact: true })).toHaveCount(0);
  await dialog.getByRole("button", { name: t.save, exact: true }).click();
  await expect(dialog.getByText(t.saved, { exact: true })).toBeVisible();
  expect((await new AxeBuilder({ page }).include("dialog").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("reading-word-popup.png") });
  await page.keyboard.press("Escape"); await expect(dialog).toHaveCount(0); await expect(word).toBeFocused();
  await page.reload(); await page.getByRole("button", { name: /A morning at the café/ }).click(); await page.getByRole("button", { name: "usually", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("button", { name: t.remove })).toBeEnabled();
  await page.getByRole("link", { name: t.open, exact: true }).click();
  const notebook = page.locator('section[aria-labelledby="word-notebook-title"]');
  const card = notebook.getByRole("article").first();
  const savedNote = writes[0].body;
  await expect(card.getByRole("heading", { name: "usually", exact: true })).toBeVisible();
  await expect(card.locator("p").first()).toContainText(`${t.ipaLabel}: ${savedNote.ipa}`);
  const mobileDetails = (page.viewportSize()?.width ?? 1440) < 640;
  if (mobileDetails) await card.getByRole("button", { name: locale === "vi" ? "Xem chi tiết" : locale === "en" ? "View details" : "Ver detalles", exact: true }).click();
  const detail = mobileDetails ? page.getByRole("dialog", { name: "usually", exact: true }) : card;
  await expect(detail.getByText(t.englishMeaning, { exact: true })).toBeVisible(); await expect(detail.getByText(savedNote.meaningEn, { exact: true })).toHaveAttribute("lang", "en");
  await expect(detail.getByText(t.vietnameseMeaning, { exact: true }).first()).toBeVisible(); await expect(detail.getByText(savedNote.meaningVi, { exact: true }).first()).toHaveAttribute("lang", "vi");
  if (locale === "es") { await expect(detail.getByText(t.spanishMeaning, { exact: true })).toBeVisible(); await expect(detail.getByText(savedNote.meaningEs, { exact: true })).toHaveAttribute("lang", "es"); }
  const playSaved = detail.getByRole("button", { name: t.play, exact: true }); await playSaved.focus(); await page.keyboard.press("Enter");
  await expect(playSaved).toBeDisabled(); await expect(notebook.getByRole("button", { name: stopLabel, exact: true })).toHaveCount(0);
  expect((await new AxeBuilder({ page }).include(mobileDetails ? "dialog" : 'section[aria-labelledby="word-notebook-title"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("word-notebook.png") });
  await page.reload(); await expect(notebook.getByRole("heading", { name: "usually" })).toBeVisible();
  await context.addCookies([{ name: "e2e_admin", value: "3", url: "http://127.0.0.1:3100" }]); await page.reload();
  await expect(notebook.getByText(t.empty)).toBeVisible();
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]); await page.reload();
  await notebook.getByRole("button", { name: t.remove, exact: true }).click();
  await expect(notebook.getByRole("heading", { name: "usually" })).toHaveCount(0);
  expect(writes).toHaveLength(1); expect(writes[0].csrf).toBe("fixture-csrf"); expect(writes[0].body).not.toHaveProperty("userId");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("no duplicate input, while passage selection and failed save stay honest", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  let lookups = 0;
  await page.route("**/api/v1/dictionary**", async route => { lookups++; expect(new URL(route.request().url()).searchParams.get("term")).toBe("camera"); await route.fulfill({ json: { term: "camera", ipa: "/ˈkæmərə/", meaningEn: "a device for taking photographs", meaningVi: "máy ảnh", meaningEs: "cámara", example: "", sourceTitle: "Dictionary API", sourceUrl: "https://en.wiktionary.org/wiki/camera", licenseName: "CC BY-SA", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/", translationSource: "MyMemory", partial: false } }); });
  await page.route("**/api/v1/me/word-notes", async route => { if (route.request().method() === "POST") await route.fulfill({ status: 503, json: { title: "Unavailable" } }); else await route.fallback(); });
  await page.goto("/home/reading"); await page.getByRole("button", { name: /Bắt đầu đọc: A morning/ }).click();
  await expect(page.getByRole("textbox", { name: "Từ hoặc cụm ngắn tiếng Anh" })).toHaveCount(0);
  await page.locator("[data-reading-passage]").evaluate(node => {
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT); let text: Node | null;
    while ((text = walker.nextNode())) { const start = text.textContent?.indexOf("camera") ?? -1; if (start >= 0) { const range = document.createRange(); range.setStart(text, start); range.setEnd(text, start + 6); window.getSelection()?.removeAllRanges(); window.getSelection()?.addRange(range); document.dispatchEvent(new Event("selectionchange")); break; } }
  });
  expect(lookups).toBe(0); await page.getByRole("button", { name: "Tra từ “camera”" }).click();
  const dialog = page.getByRole("dialog", { name: "camera" }); await expect(dialog.getByText("máy ảnh", { exact: true })).toBeVisible();
  expect(lookups).toBe(1); await dialog.getByRole("button", { name: "Lưu vào từ vựng của tôi" }).click();
  await expect(dialog.getByText(/Chưa xác nhận được thay đổi/)).toBeVisible(); await expect(dialog.getByText("Đã lưu theo tài khoản")).toHaveCount(0);
});
