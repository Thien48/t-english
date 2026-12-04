import { act, render, screen, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { SpeakingLab } from "@/features/speaking/speaking-lab";
import { speakingTasks } from "@/features/speaking/exam-speaking-tasks";
import { speakingCopy } from "@/i18n/speaking";
import { speakingExamCopy } from "@/i18n/speaking-exam";
import { resetFinishedLessons } from "@/components/use-finished-lessons";

const t = speakingCopy.vi, e = speakingExamCopy.vi;
const stopTrack = vi.fn(), getMedia = vi.fn(); let urls = 0; let created = 0;
class FakeRecorder {
  state: RecordingState = "inactive"; mimeType = "audio/webm";
  ondataavailable: ((event: BlobEvent) => void) | null = null; onstop: (() => void) | null = null; onerror: (() => void) | null = null;
  constructor() { created++; }
  start() { this.state = "recording"; }
  stop() { this.state = "inactive"; this.ondataavailable?.({ data: new Blob([new Uint8Array(10)]) } as BlobEvent); this.onstop?.(); }
}
beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true }); urls = 0; created = 0; stopTrack.mockClear();
  getMedia.mockReset().mockResolvedValue({ getTracks: () => [{ stop: stopTrack }] });
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: getMedia } }); vi.stubGlobal("MediaRecorder", FakeRecorder);
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => `blob:exam-${++urls}`) }); Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {}); vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; voice = null; onstart = null; onend = null; onerror = null; constructor(public text: string) {} });
  vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), getVoices: () => [], speak: vi.fn() });
});
afterEach(() => { vi.useRealTimers(); resetFinishedLessons(); });
const tick = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const find = (kind: string, id?: string) => speakingTasks.find(task => (id ? task.id === id : task.kind === kind))!;
async function open(title: string) {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime }); render(<LocaleProvider><SpeakingLab /></LocaleProvider>);
  await user.click(screen.getByRole("radio", { name: e.exam }));
  await user.click(screen.getByRole("button", { name: `${t.open}: ${title}` }));
  return user;
}

it("lists the exam collection and filters by level without starting any media", async () => {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime }); render(<LocaleProvider><SpeakingLab /></LocaleProvider>);
  await user.click(screen.getByRole("radio", { name: e.exam }));
  expect(screen.getByRole("heading", { name: e.examTitle })).toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: new RegExp(`^${t.open}: `) }).filter(button => !button.closest("[hidden]"))).toHaveLength(speakingTasks.length);
  await user.click(screen.getByRole("radio", { name: "B2" }));
  expect(screen.getAllByRole("button", { name: new RegExp(`^${t.open}: `) }).filter(button => !button.closest("[hidden]"))).toHaveLength(speakingTasks.filter(task => task.level === "B2").length);
  expect(getMedia).not.toHaveBeenCalled();
});

it("read aloud: preparation counts down, then recording starts by itself and stops at the official limit", async () => {
  const task = find("read-aloud"); const user = await open(task.title);
  expect(screen.getByText(new RegExp(`${e.prep}: ${e.seconds(45)} · ${e.speak}: ${e.seconds(45)} · ${e.officialTiming}`))).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: e.startPrep }));
  expect(getMedia).not.toHaveBeenCalled(); // explicit start only; the microphone opens when preparation ends
  expect(screen.getByRole("timer")).toHaveTextContent(`${e.prep}: 0:45`);
  await tick(10_000); expect(screen.getByRole("timer")).toHaveTextContent(`${e.prep}: 0:35`);
  await tick(35_000); expect(getMedia).toHaveBeenCalledTimes(1);
  expect(await screen.findByRole("button", { name: t.stop })).toBeInTheDocument();
  expect(screen.getByRole("timer")).toHaveTextContent(`${e.speak}: 0:45`);
  await tick(45_000);
  expect(await screen.findByRole("button", { name: t.play })).toBeInTheDocument(); // auto-stopped at 45 s
  expect(stopTrack).toHaveBeenCalledTimes(1);
  expect(screen.getByText(new RegExp(e.timeUp))).toBeInTheDocument();
});

it("skipping preparation starts recording immediately, once", async () => {
  const task = find("describe-picture"); const user = await open(task.title);
  await user.click(screen.getByRole("button", { name: e.startPrep }));
  await user.click(screen.getByRole("button", { name: e.startRecording }));
  expect(getMedia).toHaveBeenCalledTimes(1);
  await tick(60_000); expect(getMedia).toHaveBeenCalledTimes(1); // the cancelled preparation countdown does not start a second take
  expect(created).toBe(1);
});

it("practice mode removes preparation and the response limit", async () => {
  const task = find("opinion"); const user = await open(task.title);
  await user.click(screen.getByRole("checkbox", { name: e.practiceMode }));
  expect(screen.getByText(e.practiceHint)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: e.startRecording }));
  expect(getMedia).toHaveBeenCalledTimes(1);
  await tick(90_000); expect(screen.getByRole("button", { name: t.stop })).toBeInTheDocument(); // still recording after the official 60 s
  await user.click(screen.getByRole("button", { name: t.stop }));
  expect(await screen.findByRole("button", { name: t.play })).toBeInTheDocument();
});

it("denied microphone shows an alert, leaves nothing running and allows a retry", async () => {
  getMedia.mockRejectedValueOnce(new Error("denied"));
  const task = find("respond-questions"); const user = await open(task.title);
  await user.click(screen.getByRole("button", { name: e.startPrep }));
  await tick(3_000);
  expect(await screen.findByRole("alert")).toHaveTextContent(t.denied);
  expect(screen.queryByRole("timer")).toBeNull(); expect(created).toBe(0);
  await user.click(screen.getByRole("button", { name: e.startPrep })); await tick(3_000);
  expect(await screen.findByRole("button", { name: t.stop })).toBeInTheDocument();
});

it("leaving a question or the task discards the recording and releases the microphone", async () => {
  const task = find("respond-questions"); const user = await open(task.title);
  await user.click(screen.getByRole("button", { name: e.startRecording === "" ? "" : e.startPrep })); await tick(3_000);
  await user.click(await screen.findByRole("button", { name: t.stop }));
  expect(await screen.findByRole("button", { name: t.play })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: e.next }));
  expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:exam-1");
  expect(screen.queryByRole("button", { name: t.play })).toBeNull();
  // Start again, then leave while recording: the stream is released.
  await user.click(screen.getByRole("button", { name: e.startPrep })); await tick(3_000);
  expect(await screen.findByRole("button", { name: t.stop })).toBeInTheDocument();
  stopTrack.mockClear(); await user.click(screen.getByRole("button", { name: t.back }));
  expect(stopTrack).toHaveBeenCalled();
});

it("information tasks show a reading countdown first, then the three questions", async () => {
  const task = find("respond-info"); const user = await open(task.title);
  expect(screen.getByRole("heading", { name: e.information })).toBeInTheDocument();
  expect(screen.queryByText(task.questions[0])).toBeNull();
  await user.click(screen.getByRole("button", { name: e.startReading }));
  expect(screen.getByRole("timer")).toHaveTextContent(`${e.read}: 0:45`);
  await tick(45_000);
  expect(screen.getByText(task.questions[0])).toBeInTheDocument();
  expect(screen.getByText(new RegExp(`${e.prep}: ${e.seconds(3)} · ${e.speak}: ${e.seconds(15)} · ${e.officialTiming}`))).toBeInTheDocument();
});

it("IELTS Part 2 uses the official one-minute preparation and two-minute talk, and Part 1 is only a practice guide", async () => {
  const part2 = find("ielts-part2"); await open(part2.title);
  expect(screen.getByText(new RegExp(`${e.prep}: ${e.seconds(60)} · ${e.speak}: ${e.seconds(120)} · ${e.officialTiming}`))).toBeInTheDocument();
  expect(screen.getByText(part2.cue!.topic)).toBeInTheDocument();
});
it("IELTS Part 1 shows the guide label instead of an official limit", async () => {
  const part1 = find("ielts-part1"); await open(part1.title);
  expect(screen.getByText(new RegExp(e.guideTiming))).toBeInTheDocument();
});

it("self-check is labelled a self-assessment, shows no score and lists what to practise", async () => {
  const task = find("ielts-part1"); const user = await open(task.title);
  expect(screen.getByText(e.selfNote)).toBeInTheDocument();
  for (const label of [e.criteria.fluency.label, e.criteria.lexis.label, e.criteria.grammar.label, e.criteria.pronunciation.label]) expect(screen.getByRole("group", { name: label })).toBeInTheDocument();
  for (const label of [e.criteria.fluency.label, e.criteria.lexis.label, e.criteria.grammar.label, e.criteria.pronunciation.label]) await user.click(within(screen.getByRole("group", { name: label })).getByRole("radio", { name: e.ratings[label === e.criteria.fluency.label ? 1 : 2] }));
  expect(screen.getByText(`${e.practiseNext}: ${e.criteria.fluency.label}`)).toBeInTheDocument();
  expect(within(screen.getByRole("region", { name: e.selfCheck })).queryByText(/\d+\s*\/\s*\d+/)).toBeNull(); // no score in the self-check
});

it("a model answer can be shown with useful phrases and plays through the browser voice only on request", async () => {
  const task = find("opinion"); const user = await open(task.title);
  expect(speechSynthesis.speak).not.toHaveBeenCalled();
  await user.click(screen.getByText(e.showModel));
  expect(screen.getByText(task.modelAnswers[0])).toBeInTheDocument();
  for (const phrase of task.phrases) expect(screen.getByText(phrase)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: e.playModel })); expect(speechSynthesis.speak).toHaveBeenCalledTimes(1);
});
