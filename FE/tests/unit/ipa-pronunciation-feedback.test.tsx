import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { GuestProvider } from "@/features/guest/guest-context";
import { IpaPronunciationFeedback, soundLevel } from "@/features/ipa/components/ipa-pronunciation-feedback";
import { IpaRecorder } from "@/features/ipa/components/ipa-recorder";
import { encodeWav } from "@/features/ipa/wav";

const wav = vi.hoisted(() => ({ convert: vi.fn() }));
vi.mock("@/features/ipa/wav", async importOriginal => ({ ...(await importOriginal<typeof import("@/features/ipa/wav")>()), toWav16k: wav.convert }));
vi.mock("@/features/ipa/components/ipa-recording-cache", () => ({
  getCachedRecording: vi.fn().mockResolvedValue({ symbol: "/iː/", audio: new Blob(["webm"], { type: "audio/webm" }), durationMs: 1200, savedAt: 1 }),
  saveCachedRecording: vi.fn(), deleteCachedRecording: vi.fn(),
}));

const PATH = "/api/v1/me/pronunciation-feedback";
const GOOD = { pronunciationScore: 82.4, accuracyScore: 78, confidence: "high", phonemes: [{ phoneme: "s", accuracyScore: 91 }, { phoneme: "iː", accuracyScore: 64 }, { phoneme: "x", accuracyScore: 30 }] };
const problem = (status: number) => new Response(JSON.stringify({ status, title: "Pronunciation feedback unavailable" }), { status, headers: { "content-type": "application/problem+json" } });

type Call = { url: string; init?: RequestInit };
function stubServer(options: { available?: boolean | "error"; assess?: () => Response } = {}) {
  const calls: Call[] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    if (url === "/api/v1/auth/csrf") return Response.json({ headerName: "X-XSRF-TOKEN", token: "csrf" });
    if (url === PATH && (!init?.method || init.method === "GET")) return options.available === "error" ? problem(500) : Response.json({ available: options.available ?? true });
    if (url === PATH && init?.method === "POST") return options.assess ? options.assess() : Response.json(GOOD);
    throw new Error(`Unexpected request ${url}`);
  }));
  return calls;
}
const recording = { audio: new Blob(["webm"], { type: "audio/webm" }), durationMs: 1200 };
const renderFeedback = () => render(<LocaleProvider><IpaPronunciationFeedback symbol="/iː/" words={["see", "green", "tea"]} recording={recording} /></LocaleProvider>);

describe("IPA-003 pronunciation check", () => {
  beforeEach(() => { localStorage.setItem("tenglish-locale", "en"); wav.convert.mockReset().mockResolvedValue(new Blob(["RIFF"], { type: "audio/wav" })); });

  it("stays hidden when the provider is not configured or the status request fails", async () => {
    for (const available of [false, "error"] as const) {
      const calls = stubServer({ available });
      const view = renderFeedback();
      await waitFor(() => expect(calls.some(call => call.url === PATH)).toBe(true));
      expect(screen.queryByRole("button", { name: "Check pronunciation" })).toBeNull();
      view.unmount();
    }
  });

  it("asks for consent before every check, sends WAV with the chosen word, and shows an estimate with text labels", async () => {
    const calls = stubServer(); const user = userEvent.setup();
    renderFeedback();
    const check = await screen.findByRole("button", { name: "Check pronunciation" });
    expect(check).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "green" }));
    expect(screen.getByRole("button", { name: "green" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("checkbox", { name: /Send this recording to Microsoft Azure/ }));
    await user.click(check);
    expect(await screen.findByText("82")).toBeInTheDocument();
    expect(screen.getByText("The service is fairly sure about this result.")).toBeInTheDocument();
    expect(screen.getByText("91 · clear")).toBeInTheDocument();
    expect(screen.getByText("64 · nearly")).toBeInTheDocument();
    expect(screen.getByText("30 · practise")).toBeInTheDocument();
    expect(screen.getByText(/automatic estimate, not a test result/)).toBeInTheDocument();
    const post = calls.find(call => call.init?.method === "POST")!;
    expect((post.init!.headers as Record<string, string>)["X-XSRF-TOKEN"]).toBe("csrf");
    expect((post.init!.headers as Record<string, string>)["Content-Type"]).toBeUndefined();
    const form = post.init!.body as FormData;
    expect([form.get("referenceText"), form.get("symbol"), form.get("durationMs"), form.get("consent")]).toEqual(["green", "/iː/", "1200", "true"]);
    expect((form.get("audio") as File).type).toBe("audio/wav");
    expect(wav.convert).toHaveBeenCalledWith(recording.audio);
    await user.click(screen.getByRole("button", { name: "Check again" }));
    expect(screen.getByRole("checkbox", { name: /Send this recording/ })).not.toBeChecked();
    expect(screen.getByRole("button", { name: "Check pronunciation" })).toBeDisabled();
  });

  it.each([[429, "Too many checks in a minute"], [504, "The check took too long"], [503, "Pronunciation check is unavailable right now"], [400, "This recording could not be checked"], [500, "The check failed"]])(
    "explains a %i answer as a service state, not a learner score, and allows a retry", async (status, message) => {
      stubServer({ assess: () => problem(status) }); const user = userEvent.setup();
      renderFeedback();
      await user.click(await screen.findByRole("checkbox", { name: /Send this recording/ }));
      await user.click(screen.getByRole("button", { name: "Check pronunciation" }));
      expect(await screen.findByRole("status")).toHaveTextContent(message);
      expect(screen.queryByText("Estimated score")).toBeNull();
      expect(screen.getByRole("checkbox", { name: /Send this recording/ })).not.toBeChecked();
    });

  it("treats a malformed provider answer and a failed conversion as a failed check", async () => {
    stubServer({ assess: () => Response.json({ pronunciationScore: 140 }) }); const user = userEvent.setup();
    const view = renderFeedback();
    await user.click(await screen.findByRole("checkbox", { name: /Send this recording/ }));
    await user.click(screen.getByRole("button", { name: "Check pronunciation" }));
    expect(await screen.findByRole("status")).toHaveTextContent("The check failed");
    view.unmount();
    wav.convert.mockRejectedValue(new Error("decode"));
    const calls = stubServer();
    renderFeedback();
    await user.click(await screen.findByRole("checkbox", { name: /Send this recording/ }));
    await user.click(screen.getByRole("button", { name: "Check pronunciation" }));
    expect(await screen.findByRole("status")).toHaveTextContent("The check failed");
    expect(calls.some(call => call.init?.method === "POST")).toBe(false);
  });

  it("appears in the IPA lab recorder for signed-in learners only", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => "blob:recording") });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() });
    let calls = stubServer();
    const view = render(<LocaleProvider><IpaRecorder symbol="/iː/" words={["see", "green", "tea"]} /></LocaleProvider>);
    expect(await screen.findByRole("button", { name: "Check pronunciation" })).toBeInTheDocument();
    view.unmount();
    calls = stubServer();
    render(<LocaleProvider><GuestProvider><IpaRecorder symbol="/iː/" words={["see", "green", "tea"]} /></GuestProvider></LocaleProvider>);
    await screen.findByRole("button", { name: "Start recording" });
    expect(screen.queryByRole("button", { name: "Check pronunciation" })).toBeNull();
    expect(calls).toHaveLength(0);
  });

  it("encodes 16 kHz mono 16-bit PCM WAV and grades sounds at fixed thresholds", async () => {
    const view = new DataView(await encodeWav(new Float32Array([0, 1, -1, 2])).arrayBuffer());
    const text = (offset: number) => String.fromCharCode(...Array.from({ length: 4 }, (_, i) => view.getUint8(offset + i)));
    expect([text(0), text(8), text(12), text(36)]).toEqual(["RIFF", "WAVE", "fmt ", "data"]);
    expect([view.getUint16(22, true), view.getUint32(24, true), view.getUint16(34, true), view.getUint32(40, true)]).toEqual([1, 16000, 16, 8]);
    expect([view.getInt16(44, true), view.getInt16(46, true), view.getInt16(48, true), view.getInt16(50, true)]).toEqual([0, 32767, -32768, 32767]);
    expect([soundLevel(80), soundLevel(79.9), soundLevel(60), soundLevel(59.9)]).toEqual(["good", "close", "close", "practise"]);
  });
});
