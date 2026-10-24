import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { IpaRecorder } from "@/features/ipa/components/ipa-recorder";

class FakeMediaRecorder {
  state: RecordingState = "inactive";
  mimeType = "audio/webm";
  ondataavailable: ((event: BlobEvent) => void) | null = null;
  onstop: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(public stream: MediaStream) {}
  start() { this.state = "recording"; }
  stop() { this.state = "inactive"; this.ondataavailable?.({ data: new Blob(["audio"], { type: this.mimeType }) } as BlobEvent); this.onstop?.(); }
}

function renderRecorder() { return render(<LocaleProvider><IpaRecorder symbol="/iː/" referenceText="see" /></LocaleProvider>); }

async function makeRecording(user: ReturnType<typeof userEvent.setup>) {
  const stopTrack = vi.fn();
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [{ stop: stopTrack }] }) } });
  vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => "blob:recording") });
  Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() });
  renderRecorder();
  await user.click(screen.getByRole("button", { name: "Bắt đầu ghi" }));
  await user.click(screen.getByRole("button", { name: "Dừng ghi" }));
  return stopTrack;
}

describe("IPA recorder and pronunciation assessment", () => {
  beforeEach(() => vi.unstubAllGlobals());

  it("records only after a gesture, allows replay, and releases resources", async () => {
    const user = userEvent.setup();
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const view = await makeRecording(user);
    expect(view).toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Nghe lại" }));
    expect(play).toHaveBeenCalledOnce();
    await user.click(screen.getByRole("button", { name: "Ghi lại" }));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:recording");
  });

  it("requires explicit consent and submits audio with CSRF before showing an estimated score", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ headerName: "X-XSRF-TOKEN", token: "csrf" }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ pronunciationScore: 82, accuracyScore: 78, confidence: "high", phonemes: [{ phoneme: "iː", accuracyScore: 78 }] }) });
    vi.stubGlobal("fetch", fetchMock);
    await makeRecording(user);
    const assess = screen.getByRole("button", { name: "Chấm phát âm" });
    expect(assess).toBeDisabled();
    await user.click(screen.getByRole("checkbox"));
    await user.click(assess);
    expect(await screen.findByText("Điểm ước tính: 82/100")).toBeVisible();
    const request = fetchMock.mock.calls[1][1] as RequestInit;
    const body = request.body as FormData;
    expect(body.get("referenceText")).toBe("see");
    expect(body.get("symbol")).toBe("/iː/");
    expect(body.get("consent")).toBe("true");
    expect(request.headers).toEqual({ "X-XSRF-TOKEN": "csrf" });
  });

  it("keeps replay available when the provider is unavailable", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce({ ok: true, json: async () => ({ headerName: "X-XSRF-TOKEN", token: "csrf" }) }).mockResolvedValueOnce({ ok: false }));
    await makeRecording(user);
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Chấm phát âm" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/chưa thể chấm phát âm/);
    expect(screen.getByRole("button", { name: "Nghe lại" })).toBeEnabled();
  });

  it("reports denied permission and unsupported browsers", async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: vi.fn().mockRejectedValue(new DOMException("denied", "NotAllowedError")) } });
    vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
    const view = renderRecorder();
    await user.click(screen.getByRole("button", { name: "Bắt đầu ghi" }));
    expect(screen.getByText(/kiểm tra quyền truy cập/)).toBeVisible();
    view.unmount();
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: undefined });
    vi.stubGlobal("MediaRecorder", undefined);
    renderRecorder();
    await user.click(screen.getByRole("button", { name: "Bắt đầu ghi" }));
    expect(screen.getByText(/không hỗ trợ ghi âm/)).toBeVisible();
  });
});
