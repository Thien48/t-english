import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";
import { chooseLocale } from "./preferences-helpers";

test("IPA group tabs remain available below the learning header while scrolling", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/ipa");
  const tabs = page.getByRole("tablist", { name: "Nhóm âm IPA" });
  await expect(tabs).toHaveCSS("position", "sticky");
  await page.evaluate(() => scrollTo(0, 900));
  expect(await tabs.evaluate(element => Math.round(element.getBoundingClientRect().top))).toBe(await tabs.evaluate(element => Number.parseInt(getComputedStyle(element).top, 10)));
});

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
  await expect(page.getByRole("heading", { name: "Luyện phát âm IPA" })).toBeVisible();
  const fricatives = page.getByRole("tab", { name: /Fricatives/ });
  await fricatives.focus(); await page.keyboard.press("Enter");
  await expect(fricatives).toHaveAttribute("aria-selected", "true");
  const listen = page.getByRole("button", { name: /^Nghe mẫu/ }).first();
  await listen.focus(); await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => (window as typeof window & { __spoken?: string }).__spoken)).toBe("fish, coffee, leaf");

  await chooseLocale(page, "es"); await expect(page.locator("html")).toHaveAttribute("lang", "es");
  const theme = page.getByRole("button", { name: "Cambiar tema claro/oscuro" });
  await theme.focus(); await page.keyboard.press("Enter"); await expect(page.locator("html")).toHaveClass(/dark/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag21a", "wcag22a"]).analyze();
  expect(axe.violations).toEqual([]);
});

test("IPA sample audio uses a slower rate and maximum browser volume", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(() => {
    class Utterance { text: string; lang = ""; rate = 1; volume = 1; constructor(text: string) { this.text = text; } }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: Utterance });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: {
      cancel() {}, speak(value: { text: string; lang: string; rate: number; volume: number }) { (window as typeof window & { __sampleSpeech?: { text: string; lang: string; rate: number; volume: number } }).__sampleSpeech = value; },
    } });
  });
  await page.goto("/home/ipa");
  await page.getByRole("button", { name: /^Nghe mẫu/ }).first().click();
  await expect.poll(() => page.evaluate(() => (window as typeof window & { __sampleSpeech?: { text: string; lang: string; rate: number; volume: number } }).__sampleSpeech)).toEqual({ text: "see, green, tea", lang: "en-GB", rate: 0.68, volume: 1 });
});

test("authenticated IPA course explains unavailable browser speech", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, "speechSynthesis");
    Reflect.deleteProperty(window, "SpeechSynthesisUtterance");
  });
  await page.goto("/home/ipa");
  await page.getByRole("button", { name: /^Nghe mẫu/ }).first().click();
  await expect(page.locator("p[role='alert']")).toContainText("chưa hỗ trợ giọng đọc");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("IPA practice saves one local recording per sound across reloads and allows deletion", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  const postRequests: string[] = [];
  page.on("request", request => { if (request.method() === "POST") postRequests.push(request.url()); });
  await page.addInitScript(() => {
    const state = { requests: 0, stoppedTracks: 0, plays: 0, recordings: 0 };
    Object.assign(window, { __recorderState: state });
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: {
      getUserMedia: async () => {
        state.requests += 1;
        return { getTracks: () => [{ stop: () => { state.stoppedTracks += 1; } }] };
      },
    } });
    class Recorder {
      state = "inactive"; mimeType = "audio/webm"; ondataavailable?: (event: { data: Blob }) => void; onstop?: () => void;
      start() { this.state = "recording"; }
      stop() { this.state = "inactive"; const state = (window as typeof window & { __recorderState: { recordings: number } }).__recorderState; state.recordings += 1; this.ondataavailable?.({ data: new Blob([`local audio ${state.recordings}`], { type: this.mimeType }) }); this.onstop?.(); }
    }
    Object.defineProperty(window, "MediaRecorder", { configurable: true, value: Recorder });
    HTMLMediaElement.prototype.play = async () => { state.plays += 1; };
  });
  await page.goto("/home/ipa");
  expect(await page.evaluate(() => (window as typeof window & { __recorderState: { requests: number } }).__recorderState.requests)).toBe(0);
  const record = page.getByRole("button", { name: "Luyện tập" }).first();
  await record.click();
  await expect(page.getByText(/Bản ghi được lưu riêng trên trình duyệt này/)).toBeVisible();
  await page.getByRole("button", { name: "Bắt đầu ghi" }).click();
  await page.getByRole("button", { name: "Dừng ghi" }).click();
  await expect(page.getByText("Bản ghi đã lưu trên trình duyệt này.")).toBeVisible();
  await page.getByRole("button", { name: "Nghe lại" }).click();
  await expect.poll(() => page.evaluate(() => (window as typeof window & { __recorderState: { plays: number } }).__recorderState.plays)).toBe(1);
  await expect(page.getByRole("button", { name: "Đang phát bản ghi…" })).toBeDisabled();
  await expect(page.getByRole("status")).toHaveText("Đang phát bản ghi…");
  await page.locator(".ipa-recorder audio").dispatchEvent("ended");
  await expect(page.getByRole("button", { name: "Nghe lại" })).toBeEnabled();
  expect(await page.evaluate(() => (window as typeof window & { __recorderState: { stoppedTracks: number } }).__recorderState.stoppedTracks)).toBeGreaterThanOrEqual(1);
  await page.getByRole("button", { name: "Ghi lại" }).click();
  await page.getByRole("button", { name: "Dừng ghi" }).click();
  await expect(page.getByText("Bản ghi đã lưu trên trình duyệt này.")).toBeVisible();
  const cached = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => { const request = indexedDB.open("t-english-ipa-recordings", 1); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
    const recordings = await new Promise<{ symbol: string; audio: Blob }[]>((resolve, reject) => { const request = db.transaction("recordings").objectStore("recordings").getAll(); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
    db.close(); return { count: recordings.length, content: await recordings.find(item => item.symbol === "/iː/")?.audio.text() };
  });
  expect(cached).toEqual({ count: 1, content: "local audio 2" });
  await page.reload();
  await page.getByRole("button", { name: "Luyện tập" }).first().click();
  await expect(page.getByText("Bản ghi đã lưu trên trình duyệt này.")).toBeVisible();
  await page.getByRole("button", { name: "Nghe lại" }).click();
  await expect.poll(() => page.evaluate(() => (window as typeof window & { __recorderState: { plays: number } }).__recorderState.plays)).toBe(1);
  await page.getByRole("button", { name: "Xóa bản ghi đã lưu" }).click();
  await expect(page.getByText("Đã xóa bản ghi khỏi trình duyệt này.")).toBeVisible();
  expect(postRequests).toEqual([]);
});

test("IPA practice reports the local cache limit", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } });
    class Recorder {
      state = "inactive"; mimeType = "audio/webm"; ondataavailable?: (event: { data: Blob }) => void; onstop?: () => void;
      start() { this.state = "recording"; }
      stop() { this.state = "inactive"; this.ondataavailable?.({ data: new Blob(["audio"], { type: this.mimeType }) }); this.onstop?.(); }
    }
    Object.defineProperty(window, "MediaRecorder", { configurable: true, value: Recorder });
  });
  await page.goto("/home/ipa");
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("t-english-ipa-recordings", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("recordings", { keyPath: "symbol" });
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction("recordings", "readwrite"); const store = transaction.objectStore("recordings");
      for (let index = 0; index < 20; index += 1) store.put({ symbol: `seed-${index}`, audio: new Blob(["x"]), durationMs: 1, savedAt: Date.now() });
      transaction.oncomplete = () => resolve(); transaction.onerror = () => reject(transaction.error);
    });
    db.close();
  });
  await page.getByRole("button", { name: "Luyện tập" }).first().click();
  await page.getByRole("button", { name: "Bắt đầu ghi" }).click();
  await page.getByRole("button", { name: "Dừng ghi" }).click();
  await expect(page.getByText(/Bộ nhớ luyện tập đã đầy/)).toBeVisible();
  await page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => { const request = indexedDB.open("t-english-ipa-recordings", 1); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
    await new Promise<void>((resolve, reject) => { const transaction = database.transaction("recordings", "readwrite"); const store = transaction.objectStore("recordings"); store.clear(); store.put({ symbol: "existing-large-recording", audio: new Blob([new Uint8Array(25 * 1024 * 1024)]), durationMs: 1, savedAt: Date.now() }); transaction.oncomplete = () => resolve(); transaction.onerror = () => reject(transaction.error); });
    database.close();
  });
  await page.getByRole("button", { name: "Bắt đầu ghi" }).click();
  await page.getByRole("button", { name: "Dừng ghi" }).click();
  await expect(page.getByText(/Bộ nhớ luyện tập đã đầy/)).toBeVisible();
});

test("IPA practice rejects a recording larger than 5 MB", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } });
    class Recorder {
      state = "inactive"; mimeType = "audio/webm"; ondataavailable?: (event: { data: Blob }) => void; onstop?: () => void;
      start() { this.state = "recording"; }
      stop() { this.state = "inactive"; this.ondataavailable?.({ data: new Blob([new Uint8Array(5 * 1024 * 1024 + 1)], { type: this.mimeType }) }); this.onstop?.(); }
    }
    Object.defineProperty(window, "MediaRecorder", { configurable: true, value: Recorder });
  });
  await page.goto("/home/ipa");
  await page.getByRole("button", { name: "Luyện tập" }).first().click();
  await page.getByRole("button", { name: "Bắt đầu ghi" }).click();
  await page.getByRole("button", { name: "Dừng ghi" }).click();
  await expect(page.getByText(/Bản ghi vượt quá giới hạn 5 MB/)).toBeVisible();
});

test("IPA practice automatically stops and saves at ten seconds", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.clock.install();
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } });
    class Recorder {
      state = "inactive"; mimeType = "audio/webm"; ondataavailable?: (event: { data: Blob }) => void; onstop?: () => void;
      start() { this.state = "recording"; }
      stop() { this.state = "inactive"; this.ondataavailable?.({ data: new Blob(["audio"], { type: this.mimeType }) }); this.onstop?.(); }
    }
    Object.defineProperty(window, "MediaRecorder", { configurable: true, value: Recorder });
  });
  await page.goto("/home/ipa");
  await page.getByRole("button", { name: "Luyện tập" }).first().click();
  await page.getByRole("button", { name: "Bắt đầu ghi" }).click();
  await expect(page.getByRole("button", { name: "Dừng ghi" })).toBeVisible();
  await page.clock.fastForward(10_000);
  await expect(page.getByText("Bản ghi đã lưu trên trình duyệt này.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Dừng ghi" })).toHaveCount(0);
});


test("guide popup has sound-specific diagrams, keyboard close and no recording", async ({ page, context }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/ipa");
  const groups = ["Monophthongs", "Diphthongs", "Fricatives", "Plosives", "Affricates", "Approximants", "Lateral", "Nasals"];
  let count = 0;
  for (const group of groups) {
    await page.getByRole("tab", { name: new RegExp(group) }).click();
    count += await page.getByRole("button", { name: /Hướng dẫn âm/ }).count();
  }
  expect(count).toBe(44);
  const trigger = page.getByRole("button", { name: "Hướng dẫn âm /ŋ/" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const guide = page.getByRole("dialog", { name: "Hướng dẫn âm /ŋ/" });
  await expect(guide.getByRole("img")).toHaveCount(2);
  await expect(guide.getByText("Đường miệng bị chặn; hơi thoát qua mũi.")).toBeVisible();
  await expect(guide.getByRole("button", { name: "Đóng guide" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(guide.getByRole("link")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(guide.getByRole("button", { name: "Đóng guide" })).toBeFocused();
  expect((await new AxeBuilder({ page }).include("dialog").analyze()).violations).toEqual([]);
  expect(await guide.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("ipa-guide-popup.png") });
  await page.keyboard.press("Escape");
  await expect(guide).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await page.getByRole("tab", { name: /Diphthongs/ }).click();
  await page.getByRole("button", { name: "Hướng dẫn âm /aʊ/" }).click();
  const diphthong = page.getByRole("dialog", { name: "Hướng dẫn âm /aʊ/" });
  await expect(diphthong.getByRole("img", { name: /Sơ đồ môi/ })).toHaveAccessibleName(/Hạ hàm/);
  await diphthong.getByRole("button", { name: "Lướt tới /ʊ/" }).click();
  await expect(diphthong.getByRole("img", { name: /Sơ đồ môi/ })).toHaveAccessibleName(/Môi tròn/);
  await diphthong.getByRole("button", { name: "Đóng guide" }).click();
  await expect(page.locator(".ipa-recorder")).toHaveCount(0);
});

test("first vowel guide walks from IPA to video, speaking and exercises", async ({ page, context }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.route("https://www.youtube-nocookie.com/embed/**", route => route.fulfill({
    contentType: "text/html",
    body: '<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0}button{width:100vw;height:100vh}</style><button>Play video</button>',
  }));
  await page.goto("/home/ipa");
  await page.getByRole("button", { name: "IPA là gì? Cách học" }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "Cách học trong trang này" })).toBeVisible();
  await page.getByRole("button", { name: "Bắt đầu với âm /iː/" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "IPA là gì?" })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("intro.png") });
  const next = dialog.getByRole("button", { name: "Tiếp theo" });
  await next.click();
  await expect(dialog.locator("iframe")).toHaveAttribute("src", /embed\/RZmGzSb-6OM/);
  const frame = dialog.locator(".ipa-video-frame");
  const player = frame.frameLocator("iframe").getByRole("button", { name: "Play video" });
  await expect(player).toBeVisible();
  const videoBox = (await frame.boundingBox())!;
  const playerBox = (await player.boundingBox())!;
  expect(videoBox.height).toBeGreaterThanOrEqual(200);
  expect(Math.abs(playerBox.width - videoBox.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(playerBox.height - videoBox.height)).toBeLessThanOrEqual(1);
  await next.click();
  await expect(dialog.getByRole("heading", { name: "Đọc và phát âm theo" })).toBeFocused();
  await dialog.getByRole("button", { name: "Quay lại" }).click();
  await expect(dialog.locator("iframe")).toBeVisible();
  await next.click();
  await dialog.getByRole("button", { name: "Làm bài tập /iː/" }).click();
  await expect(page.getByText(/Tập trung vào âm/)).toContainText("/iː/");
  await page.getByRole("button", { name: "Bắt đầu", exact: true }).click();
  await expect(page.locator(".ipa-quiz-setup")).toHaveCount(0);
});
