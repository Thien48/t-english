import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
import { ipaVideoBySymbol } from "@/features/ipa/lab-catalog";

test("practice popup leaves cards compact and releases recording on close", async ({ page, context }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(() => {
    const state = { requests: 0, stopped: 0 }; Object.assign(window, { __practice: state });
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => { state.requests++; return { getTracks: () => [{ stop() { state.stopped++; } }] }; } } });
    class Recorder { state = "inactive"; mimeType = "audio/webm"; ondataavailable?: (event: { data: Blob }) => void; onstop?: () => void; start() { this.state = "recording"; } stop() { this.state = "inactive"; this.ondataavailable?.({ data: new Blob(["partial"]) }); this.onstop?.(); } }
    Object.defineProperty(window, "MediaRecorder", { configurable: true, value: Recorder });
  });
  await page.goto("/home/ipa");
  const card = page.locator("#ipa-monophthongs-0");
  // boundingBox() returns null while the card is not rendered, so wait for it before each measurement.
  await expect(card).toBeVisible();
  const before = await card.boundingBox();
  const trigger = card.getByRole("button", { name: "Luyện tập", exact: true });
  await trigger.click();
  const popup = page.getByRole("dialog", { name: "Luyện tập âm /iː/" });
  await expect(popup.getByRole("button", { name: "Đóng luyện tập" })).toBeFocused();
  await expect(card.locator(".ipa-recorder")).toHaveCount(0);
  await expect(card).toBeVisible();
  expect((await card.boundingBox())!.height).toBeLessThanOrEqual(before!.height + 2);
  expect(await page.evaluate(() => (window as typeof window & { __practice: { requests: number } }).__practice.requests)).toBe(0);
  expect((await new AxeBuilder({ page }).include("dialog").analyze()).violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("practice-popup.png") });
  await popup.getByRole("button", { name: "Bắt đầu ghi" }).click();
  await expect(popup.getByRole("button", { name: "Dừng ghi" })).toBeVisible();
  await popup.getByRole("button", { name: "Đóng luyện tập" }).click();
  await expect(popup).toHaveCount(0); await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => (window as typeof window & { __practice: { stopped: number } }).__practice.stopped)).toBe(1);
  await trigger.click();
  await expect(page.getByRole("button", { name: "Bắt đầu ghi" })).toBeVisible();
  await page.keyboard.press("Escape"); await expect(popup).toHaveCount(0);
});

test("mobile video player receives touch inline with a valid viewport and supports retry/close", async ({ page, context, isMobile }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  const video = ipaVideoBySymbol["/iː/"];
  let requests = 0; let referrer = "";
  // Controlled player contract: no live external provider/cookies in ordinary tests.
  await page.route(`https://www.youtube-nocookie.com/embed/${video.id}**`, async route => {
    requests++; referrer = (await route.request().allHeaders()).referer ?? "";
    await route.fulfill({ contentType: "text/html", body: '<html lang="en"><head><title>Controlled video player</title></head><body><main><h1>Video player</h1><button onclick="document.getElementById(\'state\').textContent=\'Playing\'">Play video</button><p id="state">Ready</p></main></body></html>' });
  });
  await page.goto("/home/ipa"); expect(requests).toBe(0);
  const trigger = page.getByRole("button", { name: "Xem video cho âm /iː/" });
  await trigger.click();
  const popup = page.getByRole("dialog", { name: "Luyện âm /iː/" });
  const iframe = popup.locator("iframe");
  await expect(iframe).toHaveAttribute("src", new RegExp(`/${video.id}\\?rel=0&playsinline=1&autoplay=0&cc_load_policy=1&cc_lang_pref=vi&hl=vi$`));
  await expect(iframe).toHaveAttribute("loading", "eager");
  await expect(iframe).toHaveAttribute("referrerpolicy", "strict-origin-when-cross-origin");
  const box = await iframe.boundingBox(); expect(box!.width).toBeGreaterThanOrEqual(200); expect(box!.height).toBeGreaterThanOrEqual(200);
  const player = page.frameLocator(".ipa-video-frame iframe");
  const play = player.getByRole("button", { name: "Play video" });
  if (isMobile) await play.tap(); else await play.click();
  await expect(player.getByText("Playing", { exact: true })).toBeVisible();
  expect(referrer).toBe("http://127.0.0.1:3100/");
  if (isMobile) {
    await page.setViewportSize({ width: 320, height: 640 });
    const small = await iframe.boundingBox(); expect(small!.width).toBeGreaterThanOrEqual(200); expect(small!.height).toBeGreaterThanOrEqual(200);
    await expect(player.getByText("Playing", { exact: true })).toBeVisible();
  }
  expect((await new AxeBuilder({ page }).include("dialog").analyze()).violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("video-popup.png") });
  await popup.getByRole("button", { name: "Tải lại video" }).click();
  await expect.poll(() => requests).toBe(2);
  await expect(player.getByText("Ready", { exact: true })).toBeVisible();
  await expect(popup.getByRole("link", { name: "Mở trên YouTube" })).toHaveAttribute("href", `https://www.youtube.com/watch?v=${video.id}`);
  await page.mouse.click(2, 2); await expect(popup).toHaveCount(0); await expect(trigger).toBeFocused();
  await expect(page.locator(".ipa-video-frame iframe")).toHaveCount(0);
});
