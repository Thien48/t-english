import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
import { floatingDictionaryCopy } from "@/i18n/floating-dictionary";
import { revealDictionaryLauncher } from "./dictionary-launcher";
import { endingPronunciationCopy } from "@/i18n/ending-pronunciation";

for (const locale of ["vi", "en", "es"] as const) test(`floating plural lookup, disclosure and owner save in ${locale}`, async ({ page, context }) => {
  const t = floatingDictionaryCopy[locale], e = endingPronunciationCopy[locale]; const savedByOwner = new Map<string, unknown[]>();
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(value => { localStorage.setItem("tenglish-locale", value); class Utterance { lang = ""; rate = 1; constructor(public text: string) {} } Object.defineProperty(window, "SpeechSynthesisUtterance", { value: Utterance }); Object.defineProperty(window, "speechSynthesis", { value: { cancel() {}, speak() {} } }); }, locale);
  await page.route("**/api/v1/dictionary**", route => { const searched = new URL(route.request().url()).searchParams.get("term") ?? ""; const exact = searched === "book"; return route.fulfill({ status: 200, headers: { "Cache-Control": "no-store" }, json: { term: exact ? "book" : "story", searchedTerm: searched, resolvedTerm: exact ? "book" : "story", ipa: exact ? "/bʊk/" : "/ˈstɔː.ri/", meaningEn: exact ? "written pages" : "an account of events", meaningVi: exact ? "sách" : "câu chuyện", meaningEs: exact ? "libro" : "historia", example: exact ? "She opened a book." : "She told a complete story.", exampleTranslation: exact ? "" : locale === "vi" ? "Cô ấy kể một câu chuyện hoàn chỉnh." : locale === "es" ? "Ella contó una historia completa." : "", sourceTitle: "Dictionary API", sourceUrl: "https://dictionaryapi.dev/", licenseName: "", licenseUrl: "", translationSource: "MyMemory", partial: false } }); });
  await page.route("**/api/v1/me/word-notes**", async route => {
    const request = route.request(), headers = await request.allHeaders(); const owner = /e2e_admin=(\d)/.exec(headers.cookie ?? "")?.[1] ?? "none"; const notes = savedByOwner.get(owner) ?? [];
    if (request.method() === "GET") return route.fulfill({ status: 200, headers: { "Cache-Control": "no-store" }, json: { items: notes, page: 0, size: 1, hasMore: false } });
    expect(headers["x-xsrf-token"]).toBe("fixture-csrf"); const body = request.postDataJSON(); expect(body).not.toHaveProperty("userId"); savedByOwner.set(owner, [{ ...body, id: `${owner}-note`, createdAt: "2026-10-31T00:00:00Z" }]); return route.fulfill({ status: 201, json: savedByOwner.get(owner)![0] });
  });
  await page.goto("/home/ipa"); const viewport = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
  const edgeTab = page.getByRole("button", { name: t.reveal, exact: true });
  if (await edgeTab.isVisible()) {
    // Phone: a tab flush with the right edge, clear of page-end buttons; one tap slides the launcher out, Escape tucks it back.
    const tabBox = (await edgeTab.boundingBox())!; expect(viewport.width - tabBox.x - tabBox.width).toBeLessThanOrEqual(1); expect(tabBox.y + tabBox.height).toBeLessThan(viewport.height - 160);
    expect(tabBox.width).toBeGreaterThanOrEqual(44); expect(tabBox.height).toBeGreaterThanOrEqual(44);
    await edgeTab.click(); await expect(page.getByRole("button", { name: t.open, exact: true })).toBeFocused();
    await page.keyboard.press("Escape"); await expect(edgeTab).toBeFocused(); await expect(page.getByRole("button", { name: t.open, exact: true })).toHaveCount(0);
  }
  const launcher = await revealDictionaryLauncher(page, locale); const launcherBox = await launcher.boundingBox(); expect(launcherBox).not.toBeNull(); const slidOut = await page.getByRole("button", { name: t.tuck, exact: true }).count() > 0;
  // Slid-out launcher sits beside its tuck button; on larger screens it is the usual corner button.
  expect(viewport.width - launcherBox!.x - launcherBox!.width).toBeLessThanOrEqual(slidOut ? 64 : 24); await launcher.focus(); await launcher.press("Enter"); const panelBox = await page.locator('[data-floating-dictionary-panel]').boundingBox(); expect(panelBox).not.toBeNull(); expect(Math.abs(panelBox!.x + panelBox!.width / 2 - viewport.width / 2)).toBeLessThan(2); expect(Math.abs(panelBox!.y + panelBox!.height / 2 - viewport.height / 2)).toBeLessThan(2);
  await expect(page.getByRole("button", { name: e.dictionary, exact: true })).toBeFocused(); await expect(page.locator('[data-floating-dictionary-panel]')).toBeVisible(); await page.getByRole("button", { name: e.endings, exact: true }).click(); const endingInput = page.getByRole("textbox", { name: e.hint }); await endingInput.fill("walk"); await page.getByRole("button", { name: e.search }).click(); await expect(page.getByText("walks", { exact: true })).toBeVisible(); await expect(page.getByText("/s/", { exact: true })).toBeVisible(); await expect(page.getByText("walked", { exact: true })).toBeVisible(); await expect(page.getByText("/t/", { exact: true })).toBeVisible(); await page.getByRole("button", { name: e.back }).click(); await page.getByRole("button", { name: e.dictionary, exact: true }).click();
  const input = page.getByRole("textbox", { name: t.label }); await expect(input).toBeFocused(); await input.fill("book"); await page.getByRole("button", { name: t.search, exact: true }).click(); await expect(page.getByRole("heading", { name: "book" })).toBeVisible(); await expect(page.getByText(t.plural.replace("{searched}", "book").replace("{base}", "book"))).toHaveCount(0);
  await input.fill("stories"); await page.getByRole("button", { name: t.search, exact: true }).click();
  await expect(page.getByRole("heading", { name: "story" })).toBeVisible(); await expect(page.getByText(t.plural.replace("{searched}", "stories").replace("{base}", "story"))).toBeVisible();
  await expect(page.getByText(locale === "vi" ? "câu chuyện" : locale === "es" ? "historia" : "an account of events", { exact: true }).first()).toBeVisible();
  const translated = page.locator("details").getByText(locale === "vi" ? "Cô ấy kể một câu chuyện hoàn chỉnh." : locale === "es" ? "Ella contó una historia completa." : "an account of events", { exact: true }); await expect(translated).toBeHidden(); await page.getByText(t.exampleMeaning, { exact: true }).click(); await expect(translated).toBeVisible();
  await page.getByRole("button", { name: t.save }).click(); await expect(page.getByRole("button", { name: t.saved })).toBeDisabled();
  expect(savedByOwner.get("2")).toHaveLength(1); expect(savedByOwner.get("3") ?? []).toHaveLength(0);
  const violations = (await new AxeBuilder({ page }).include(`aside[aria-label="${t.title}"]`).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations; expect(violations).toEqual([]);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); await page.getByRole("button", { name: e.close }).click(); await expect(launcher.or(page.getByRole("button", { name: t.reveal, exact: true }))).toBeFocused();
  await page.reload(); await (await revealDictionaryLauncher(page, locale)).click(); await page.getByRole("button", { name: e.dictionary, exact: true }).click(); await page.getByRole("textbox", { name: t.label }).fill("stories"); await page.getByRole("button", { name: t.search, exact: true }).click(); await expect(page.getByRole("button", { name: t.saved })).toBeDisabled();
  await context.addCookies([{ name: "e2e_admin", value: "3", url: "http://127.0.0.1:3100" }]); await page.reload(); await (await revealDictionaryLauncher(page, locale)).click(); await page.getByRole("button", { name: e.dictionary, exact: true }).click(); await page.getByRole("textbox", { name: t.label }).fill("stories"); await page.getByRole("button", { name: t.search, exact: true }).click(); await expect(page.getByRole("button", { name: t.save })).toBeEnabled(); expect(savedByOwner.get("3") ?? []).toHaveLength(0);
});
