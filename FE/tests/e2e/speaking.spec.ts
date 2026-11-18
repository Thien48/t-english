import { test, expect } from "./fixtures";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { speakingCopy } from "@/i18n/speaking";
import { speakingTopics } from "@/features/speaking/catalog";
import { showSpeakingSection } from "./listening-sections";
async function installMedia(page: Page) {
  await page.addInitScript(() => {
    const fixture = { mic: 0, stops: 0, created: 0, revoked: 0, plays: 0, cancels: 0, modelCalls: 0, mode: "allow", grant: null as (() => void) | null, current: null as Recorder | null };
    Object.assign(window, { __speaking: fixture });
    function capture() { return { getTracks: () => [{ stop() { fixture.stops++; } }] } as unknown as MediaStream; }
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia() { fixture.mic++; if (fixture.mode === "deny") return Promise.reject(new Error("fixture-denied")); if (fixture.mode === "pending") return new Promise<MediaStream>(resolve => { fixture.grant = () => resolve(capture()); }); return Promise.resolve(capture()); } } });
    function wav() {
      const bytes = new Uint8Array(1644); const view = new DataView(bytes.buffer); function text(at: number, value: string) { [...value].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0))); }
      text(0, "RIFF"); view.setUint32(4, 1636, true); text(8, "WAVEfmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, 8000, true); view.setUint32(28, 16000, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, "data"); view.setUint32(40, 1600, true); return new Blob([bytes], { type: "audio/wav" });
    }
    class Recorder {
      state: RecordingState = "inactive"; mimeType = "audio/wav"; ondataavailable: ((e: BlobEvent) => void) | null = null; onstop: (() => void) | null = null; onerror: (() => void) | null = null;
      constructor() { fixture.current = this; } start() { this.state = "recording"; } stop() { this.state = "inactive"; this.ondataavailable?.({ data: wav() } as BlobEvent); this.onstop?.(); }
    }
    Object.defineProperty(window, "MediaRecorder", { configurable: true, value: Recorder });
    const makeUrl = URL.createObjectURL.bind(URL), revoke = URL.revokeObjectURL.bind(URL);
    URL.createObjectURL = blob => { fixture.created++; return makeUrl(blob); }; URL.revokeObjectURL = url => { fixture.revoked++; revoke(url); };
    HTMLMediaElement.prototype.play = function () { fixture.plays++; return Promise.resolve(); }; HTMLMediaElement.prototype.pause = function () {};
    class Utterance { lang = ""; rate = 1; voice = null; onstart = null; onend = null; onerror = null; constructor(public text: string) {} }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: Utterance });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { getVoices: () => [], speak() { fixture.modelCalls++; }, cancel() { fixture.cancels++; } } });
  });
}
for (const locale of ["vi", "en", "es"] as const) test(`guided speaking recording self-review and local lifecycle in ${locale}`, async ({ page, context }, testInfo) => {
  const t = speakingCopy[locale], writes: string[] = [];
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]); await installMedia(page);
  await page.addInitScript(locale => { localStorage.setItem("tenglish-locale", locale); localStorage.setItem("theme", locale === "vi" ? "light" : "dark"); }, locale);
  page.on("request", request => { if (request.url().includes("/api/v1/") && request.method() !== "GET") writes.push(request.url()); });
  await page.goto("/home/speaking"); await expect(page.getByRole("heading", { name: t.title })).toBeVisible(); await expect(page.getByRole("button", { name: new RegExp(t.open) })).toHaveCount(3);
  await page.getByRole("button", { name: `${t.open}: ${speakingTopics[0].title}`, exact: true }).click(); await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  expect(await page.evaluate(() => (window as typeof window & { __speaking: { mic: number } }).__speaking.mic)).toBe(0);
  await page.getByText(t.sample, { exact: true }).click(); await expect(page.getByText(speakingTopics[0].sample, { exact: true })).toBeVisible();
  await showSpeakingSection(page, "guide"); await page.getByRole("button", { name: t.model, exact: true }).click(); await expect(page.getByRole("button", { name: t.modelPlaying, exact: true })).toBeDisabled();
  await showSpeakingSection(page, "recorder"); await page.getByRole("button", { name: t.start, exact: true }).click(); await showSpeakingSection(page, "guide"); await expect(page.getByRole("button", { name: t.model, exact: true })).toBeDisabled(); await showSpeakingSection(page, "recorder");
  expect(await page.evaluate(() => (window as typeof window & { __speaking: { cancels: number } }).__speaking.cancels)).toBe(1);
  await page.getByRole("button", { name: t.stop, exact: true }).click(); await expect(page.getByText(t.ready, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: t.play, exact: true }).click(); await expect(page.getByRole("button", { name: t.playing, exact: true })).toBeDisabled();
  await showSpeakingSection(page, "guide"); await expect(page.getByRole("button", { name: t.model, exact: true })).toBeDisabled(); await showSpeakingSection(page, "recorder"); await page.getByRole("button", { name: t.pause, exact: true }).click();
  await page.evaluate(() => { (window as typeof window & { __speaking: { mode: string } }).__speaking.mode = "deny"; }); await page.getByRole("button", { name: t.again, exact: true }).click(); await expect(page.locator('section[aria-labelledby="speaking-topic-title"]').getByRole("alert")).toHaveText(t.denied); await expect(page.getByRole("button", { name: t.play, exact: true })).toBeEnabled();
  await page.evaluate(() => { (window as typeof window & { __speaking: { mode: string } }).__speaking.mode = "allow"; }); await page.getByRole("button", { name: t.again, exact: true }).click(); await page.getByRole("button", { name: t.stop, exact: true }).click();
  expect(await page.evaluate(() => (window as typeof window & { __speaking: { revoked: number } }).__speaking.revoked)).toBe(1);
  await page.getByRole("checkbox").first().check(); expect((await new AxeBuilder({ page }).include('section[aria-labelledby="speaking-topic-title"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("speaking-practice.png"), fullPage: true });
  await page.getByRole("button", { name: t.remove, exact: true }).click(); await expect(page.getByText(t.deleted, { exact: true })).toBeVisible(); await expect(page.locator("audio")).toHaveCount(0);
  await page.getByRole("button", { name: t.back }).click(); await expect(page.getByRole("heading", { name: t.title })).toBeFocused(); await page.getByRole("button", { name: `${t.open}: ${speakingTopics[0].title}`, exact: true }).click(); await showSpeakingSection(page, "recorder"); await expect(page.getByRole("checkbox").first()).not.toBeChecked(); await showSpeakingSection(page, "recorder"); await expect(page.getByRole("button", { name: t.start, exact: true })).toBeEnabled();
  await showSpeakingSection(page, "recorder"); await page.getByRole("button", { name: t.start, exact: true }).click(); await page.getByRole("button", { name: t.stop, exact: true }).click();
  await context.addCookies([{ name: "e2e_admin", value: "3", url: "http://127.0.0.1:3100" }]); await page.reload(); await expect(page.getByRole("heading", { name: t.title })).toBeVisible(); await page.getByRole("button", { name: `${t.open}: ${speakingTopics[0].title}`, exact: true }).click(); await expect(page.locator("audio")).toHaveCount(0); await showSpeakingSection(page, "recorder"); await expect(page.getByRole("button", { name: t.start, exact: true })).toBeEnabled(); expect(writes).toEqual([]); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test("exit releases pending microphone permission and discards active capture", async ({ page, context }) => {
  const t = speakingCopy.vi; await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]); await installMedia(page);
  await page.goto("/home/speaking"); await page.getByRole("button", { name: `${t.open}: Introduce yourself` }).click();
  await page.evaluate(() => { (window as typeof window & { __speaking: { mode: string } }).__speaking.mode = "pending"; }); await showSpeakingSection(page, "recorder"); await page.getByRole("button", { name: t.start }).click(); await expect(page.getByText(t.requesting, { exact: true })).toBeVisible(); await page.getByRole("button", { name: t.back }).click();
  await page.evaluate(() => { (window as typeof window & { __speaking: { grant: () => void } }).__speaking.grant(); });
  await expect.poll(() => page.evaluate(() => (window as typeof window & { __speaking: { stops: number } }).__speaking.stops)).toBe(1);
  await page.getByRole("button", { name: `${t.open}: Introduce yourself` }).click(); await page.evaluate(() => { (window as typeof window & { __speaking: { mode: string } }).__speaking.mode = "allow"; }); await showSpeakingSection(page, "recorder"); await page.getByRole("button", { name: t.start }).click(); await expect(page.getByRole("button", { name: t.stop })).toBeVisible(); await page.getByRole("button", { name: t.back }).click();
  expect(await page.evaluate(() => { const f = (window as typeof window & { __speaking: { stops: number; created: number } }).__speaking; return { stops: f.stops, created: f.created }; })).toEqual({ stops: 2, created: 0 });
});
test("unavailable recording leaves sample and guidance usable", async ({ page, context }) => {
  const t = speakingCopy.vi; await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]); await installMedia(page); await page.addInitScript(() => { Reflect.deleteProperty(window, "MediaRecorder"); });
  await page.goto("/home/speaking"); await page.getByRole("button", { name: `${t.open}: Introduce yourself` }).click(); await showSpeakingSection(page, "recorder"); await page.getByRole("button", { name: t.start }).click(); await expect(page.locator('section[aria-labelledby="speaking-topic-title"]').getByRole("alert")).toHaveText(t.unsupported); await showSpeakingSection(page, "guide"); await page.getByRole("button", { name: t.model, exact: true }).click(); await expect(page.getByRole("button", { name: t.modelPlaying })).toBeDisabled();
});
test("speaking remains protected", async ({ page }) => { await page.goto("/home/speaking"); await expect(page).toHaveURL(/\/login$/); });
