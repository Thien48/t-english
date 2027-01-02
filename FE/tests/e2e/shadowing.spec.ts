import { openMoreModes } from "./listening-sections";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";
import { listeningLessons } from "@/features/listening/catalog";
import { shadowingCopy } from "@/i18n/shadowing";
import { speakingCopy } from "@/i18n/speaking";

type Fixture = { mic: number; stops: number; created: number; revoked: number; plays: number; mode: string };
const read = (page: Page) => page.evaluate(() => (window as typeof window & { __shadow: Fixture }).__shadow);
async function installMedia(page: Page, options: { recorder?: boolean } = {}) {
  await page.addInitScript(recorder => {
    const fixture = { mic: 0, stops: 0, created: 0, revoked: 0, plays: 0, mode: "allow" };
    Object.assign(window, { __shadow: fixture });
    const capture = () => ({ getTracks: () => [{ stop() { fixture.stops++; } }] }) as unknown as MediaStream;
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia() { fixture.mic++; return fixture.mode === "deny" ? Promise.reject(new Error("fixture-denied")) : Promise.resolve(capture()); } } });
    function wav() {
      const bytes = new Uint8Array(1644), view = new DataView(bytes.buffer); const text = (at: number, value: string) => [...value].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
      text(0, "RIFF"); view.setUint32(4, 1636, true); text(8, "WAVEfmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, 8000, true); view.setUint32(28, 16000, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, "data"); view.setUint32(40, 1600, true); return new Blob([bytes], { type: "audio/wav" });
    }
    class Recorder {
      state: RecordingState = "inactive"; mimeType = "audio/wav"; ondataavailable: ((e: BlobEvent) => void) | null = null; onstop: (() => void) | null = null; onerror: (() => void) | null = null;
      start() { this.state = "recording"; } stop() { this.state = "inactive"; this.ondataavailable?.({ data: wav() } as BlobEvent); this.onstop?.(); }
    }
    if (recorder) Object.defineProperty(window, "MediaRecorder", { configurable: true, value: Recorder }); else Reflect.deleteProperty(window, "MediaRecorder");
    const makeUrl = URL.createObjectURL.bind(URL), revoke = URL.revokeObjectURL.bind(URL);
    URL.createObjectURL = blob => { fixture.created++; return makeUrl(blob); }; URL.revokeObjectURL = url => { fixture.revoked++; revoke(url); };
    // Controlled playback: every clip "plays" briefly, then ends.
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) { fixture.plays++; this.dispatchEvent(new Event("playing")); setTimeout(() => this.dispatchEvent(new Event("ended")), 60); return Promise.resolve(); };
    HTMLMediaElement.prototype.pause = function () {};
  }, options.recorder ?? true);
}
async function open(page: Page, context: import("@playwright/test").BrowserContext) {
  const t = shadowingCopy.vi, lesson = listeningLessons[0];
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(() => { localStorage.setItem("tenglish-locale", "vi"); localStorage.setItem("theme", "light"); });
  await page.goto("/home/listening");
  await openMoreModes(page, lesson.title);
  await page.getByRole("button", { name: `${t.open}: ${lesson.title}`, exact: true }).click();
  await page.getByRole("button", { name: /^(Vào bài nghe|Continue to listening|Continuar a la escucha)$/ }).click();
  return page.getByRole("dialog");
}
test("shadowing records locally, compares both versions, rates and cleans up", async ({ page, context, progress, completions }) => {
  const t = shadowingCopy.vi, s = speakingCopy.vi; await installMedia(page); const dialog = await open(page, context);
  await expect(dialog).toBeVisible(); expect((await read(page)).mic).toBe(0);
  await expect(dialog.getByRole("radio").first()).toBeDisabled();
  await dialog.getByRole("button", { name: s.start }).click(); await dialog.getByRole("button", { name: s.stop }).click();
  await expect(dialog.getByRole("button", { name: t.compare })).toBeEnabled();
  const before = (await read(page)).plays; await dialog.getByRole("button", { name: t.compare }).click();
  await expect.poll(async () => (await read(page)).plays).toBe(before + 2);
  await expect(dialog.getByRole("button", { name: t.compare })).toBeEnabled();
  await dialog.getByRole("radio", { name: t.near }).check(); await expect(dialog.getByRole("button", { name: t.next })).toBeEnabled();
  expect((await new AxeBuilder({ page }).include("dialog").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await dialog.getByRole("button", { name: t.close }).click(); await expect(dialog).toHaveCount(0);
  const after = await read(page); expect(after.stops).toBe(1); expect(after.revoked).toBe(after.created);
  expect(progress.requests.filter(r => r.method !== "GET")).toEqual([]); expect(completions.requests.filter(r => r.method !== "GET")).toEqual([]);
  expect(await page.evaluate(() => Object.keys(localStorage).filter(k => !["tenglish-locale", "theme"].includes(k) && !k.startsWith("tenglish-text")))).toEqual([]);
});
test("shadowing shows a clear state when the microphone is denied", async ({ page, context }) => {
  const s = speakingCopy.vi; await installMedia(page); const dialog = await open(page, context);
  await page.evaluate(() => { (window as typeof window & { __shadow: Fixture }).__shadow.mode = "deny"; });
  await dialog.getByRole("button", { name: s.start }).click(); await expect(dialog.getByRole("alert")).toHaveText(s.denied);
  await expect(dialog.getByRole("radio").first()).toBeDisabled(); expect((await read(page)).created).toBe(0);
});
test("shadowing shows a clear state when recording is unsupported", async ({ page, context }) => {
  const s = speakingCopy.vi; await installMedia(page, { recorder: false }); const dialog = await open(page, context);
  await dialog.getByRole("button", { name: s.start }).click(); await expect(dialog.getByRole("alert")).toHaveText(s.unsupported); expect((await read(page)).mic).toBe(0);
});
test("shadowing remains protected", async ({ page }) => { await page.goto("/home/listening"); await expect(page).toHaveURL(/\/login$/); });
test("level filter stays under the header while scrolling the lesson list", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  // A short window, so the four cards scroll far enough for the filters to reach the header.
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 520 });
  await page.goto("/home/listening"); const filters = page.locator("fieldset").first();
  await expect(filters).toBeVisible(); // PERF-001: the section chunk loads after hydration
  // The lesson list arrives from the lessons API after the filters; scrolling before it renders leaves the page short and unscrolled.
  await expect(page.getByRole("button", { name: /Bắt đầu nghe/ }).first()).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await expect(filters).toBeInViewport();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  const header = await page.locator(".learning-header").boundingBox(), box = await filters.boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(header!.y + header!.height - 1); expect(box!.y).toBeLessThan(header!.y + header!.height + 40);
});
test("phone lessons show one section at a time with audio kept in reach", async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "phone-only layout");
  await installMedia(page); await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/listening"); await page.getByRole("button", { name: `Bắt đầu nghe: ${listeningLessons[0].title}`, exact: true }).click();
  await page.getByRole("button", { name: "Vào bài nghe", exact: true }).click();
  const tabs = page.getByRole("navigation", { name: "Các phần của bài" }); await expect(tabs.getByRole("button", { name: "Nghe" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("radio")).toHaveCount(0); await expect(page.getByRole("region", { name: "Âm thanh bài nghe" })).toHaveCount(0);
  await tabs.getByRole("button", { name: "Trắc nghiệm" }).click(); await expect(page.getByRole("radio")).toHaveCount(3); // one question per step (UI-010)
  const dock = page.getByRole("region", { name: "Âm thanh bài nghe" }); await expect(dock).toBeVisible();
  const plays = (await read(page)).plays; await dock.getByRole("button", { name: "Phát bài nghe" }).click(); await expect.poll(async () => (await read(page)).plays).toBe(plays + 1);
  await tabs.getByRole("button", { name: "Điền từ" }).click(); await expect(page.getByRole("textbox")).toHaveCount(1); await expect(page.getByRole("radio")).toHaveCount(0);
  await expect(tabs).toBeInViewport(); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).include('section[aria-labelledby="listening-lesson-title"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("phone-gap-tab.png") });
});
