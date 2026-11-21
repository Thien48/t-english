import { act, fireEvent, render, screen } from "@testing-library/react";
import { expectOnlyLessonCredit } from "./lesson-credit-calls";
import userEvent from "@testing-library/user-event";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { SpeakingLab } from "@/features/speaking/speaking-lab";
import { speakingTopics } from "@/features/speaking/catalog";
import { speakingCopy } from "@/i18n/speaking";
import { SPEAKING_MAX_BYTES } from "@/features/speaking/use-speaking-recorder";
import { resetFinishedLessons } from "@/components/use-finished-lessons";
let latest: FakeRecorder, utterance: SpeechSynthesisUtterance;
const stopTrack = vi.fn(), getMedia = vi.fn(); let urls = 0;
class FakeRecorder {
  static onCreate(value: FakeRecorder) { latest = value; }
  static fail = false; static bytes = 10; static empty = false;
  state: RecordingState = "inactive"; mimeType = "audio/webm";
  ondataavailable: ((event: BlobEvent) => void) | null = null; onstop: (() => void) | null = null; onerror: (() => void) | null = null;
  constructor() { if (FakeRecorder.fail) throw new Error("fixture-constructor"); FakeRecorder.onCreate(this); }
  start() { this.state = "recording"; }
  stop() { this.state = "inactive"; if (!FakeRecorder.empty) this.ondataavailable?.({ data: new Blob([new Uint8Array(FakeRecorder.bytes)]) } as BlobEvent); this.onstop?.(); }
}
beforeEach(() => {
  urls = 0; FakeRecorder.fail = false; FakeRecorder.bytes = 10; FakeRecorder.empty = false; stopTrack.mockClear();
  getMedia.mockReset().mockResolvedValue({ getTracks: () => [{ stop: stopTrack }] });
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: getMedia } }); vi.stubGlobal("MediaRecorder", FakeRecorder);
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => `blob:speaking-${++urls}`) }); Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {}); vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; voice = null; onstart = null; onend = null; onerror = null; constructor(public text: string) {} });
  vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), getVoices: () => [], speak: vi.fn((value: SpeechSynthesisUtterance) => { utterance = value; }) });
});
afterEach(() => { vi.useRealTimers(); resetFinishedLessons(); });
async function setup() { const user = userEvent.setup(); const view = render(<LocaleProvider><SpeakingLab /></LocaleProvider>); await user.click(screen.getByRole("button", { name: "Luyện chủ đề: Introduce yourself" })); return { user, view }; }
async function record(user: ReturnType<typeof userEvent.setup>) { await user.click(screen.getByRole("button", { name: "Bắt đầu ghi âm" })); await user.click(await screen.findByRole("button", { name: "Dừng ghi âm" })); }
it("has three original A1/A2 topics with localized guidance and no automatic media", async () => {
  expect(speakingTopics).toHaveLength(3); expect(new Set(speakingTopics.map(t => t.id)).size).toBe(3);
  for (const topic of speakingTopics) { expect(topic.guidance).toHaveLength(3); expect(topic.sample.split(" ").length).toBeGreaterThan(30); for (const point of topic.guidance) for (const text of Object.values(point)) expect(text.length).toBeGreaterThan(15); }
  await setup(); expect(screen.getByRole("heading", { level: 1 })).toHaveFocus(); expect(getMedia).not.toHaveBeenCalled(); expect(speechSynthesis.speak).not.toHaveBeenCalled();
});
it("records, replays once with visible status, replaces/deletes and writes no private data", async () => {
  const { user } = await setup(); await record(user); expect(stopTrack).toHaveBeenCalledTimes(1); expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
  const play = screen.getByRole("button", { name: "Nghe bản ghi của tôi" }); await user.click(play); expect(screen.getByRole("button", { name: "Đang phát bản ghi…" })).toBeDisabled(); expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
  fireEvent.ended(document.querySelector("audio")!); expect(play).toBeEnabled();
  await user.click(screen.getByRole("button", { name: "Ghi âm lại" })); await user.click(screen.getByRole("button", { name: "Dừng ghi âm" })); expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:speaking-1");
  await user.click(screen.getByRole("button", { name: "Xóa bản ghi" })); expect(document.querySelector("audio")).toBeNull(); expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:speaking-2"); expectOnlyLessonCredit(); expect(localStorage.length).toBe(0);
});
it("interlocks sample, capture and replay, preserving checklist only in the topic visit", async () => {
  const { user } = await setup(); await user.click(screen.getByRole("button", { name: "Nghe câu mẫu" })); expect(utterance.text).toBe(speakingTopics[0].sample);
  await user.click(screen.getByRole("button", { name: "Bắt đầu ghi âm" })); expect(speechSynthesis.cancel).toHaveBeenCalledTimes(1); expect(screen.getByRole("button", { name: "Nghe câu mẫu" })).toBeDisabled();
  await user.click(screen.getByRole("button", { name: "Dừng ghi âm" })); await user.click(screen.getByRole("button", { name: "Nghe bản ghi của tôi" })); expect(screen.getByRole("button", { name: "Nghe câu mẫu" })).toBeDisabled(); await user.click(screen.getByRole("button", { name: "Dừng bản ghi" }));
  await user.click(screen.getAllByRole("checkbox")[0]); await user.click(screen.getByRole("button", { name: "Về danh sách chủ đề" })); expect(screen.getByRole("heading", { level: 1 })).toHaveFocus(); await user.click(screen.getByRole("button", { name: "Luyện chủ đề: Introduce yourself" })); expect(screen.getAllByRole("checkbox")[0]).not.toBeChecked(); expect(screen.queryByRole("button", { name: "Nghe bản ghi của tôi" })).not.toBeInTheDocument();
});
it("marks the topic finished on its card only after a recording and every self-check (UI-011)", async () => {
  const { user } = await setup(); await record(user);
  const boxes = screen.getAllByRole("checkbox"); await user.click(boxes[0]); await user.click(boxes[1]);
  expect(localStorage.getItem("tenglish.finishedLessons")).toBeNull();
  await user.click(boxes[2]); await user.click(screen.getByRole("button", { name: "Về danh sách chủ đề" }));
  const finished = screen.getAllByText("Đã học"); expect(finished).toHaveLength(1);
  expect(finished[0].closest("[class*=\"card\"]")).toHaveTextContent("Introduce yourself"); expectOnlyLessonCredit();
});
it("releases late permission after exit without creating a blob URL", async () => {
  let grant!: (stream: MediaStream) => void; getMedia.mockImplementation(() => new Promise<MediaStream>(resolve => { grant = resolve; })); const { user } = await setup();
  await user.dblClick(screen.getByRole("button", { name: "Bắt đầu ghi âm" })); expect(getMedia).toHaveBeenCalledTimes(1); expect(screen.getByRole("button", { name: "Nghe câu mẫu" })).toBeDisabled();
  await user.click(screen.getByRole("button", { name: "Về danh sách chủ đề" })); await act(async () => grant({ getTracks: () => [{ stop: stopTrack }] } as unknown as MediaStream)); expect(stopTrack).toHaveBeenCalledTimes(1); expect(URL.createObjectURL).not.toHaveBeenCalled();
});
it("discards partial capture on exit and ignores old stop callbacks after a new recording", async () => {
  const { user, view } = await setup(); await record(user); const staleStop = latest.onstop;
  await user.click(screen.getByRole("button", { name: "Ghi âm lại" })); act(() => staleStop?.()); expect(stopTrack).toHaveBeenCalledTimes(1);
  view.unmount(); expect(latest.state).toBe("inactive"); expect(stopTrack).toHaveBeenCalledTimes(2); expect(URL.createObjectURL).toHaveBeenCalledTimes(1); expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:speaking-1");
});
it("stops at 60 seconds and releases media timers", async () => {
  vi.useFakeTimers(); render(<LocaleProvider><SpeakingLab /></LocaleProvider>); fireEvent.click(screen.getByRole("button", { name: "Luyện chủ đề: Introduce yourself" }));
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Bắt đầu ghi âm" })); await Promise.resolve(); });
  act(() => vi.advanceTimersByTime(60_000)); expect(latest.state).toBe("inactive"); expect(stopTrack).toHaveBeenCalledTimes(1); expect(screen.getByRole("button", { name: "Nghe bản ghi của tôi" })).toBeEnabled();
});
it("rejects oversize capture but preserves the previous recording", async () => {
  const { user } = await setup(); await record(user); await user.click(screen.getByRole("button", { name: "Ghi âm lại" })); FakeRecorder.bytes = SPEAKING_MAX_BYTES + 1; await user.click(screen.getByRole("button", { name: "Dừng ghi âm" })); expect(screen.getByRole("alert")).toHaveTextContent("vượt quá 8 MB"); expect(document.querySelector("audio")).toHaveAttribute("src", "blob:speaking-1"); expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
});
it("cleans up interrupted/empty capture and constructor failure", async () => {
  const { user } = await setup(); FakeRecorder.fail = true; await user.click(screen.getByRole("button", { name: "Bắt đầu ghi âm" })); expect(stopTrack).toHaveBeenCalledTimes(1); expect(screen.getByRole("alert")).toHaveTextContent("Không thể dùng micro");
  FakeRecorder.fail = false; await user.click(screen.getByRole("button", { name: "Bắt đầu ghi âm" })); act(() => latest.onerror?.()); expect(screen.getByRole("alert")).toHaveTextContent("bị gián đoạn"); expect(URL.createObjectURL).not.toHaveBeenCalled();
  FakeRecorder.empty = true; await user.click(screen.getByRole("button", { name: "Bắt đầu ghi âm" })); await user.click(screen.getByRole("button", { name: "Dừng ghi âm" })); expect(URL.createObjectURL).not.toHaveBeenCalled(); expect(stopTrack).toHaveBeenCalledTimes(3);
});
it("handles denied permission, keeps an older take and supports unavailable recording", async () => {
  const { user, view } = await setup(); await record(user); getMedia.mockRejectedValueOnce(new Error("denied")); await user.click(screen.getByRole("button", { name: "Ghi âm lại" })); expect(screen.getByRole("alert")).toHaveTextContent("Không thể dùng micro"); expect(screen.getByRole("button", { name: "Nghe bản ghi của tôi" })).toBeEnabled(); view.unmount();
  vi.stubGlobal("MediaRecorder", undefined); await setup(); await user.click(screen.getByRole("button", { name: "Bắt đầu ghi âm" })); expect(screen.getByRole("alert")).toHaveTextContent("không hỗ trợ ghi âm");
});
it("handles playback rejection/asynchronous error and pauses on unmount", async () => {
  const { user, view } = await setup(); await record(user); vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValueOnce(new Error("blocked")); await user.click(screen.getByRole("button", { name: "Nghe bản ghi của tôi" })); expect(screen.getByRole("alert")).toHaveTextContent("Chưa phát được bản ghi");
  await user.click(screen.getByRole("button", { name: "Nghe bản ghi của tôi" })); fireEvent.error(document.querySelector("audio")!); expect(screen.getByRole("button", { name: "Nghe bản ghi của tôi" })).toBeEnabled(); const pause = vi.mocked(HTMLMediaElement.prototype.pause); pause.mockClear(); view.unmount(); expect(pause).toHaveBeenCalled();
});
it.each(["en", "es"] as const)("uses %s controls and honest sample failure state", async locale => {
  localStorage.setItem("tenglish-locale", locale); const user = userEvent.setup(), t = speakingCopy[locale]; render(<LocaleProvider><SpeakingLab /></LocaleProvider>); await user.click(await screen.findByRole("button", { name: `${t.open}: Make weekend plans` })); await user.click(screen.getByRole("button", { name: t.model })); act(() => utterance.onerror?.({} as SpeechSynthesisErrorEvent)); expect(screen.getByRole("alert")).toHaveTextContent(t.sampleFailed); expect(screen.getByRole("button", { name: t.start })).toBeEnabled();
});
