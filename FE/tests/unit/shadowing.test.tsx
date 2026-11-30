import { act, fireEvent, render, screen } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { ShadowingDialog } from "@/features/listening/components/shadowing-dialog";
import { listeningLessonFixture } from "./listening-lesson-fixture";
import { dictationSentences } from "@/features/listening/dictation";
import { shadowingCopy } from "@/i18n/shadowing";
import { speakingCopy } from "@/i18n/speaking";
import { mockListeningMedia } from "../fixtures/listening-media";

const t = shadowingCopy.vi, s = speakingCopy.vi, lesson = listeningLessonFixture("fox-grapes");
const stopTrack = vi.fn(), getMedia = vi.fn(); let urls = 0; let media: ReturnType<typeof mockListeningMedia>;
class FakeRecorder {
  state: RecordingState = "inactive"; mimeType = "audio/webm";
  ondataavailable: ((event: BlobEvent) => void) | null = null; onstop: (() => void) | null = null; onerror: (() => void) | null = null;
  start() { this.state = "recording"; }
  stop() { this.state = "inactive"; this.ondataavailable?.({ data: new Blob([new Uint8Array(10)]) } as BlobEvent); this.onstop?.(); }
}
beforeEach(() => {
  urls = 0; stopTrack.mockClear(); media = mockListeningMedia();
  getMedia.mockReset().mockResolvedValue({ getTracks: () => [{ stop: stopTrack }] });
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: getMedia } }); vi.stubGlobal("MediaRecorder", FakeRecorder);
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => `blob:shadow-${++urls}`) }); Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() });
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value() { this.open = true; } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value() { this.open = false; } });
});
function setup() { const user = userEvent.setup(); const view = render(<LocaleProvider><ShadowingDialog lesson={lesson} onClose={() => {}} /></LocaleProvider>); return { user, view }; }
async function record(user: ReturnType<typeof userEvent.setup>) { await user.click(screen.getByRole("button", { name: s.start })); await user.click(await screen.findByRole("button", { name: s.stop })); }

it("records an attempt, then plays the model followed by the attempt", async () => {
  const { user } = setup(); expect(getMedia).not.toHaveBeenCalled(); expect(screen.getByRole("button", { name: t.compare })).toBeDisabled();
  await record(user); expect(stopTrack).toHaveBeenCalledTimes(1); expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
  media.play.mockClear(); await user.click(screen.getByRole("button", { name: t.compare })); expect(media.play).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("status")).toHaveTextContent(t.comparing);
  act(() => { fireEvent.ended(document.querySelectorAll("audio")[0]); });
  expect(media.play).toHaveBeenCalledTimes(2); expect(media.play.mock.contexts[1]).toBe(document.querySelectorAll("audio")[1]);
  act(() => { fireEvent.ended(document.querySelectorAll("audio")[1]); });
  expect(screen.getByRole("button", { name: t.compare })).toBeEnabled();
});
it("keeps ratings session-only and requires a recording first", async () => {
  const { user } = setup(); expect(screen.getAllByRole("radio")[0]).toBeDisabled();
  await record(user); const radios = screen.getAllByRole("radio"); expect(radios).toHaveLength(3); await user.click(radios[2]);
  const total = dictationSentences[lesson.id].length;
  for (let i = 0; i < total; i++) {
    if (i > 0) { await record(user); await user.click(screen.getAllByRole("radio")[1]); }
    await user.click(screen.getByRole("button", { name: i === total - 1 ? t.finish : t.next }));
  }
  expect(screen.getByRole("heading", { name: t.complete })).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled(); expect(localStorage.length).toBe(0); expect(sessionStorage.length).toBe(0);
});
it("shows a localized alert when the microphone is denied and uploads nothing", async () => {
  getMedia.mockRejectedValue(new Error("denied")); const { user } = setup();
  await user.click(screen.getByRole("button", { name: s.start })); expect(await screen.findByRole("alert")).toHaveTextContent(s.denied);
  expect(URL.createObjectURL).not.toHaveBeenCalled(); expect(screen.getAllByRole("radio")[0]).toBeDisabled();
});
it("shows an unsupported state without MediaRecorder", async () => {
  vi.stubGlobal("MediaRecorder", undefined); const { user } = setup();
  await user.click(screen.getByRole("button", { name: s.start })); expect(screen.getByRole("alert")).toHaveTextContent(s.unsupported); expect(getMedia).not.toHaveBeenCalled();
});
it("stops audio and releases the recording on exit", async () => {
  const { user, view } = setup(); await record(user); media.pause.mockClear();
  view.unmount(); expect(media.pause).toHaveBeenCalled(); expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:shadow-1");
});
