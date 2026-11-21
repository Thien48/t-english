import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { GuestProvider } from "@/features/guest/guest-context";
import { ProsodyDrills } from "@/features/ipa/components/prosody-drills";
import { prosodyDrills } from "@/features/ipa/prosody";
import { prosodyCopy } from "@/i18n/prosody";
import { speakingCopy } from "@/i18n/speaking";

const t = prosodyCopy.vi, s = speakingCopy.vi, drill = prosodyDrills[0];
const stopTrack = vi.fn(), getMedia = vi.fn(), spoken: string[] = [];
class FakeRecorder {
  state: RecordingState = "inactive"; mimeType = "audio/webm";
  ondataavailable: ((event: BlobEvent) => void) | null = null; onstop: (() => void) | null = null; onerror: (() => void) | null = null;
  start() { this.state = "recording"; }
  stop() { this.state = "inactive"; this.ondataavailable?.({ data: new Blob([new Uint8Array(10)]) } as BlobEvent); this.onstop?.(); }
}
class Utterance { lang = ""; rate = 1; onend: (() => void) | null = null; onerror: (() => void) | null = null; constructor(public text: string) {} }
beforeEach(() => {
  localStorage.clear(); localStorage.setItem("tenglish-locale", "vi"); spoken.length = 0; stopTrack.mockClear();
  getMedia.mockReset().mockResolvedValue({ getTracks: () => [{ stop: stopTrack }] });
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: getMedia } });
  vi.stubGlobal("MediaRecorder", FakeRecorder);
  vi.stubGlobal("SpeechSynthesisUtterance", Utterance);
  vi.stubGlobal("speechSynthesis", { speak: (utterance: Utterance) => spoken.push(utterance.text), cancel: vi.fn() });
  vi.stubGlobal("fetch", vi.fn());
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => "blob:prosody-1") });
  Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() });
  Object.defineProperty(HTMLMediaElement.prototype, "play", { configurable: true, value: vi.fn(() => Promise.resolve()) });
  Object.defineProperty(HTMLMediaElement.prototype, "pause", { configurable: true, value: vi.fn() });
});
afterEach(() => vi.unstubAllGlobals());

function setup(guest = false) {
  const user = userEvent.setup(); const onExit = vi.fn();
  const tree = <LocaleProvider><ProsodyDrills onExit={onExit} /></LocaleProvider>;
  const view = render(guest ? <GuestProvider>{tree}</GuestProvider> : tree);
  return { user, view, onExit };
}
const open = (user: ReturnType<typeof userEvent.setup>) => user.click(screen.getByRole("button", { name: `${t.start}: ${drill.title.vi}` }));

it("lists the drills by section with localized titles, rules and the voice disclosure", () => {
  setup();
  expect(screen.getByRole("heading", { level: 1, name: t.title })).toHaveFocus();
  for (const section of ["word", "sentence", "linking"] as const) expect(screen.getByRole("heading", { level: 2, name: t.sections[section] })).toBeVisible();
  expect(screen.getAllByRole("button", { name: new RegExp(`^${t.start}:`) })).toHaveLength(prosodyDrills.length);
  expect(screen.getByText(t.voice)).toBeVisible();
});

it("plays the item, checks a choice with text feedback and finishes with a session-only score", async () => {
  const { user } = setup();
  await open(user);
  for (let index = 0; index < drill.items.length; index++) {
    const item = drill.items[index];
    expect(screen.getByRole("heading", { level: 2, name: t.question.syllable(item.target!) })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: t.listen }));
    expect(spoken.at(-1)).toBe(item.speak);
    expect(screen.getByRole("button", { name: t.check })).toBeDisabled();
    const choice = index === 0 ? (item.answer + 1) % item.options.length : item.answer; // one wrong answer
    await user.click(screen.getAllByRole("radio")[choice]);
    await user.click(screen.getByRole("button", { name: t.check }));
    const feedback = document.activeElement as HTMLElement;
    expect(feedback).toHaveAttribute("role", "status");
    expect(feedback).toHaveTextContent(index === 0 ? t.incorrect : t.correct);
    expect(feedback).toHaveTextContent(item.reveal);
    for (const radio of screen.getAllByRole("radio")) expect(radio).toBeDisabled();
    await user.click(screen.getByRole("button", { name: index === drill.items.length - 1 ? t.finish : t.next }));
  }
  expect(screen.getByRole("heading", { level: 2, name: t.result(drill.items.length - 1, drill.items.length) })).toHaveFocus();
  expect(screen.getByText(t.session)).toBeVisible();
  expect(fetch).not.toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: t.retry }));
  expect(screen.getByText(t.progress(1, drill.items.length))).toBeVisible();
  expect(screen.getAllByRole("radio").some(radio => (radio as HTMLInputElement).checked)).toBe(false);
});

it("records locally, replays the attempt and releases the microphone; guests work the same way", async () => {
  for (const guest of [false, true]) {
    const { user, view } = setup(guest);
    await open(user);
    const practice = screen.getByRole("group", { name: t.practice });
    await user.click(within(practice).getByRole("button", { name: s.start }));
    await user.click(await within(practice).findByRole("button", { name: s.stop }));
    expect(stopTrack).toHaveBeenCalled();
    await user.click(within(practice).getByRole("button", { name: t.mine }));
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
    view.unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:prosody-1");
    expect(fetch).not.toHaveBeenCalled();
    stopTrack.mockClear();
  }
});

it("shows localized alerts for a denied microphone and a missing recorder", async () => {
  getMedia.mockRejectedValueOnce(Object.assign(new Error("denied"), { name: "NotAllowedError" }));
  const { user } = setup();
  await open(user);
  await user.click(screen.getByRole("button", { name: s.start }));
  expect(await screen.findByRole("alert")).toHaveTextContent(s.denied);
  vi.stubGlobal("MediaRecorder", undefined);
  await user.click(screen.getByRole("button", { name: s.start }));
  expect(await screen.findByRole("alert")).toHaveTextContent(s.unsupported);
});

it("explains when the browser has no voice and keeps the item usable", async () => {
  vi.stubGlobal("SpeechSynthesisUtterance", undefined);
  Reflect.deleteProperty(window, "SpeechSynthesisUtterance");
  const { user } = setup();
  await open(user);
  await user.click(screen.getByRole("button", { name: t.listen }));
  expect(screen.getByRole("alert")).toHaveTextContent(t.audioError);
  await user.click(screen.getAllByRole("radio")[0]);
  expect(screen.getByRole("button", { name: t.check })).toBeEnabled();
});

it("returns focus to the drill card and offers a way back to the IPA page", async () => {
  const { user, onExit } = setup();
  await open(user);
  await user.click(screen.getByRole("button", { name: t.title }));
  expect(screen.getByRole("button", { name: `${t.start}: ${drill.title.vi}` })).toHaveFocus();
  await user.click(screen.getByRole("button", { name: t.back }));
  expect(onExit).toHaveBeenCalled();
});
