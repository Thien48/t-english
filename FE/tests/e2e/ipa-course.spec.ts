import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";

test("authenticated IPA course supports keyboard navigation, speech, locale, and theme", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(() => {
    class Utterance { text: string; lang = ""; rate = 1; constructor(text: string) { this.text = text; } }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: Utterance });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: {
      cancel() {}, speak(value: { text: string }) { (window as typeof window & { __spoken?: string }).__spoken = value.text; },
    } });
  });
  await page.goto("/home/ipa");
  await expect(page.getByRole("heading", { name: "IPA Pronunciation Lab" })).toBeVisible();
  const fricatives = page.getByRole("tab", { name: /Fricatives/ });
  await fricatives.focus(); await page.keyboard.press("Enter");
  await expect(fricatives).toHaveAttribute("aria-selected", "true");
  const listen = page.getByRole("button", { name: "Nghe từ mẫu" }).first();
  await listen.focus(); await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => (window as typeof window & { __spoken?: string }).__spoken)).toBe("fish, coffee, leaf");

  const language = page.getByRole("combobox").first();
  await language.selectOption("es"); await expect(page.locator("html")).toHaveAttribute("lang", "es");
  const theme = page.getByRole("button", { name: "Cambiar tema claro/oscuro" });
  await theme.focus(); await page.keyboard.press("Enter"); await expect(page.locator("html")).toHaveClass(/dark/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag21a", "wcag22a"]).analyze();
  expect(axe.violations).toEqual([]);
});

test("authenticated IPA course explains unavailable browser speech", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, "speechSynthesis");
    Reflect.deleteProperty(window, "SpeechSynthesisUtterance");
  });
  await page.goto("/home/ipa");
  await page.getByRole("button", { name: "Nghe từ mẫu" }).first().click();
  await expect(page.locator("p[role='alert']")).toContainText("chưa hỗ trợ giọng đọc");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("IPA practice records locally after consent and cleans up browser resources", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.route("**/api/v1/auth/csrf", route => route.fulfill({ json: { headerName: "X-XSRF-TOKEN", token: "e2e-csrf" } }));
  await page.route("**/api/v1/me/pronunciation-feedback", route => route.fulfill({
    headers: { "cache-control": "no-store" },
    json: { pronunciationScore: 82, accuracyScore: 78, confidence: "high", phonemes: [{ phoneme: "iː", accuracyScore: 78 }] },
  }));
  await page.addInitScript(() => {
    const state = { requests: 0, stoppedTracks: 0, plays: 0 };
    Object.assign(window, { __recorderState: state });
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: {
      getUserMedia: async () => {
        state.requests += 1;
        if (state.requests === 1) throw new DOMException("denied", "NotAllowedError");
        return { getTracks: () => [{ stop: () => { state.stoppedTracks += 1; } }] };
      },
    } });
    class Recorder {
      state = "inactive"; mimeType = "audio/webm"; ondataavailable?: (event: { data: Blob }) => void; onstop?: () => void;
      start() { this.state = "recording"; }
      stop() { this.state = "inactive"; this.ondataavailable?.({ data: new Blob(["audio"]) }); this.onstop?.(); }
    }
    Object.defineProperty(window, "MediaRecorder", { configurable: true, value: Recorder });
    HTMLMediaElement.prototype.play = async () => { state.plays += 1; };
  });
  await page.goto("/home/ipa");
  expect(await page.evaluate(() => (window as typeof window & { __recorderState: { requests: number } }).__recorderState.requests)).toBe(0);
  const record = page.getByRole("button", { name: "Thu âm" }).first();
  await expect(record).toHaveAttribute("aria-expanded", "false");
  await record.click();
  await expect(record).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(/cho đến khi bạn đồng ý gửi/)).toBeVisible();
  await record.click();
  await expect(record).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByText(/cho đến khi bạn đồng ý gửi/)).toBeHidden();
  await record.click();
  await page.getByRole("button", { name: "Bắt đầu ghi" }).click();
  await expect(page.getByText(/kiểm tra quyền truy cập hoặc thiết bị/)).toBeVisible();
  await page.getByRole("button", { name: "Bắt đầu ghi" }).click();
  await expect(page.getByRole("button", { name: "Dừng ghi" })).toBeVisible();
  await page.getByRole("button", { name: "Dừng ghi" }).click();
  await page.getByRole("button", { name: "Nghe lại" }).click();
  await expect.poll(() => page.evaluate(() => (window as typeof window & { __recorderState: { plays: number } }).__recorderState.plays)).toBe(1);
  const assess = page.getByRole("button", { name: "Chấm phát âm" });
  await expect(assess).toBeDisabled();
  await page.getByRole("checkbox").check();
  await assess.click();
  await expect(page.getByText("Điểm ước tính: 82/100")).toBeVisible();
  await page.getByRole("button", { name: "Ghi lại" }).click();
  await page.getByRole("button", { name: "Bắt đầu ghi" }).click();
  await page.getByRole("button", { name: "Quiz", exact: true }).first().click();
  await expect.poll(() => page.evaluate(() => (window as typeof window & { __recorderState: { stoppedTracks: number } }).__recorderState.stoppedTracks)).toBeGreaterThanOrEqual(2);
});
