import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";

// IPA-003: optional pronunciation check in the IPA lab. Synthetic API only; no live provider.
async function fakeMicrophone(page: import("@playwright/test").Page) {
  await page.addInitScript(() => {
    // A real 0.5 s silent 16 kHz WAV, so the browser's decoder and the WAV conversion run for real.
    const samples = 8000, buffer = new ArrayBuffer(44 + samples * 2), view = new DataView(buffer);
    const text = (offset: number, value: string) => { for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i)); };
    text(0, "RIFF"); view.setUint32(4, 36 + samples * 2, true); text(8, "WAVE"); text(12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, 16000, true); view.setUint32(28, 32000, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, "data"); view.setUint32(40, samples * 2, true);
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => ({ getTracks: () => [{ stop: () => {} }] }) } });
    class Recorder {
      state = "inactive"; mimeType = "audio/wav"; ondataavailable?: (event: { data: Blob }) => void; onstop?: () => void;
      start() { this.state = "recording"; }
      stop() { this.state = "inactive"; this.ondataavailable?.({ data: new Blob([buffer], { type: "audio/wav" }) }); this.onstop?.(); }
    }
    Object.defineProperty(window, "MediaRecorder", { configurable: true, value: Recorder });
  });
}
async function recordFirstSound(page: import("@playwright/test").Page) {
  await page.goto("/home/ipa");
  await page.getByRole("button", { name: "Luyện tập" }).first().click();
  await page.getByRole("button", { name: "Bắt đầu ghi" }).click();
  await page.getByRole("button", { name: "Dừng ghi" }).click();
  await expect(page.getByText("Bản ghi đã lưu trên trình duyệt này.")).toBeVisible();
}

test.beforeEach(async ({ context, page }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await fakeMicrophone(page);
});

test("the check stays hidden while the provider is not configured", async ({ page, catalog }) => {
  await recordFirstSound(page);
  await expect(page.getByRole("button", { name: "Kiểm tra phát âm" })).toHaveCount(0);
  expect(catalog.pronunciation.posts).toEqual([]);
});

test("consent, a WAV upload and an estimate with text labels, in light and dark", async ({ page, catalog }) => {
  catalog.pronunciation.available = true;
  catalog.pronunciation.assess = { status: 200, json: { pronunciationScore: 82, accuracyScore: 76, confidence: "medium", phonemes: [{ phoneme: "s", accuracyScore: 92 }, { phoneme: "iː", accuracyScore: 51 }] } };
  await recordFirstSound(page);
  const check = page.getByRole("button", { name: "Kiểm tra phát âm" });
  await expect(check).toBeDisabled();
  await page.getByRole("button", { name: "green", exact: true }).click();
  await expect(page.getByRole("button", { name: "green", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("checkbox", { name: /Gửi bản ghi này tới Microsoft Azure/ }).check();
  await check.click();
  await expect(page.getByText("Dịch vụ chỉ chắc chắn một phần. Hãy so sánh thêm với audio mẫu.")).toBeVisible();
  await expect(page.getByText("92 · rõ")).toBeVisible();
  await expect(page.getByText("51 · cần luyện")).toBeVisible();
  expect(catalog.pronunciation.posts).toHaveLength(1);
  expect(catalog.pronunciation.posts[0]).toMatch(/^multipart\/form-data; boundary=/);
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    const results = await new AxeBuilder({ page }).include(".ipa-feedback").analyze();
    expect(results.violations, scheme).toEqual([]);
  }
  await page.getByRole("button", { name: "Kiểm tra lại" }).click();
  await expect(page.getByRole("checkbox", { name: /Gửi bản ghi này/ })).not.toBeChecked();
});

test("a provider failure reads as a service state and keeps the recording", async ({ page, catalog }) => {
  catalog.pronunciation.available = true;
  catalog.pronunciation.assess = { status: 504, json: { status: 504, title: "Pronunciation feedback unavailable" } };
  await recordFirstSound(page);
  await page.getByRole("checkbox", { name: /Gửi bản ghi này/ }).check();
  await page.getByRole("button", { name: "Kiểm tra phát âm" }).click();
  await expect(page.getByText("Kiểm tra quá lâu. Hãy thử lại.")).toBeVisible();
  await expect(page.getByText("Điểm ước lượng")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Nghe lại" })).toBeVisible();
});
