import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { IpaRecorder } from "@/features/ipa/components/ipa-recorder";

const cache = vi.hoisted(() => ({ get: vi.fn(), save: vi.fn(), remove: vi.fn() }));
vi.mock("@/features/ipa/components/ipa-recording-cache", () => ({
  getCachedRecording: cache.get,
  saveCachedRecording: cache.save,
  deleteCachedRecording: cache.remove,
}));

class FakeMediaRecorder {
  static onCreate?: (recorder: FakeMediaRecorder) => void;
  state: RecordingState = "inactive";
  mimeType = "audio/webm";
  ondataavailable: ((event: BlobEvent) => void) | null = null;
  onstop: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(public stream: MediaStream) { FakeMediaRecorder.onCreate?.(this); }
  start() { this.state = "recording"; }
  stop() { this.state = "inactive"; this.ondataavailable?.({ data: new Blob(["audio"], { type: this.mimeType }) } as BlobEvent); this.onstop?.(); }
}

function renderRecorder() { return render(<LocaleProvider><IpaRecorder symbol="/iː/" /></LocaleProvider>); }

async function record(user: ReturnType<typeof userEvent.setup>) {
  const stopTrack = vi.fn();
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [{ stop: stopTrack }] }) } });
  vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => "blob:recording") });
  Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() });
  renderRecorder();
  await user.click(screen.getByRole("button", { name: "Bắt đầu ghi" }));
  await user.click(screen.getByRole("button", { name: "Dừng ghi" }));
  await screen.findByText("Bản ghi đã lưu trên trình duyệt này.");
  return stopTrack;
}

describe("IPA recorder local cache", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    cache.get.mockReset().mockResolvedValue(undefined);
    cache.save.mockReset().mockResolvedValue(undefined);
    cache.remove.mockReset().mockResolvedValue(undefined);
    FakeMediaRecorder.onCreate = undefined;
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  });

  it("releases a microphone permission granted after the recorder has closed", async () => {
    let grant!: (stream: MediaStream) => void;
    const stopTrack = vi.fn();
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: vi.fn(() => new Promise<MediaStream>(resolve => { grant = resolve; })) } });
    vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
    const user = userEvent.setup(); const view = renderRecorder();
    await user.click(screen.getByRole("button", { name: "Bắt đầu ghi" }));
    expect(screen.getByRole("button", { name: "Bắt đầu ghi" })).toBeDisabled();
    view.unmount();
    await act(async () => { grant({ getTracks: () => [{ stop: stopTrack }] } as unknown as MediaStream); });
    expect(stopTrack).toHaveBeenCalledOnce();
    expect(cache.save).not.toHaveBeenCalled();
  });

  it("discards an active partial capture and stops tracks when closed", async () => {
    const stopTrack = vi.fn(); let recorder: FakeMediaRecorder | undefined;
    FakeMediaRecorder.onCreate = value => { recorder = value; };
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [{ stop: stopTrack }] }) } });
    vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
    const user = userEvent.setup(); const view = renderRecorder();
    await user.click(screen.getByRole("button", { name: "Bắt đầu ghi" }));
    expect(recorder?.state).toBe("recording");
    view.unmount();
    expect(recorder?.state).toBe("inactive");
    expect(stopTrack).toHaveBeenCalledOnce();
    expect(cache.save).not.toHaveBeenCalled();
  });

  it("does not create an audio URL when an explicit save completes after close", async () => {
    let finish!: () => void;
    cache.save.mockImplementation(() => new Promise<void>(resolve => { finish = resolve; }));
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => "blob:late") });
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [{ stop() {} }] }) } });
    vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
    const user = userEvent.setup(); const view = renderRecorder();
    await user.click(screen.getByRole("button", { name: "Bắt đầu ghi" }));
    await user.click(screen.getByRole("button", { name: "Dừng ghi" }));
    await waitFor(() => expect(cache.save).toHaveBeenCalledOnce());
    view.unmount(); await act(async () => { finish(); });
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });

  it("records after a gesture, stores locally, replays, and releases media resources", async () => {
    const user = userEvent.setup();
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    const stopTrack = await record(user);
    expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalledOnce();
    expect(cache.save).toHaveBeenCalledWith(expect.objectContaining({ symbol: "/iː/", audio: expect.any(Blob), durationMs: expect.any(Number) }));
    expect(stopTrack).toHaveBeenCalledOnce();
    const playButton = screen.getByRole("button", { name: "Nghe lại" });
    await user.click(playButton);
    expect(play).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Đang phát bản ghi…" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Đang phát bản ghi…");
    const audio = screen.getByRole("region", { name: /Luyện tập âm/ }).querySelector("audio");
    if (!audio) throw new Error("Expected the saved audio element to be available");
    fireEvent.ended(audio);
    expect(screen.getByRole("button", { name: "Nghe lại" })).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "Ghi lại" }));
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Dừng ghi" }));
    await waitFor(() => expect(cache.save).toHaveBeenCalledTimes(2));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:recording");
  });

  it("restores a saved recording after reopening and deletes it on request", async () => {
    const audio = new Blob(["saved audio"], { type: "audio/webm" });
    cache.get.mockResolvedValue({ symbol: "/iː/", audio, durationMs: 1000, savedAt: Date.now() });
    const user = userEvent.setup();
    renderRecorder();
    expect(await screen.findByText("Bản ghi đã lưu trên trình duyệt này.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Xóa bản ghi đã lưu" }));
    await waitFor(() => expect(cache.remove).toHaveBeenCalledWith("/iː/"));
    expect(screen.getByText("Đã xóa bản ghi khỏi trình duyệt này.")).toBeVisible();
  });

  it("reports denied permission and unsupported browsers", async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: vi.fn().mockRejectedValue(new DOMException("denied", "NotAllowedError")) } });
    vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
    const view = renderRecorder();
    await user.click(screen.getByRole("button", { name: "Bắt đầu ghi" }));
    expect(await screen.findByText(/kiểm tra quyền truy cập/)).toBeVisible();
    view.unmount();
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: undefined });
    vi.stubGlobal("MediaRecorder", undefined);
    renderRecorder();
    await user.click(screen.getByRole("button", { name: "Bắt đầu ghi" }));
    expect(screen.getByText(/không hỗ trợ ghi âm/)).toBeVisible();
  });

  it("discards an interrupted partial recording and releases the microphone", async () => {
    const user = userEvent.setup();
    const stopTrack = vi.fn();
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [{ stop: stopTrack }] }) } });
    vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
    renderRecorder();
    let interrupted: FakeMediaRecorder | undefined;
    FakeMediaRecorder.onCreate = recorder => { interrupted = recorder; };
    await user.click(screen.getByRole("button", { name: "Bắt đầu ghi" }));
    interrupted?.onerror?.();
    expect(await screen.findByText("Quá trình ghi âm đã bị gián đoạn.")).toBeVisible();
    expect(stopTrack).toHaveBeenCalledOnce();
    expect(cache.save).not.toHaveBeenCalled();
  });

  it.each([["en", /saved in this browser/], ["es", /se guarda en este navegador/]] as const)("explains local recording in %s", async (locale, expected) => {
    window.localStorage.setItem("tenglish-locale", locale);
    renderRecorder();
    expect(await screen.findByText(expected)).toBeVisible();
  });

  it("explains when the local browser cache is full", async () => {
    const user = userEvent.setup();
    cache.save.mockRejectedValueOnce(new Error("storage-limit"));
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [{ stop: vi.fn() }] }) } });
    vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
    renderRecorder();
    await user.click(screen.getByRole("button", { name: "Bắt đầu ghi" }));
    await user.click(screen.getByRole("button", { name: "Dừng ghi" }));
    expect(await screen.findByText(/Bộ nhớ luyện tập đã đầy/)).toBeVisible();
  });
});
