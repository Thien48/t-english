import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
import { courseCopy } from "@/i18n/courses";
import { guestCopy } from "@/i18n/guest";
import { readingWordCopy } from "@/i18n/reading-words";
import { floatingDictionaryCopy } from "@/i18n/floating-dictionary";
import { revealDictionaryLauncher } from "./dictionary-launcher";
import { endingPronunciationCopy } from "@/i18n/ending-pronunciation";
for (const locale of ["vi", "en", "es"] as const) test(`guest learning without personal API calls in ${locale}`, async ({ page, context }, testInfo) => {
  const g = guestCopy[locale], r = readingWordCopy[locale], d = floatingDictionaryCopy[locale], e = endingPronunciationCopy[locale], privateCalls: string[] = [];
  await page.addInitScript(locale => { localStorage.setItem("tenglish-locale", locale); localStorage.setItem("theme", locale === "vi" ? "light" : "dark"); }, locale);
  await context.route("**/api/v1/**", async route => { const path = new URL(route.request().url()).pathname; if (path === "/api/v1/dictionary") return route.fulfill({ status: 200, headers: { "Cache-Control": "no-store" }, json: { term: "book", searchedTerm: "book", resolvedTerm: "book", ipa: "/bʊk/", meaningEn: "written pages", meaningVi: "sách", meaningEs: "libro", example: "She opened a book.", exampleTranslation: locale === "vi" ? "Cô ấy mở một quyển sách." : locale === "es" ? "Ella abrió un libro." : "", sourceTitle: "Dictionary API", sourceUrl: "https://dictionaryapi.dev/", licenseName: "", licenseUrl: "", translationSource: "Dictionary API", partial: false } }); if (path.startsWith("/api/v1/me") || path.includes("/auth/")) { privateCalls.push(path); await route.abort(); } else await route.fallback(); });
  await page.goto("/login"); await page.getByRole("link", { name: g.enter }).click(); await expect(page).toHaveURL(/\/guest$/); await expect(page.getByRole("heading", { name: courseCopy[locale].title })).toBeVisible(); await expect(page.getByRole("complementary", { name: g.badge })).toHaveCount(0);
  await page.goto("/guest/ipa"); await expect(page.getByRole("tab", { name: /Monophthongs/ })).toContainText("0/12");
  await (await revealDictionaryLauncher(page, locale)).click(); await page.getByRole("button", { name: e.dictionary, exact: true }).click(); await page.getByRole("textbox", { name: d.label }).fill("book"); await page.getByRole("button", { name: d.search, exact: true }).click(); await expect(page.getByRole("heading", { name: "book" })).toBeVisible(); await expect(page.getByRole("button", { name: d.save })).toHaveCount(0); await page.getByRole("button", { name: e.back }).click(); await page.getByRole("button", { name: e.endings, exact: true }).click(); await page.getByRole("textbox", { name: e.hint }).fill("walk"); await page.getByRole("button", { name: e.search }).click(); await expect(page.getByText("walked", { exact: true })).toBeVisible(); await page.getByRole("button", { name: e.close }).click();
  const save = page.getByRole("button", { name: g.save, exact: true }); await expect(save).toHaveCount(12); for (const button of await save.all()) await expect(button).toBeDisabled();
  await page.reload(); await expect(page.getByRole("tab", { name: /Monophthongs/ })).toContainText("0/12");
  expect((await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("guest-ipa.png") });
  await page.goto("/guest/reading"); await page.getByRole("button", { name: /A morning at the café/ }).click(); await page.getByRole("button", { name: "usually", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "usually" }); await expect(dialog.getByRole("link", { name: g.save })).toBeVisible(); await expect(dialog.getByRole("button", { name: r.save, exact: true })).toHaveCount(0); await page.keyboard.press("Escape");
  await page.goto("/guest/vocabulary"); await expect(page.getByText(g.personal, { exact: true })).toBeVisible(); await expect(page.getByRole("link", { name: g.reading })).toHaveAttribute("href", "/guest/reading"); await page.screenshot({ path: testInfo.outputPath("guest-vocabulary-gate.png"), fullPage: true });
  for (const section of ["listening", "speaking", "teleprompter"]) { await page.goto(`/guest/${section}`); await expect(page.getByRole("heading", { level: 1 })).toBeVisible(); await expect(page).not.toHaveURL(/\/login$/); }
  expect(privateCalls).toEqual([]); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test("guest routes ignore a signed-in account and forged guest cannot access private home", async ({ page, context }) => {
  const calls: string[] = []; await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await context.route("**/api/v1/me**", async route => { calls.push(route.request().url()); await route.abort(); });
  await page.goto("/guest/ipa"); await expect(page.getByRole("tab", { name: /Monophthongs/ })).toContainText("0/12"); await page.goto("/guest/vocabulary"); await expect(page.getByText(guestCopy.vi.personal)).toBeVisible(); expect(calls).toEqual([]);
  await context.clearCookies(); await context.addCookies([{ name: "guest", value: "true", url: "http://127.0.0.1:3100" }]); await page.goto("/home/ipa?guest=true"); await expect(page).toHaveURL(/\/login$/);
  await page.goto("/guest/profile"); await expect(page.getByText("404", { exact: true })).toBeVisible(); await page.goto("/guest/history"); await expect(page.getByText("404", { exact: true })).toBeVisible();
});
test("guest IPA recording never reads or replaces an existing account browser recording", async ({ page }) => {
  await page.addInitScript(() => {
    class Recorder { state: RecordingState = "inactive"; mimeType = "audio/wav"; ondataavailable: ((e: BlobEvent) => void) | null = null; onstop: (() => void) | null = null; onerror = null; start() { this.state = "recording"; } stop() { this.state = "inactive"; this.ondataavailable?.({ data: new Blob(["guest fixture"], { type: "audio/wav" }) } as BlobEvent); this.onstop?.(); } }
    Object.defineProperty(window, "MediaRecorder", { configurable: true, value: Recorder }); Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } }); HTMLMediaElement.prototype.pause = function () {};
  });
  await page.goto("/guest/ipa");
  await page.evaluate(() => new Promise<void>((resolve, reject) => { const request = indexedDB.open("t-english-ipa-recordings", 1); request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains("recordings")) request.result.createObjectStore("recordings", { keyPath: "symbol" }); }; request.onsuccess = () => { const db = request.result, tx = db.transaction("recordings", "readwrite"); tx.objectStore("recordings").put({ symbol: "/iː/", audio: new Blob(["account fixture"]), durationMs: 100, savedAt: 123 }); tx.oncomplete = () => { db.close(); resolve(); }; tx.onerror = () => reject(tx.error); }; request.onerror = () => reject(request.error); }));
  await page.locator(".ipa-lesson-card").first().getByRole("button", { name: "Luyện tập", exact: true }).click(); const dialog = page.getByRole("dialog"); await expect(dialog.getByRole("button", { name: "Nghe lại", exact: true })).toHaveCount(0); await dialog.getByRole("button", { name: "Bắt đầu ghi", exact: true }).click(); await dialog.getByRole("button", { name: "Dừng ghi", exact: true }).click(); await expect(dialog.getByRole("button", { name: "Nghe lại", exact: true })).toBeVisible(); await dialog.getByRole("button", { name: "Xóa bản ghi đã lưu", exact: true }).click(); await page.keyboard.press("Escape");
  const saved = await page.evaluate(() => new Promise<{ count: number; savedAt: number }>((resolve, reject) => { const request = indexedDB.open("t-english-ipa-recordings", 1); request.onsuccess = () => { const db = request.result, tx = db.transaction("recordings", "readonly"), all = tx.objectStore("recordings").getAll(); all.onsuccess = () => { resolve({ count: all.result.length, savedAt: all.result[0].savedAt }); db.close(); }; all.onerror = () => reject(all.error); }; })); expect(saved).toEqual({ count: 1, savedAt: 123 });
});
