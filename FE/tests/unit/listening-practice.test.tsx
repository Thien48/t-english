import { selectOption } from "../select-option";
import { expectOnlyLessonCredit } from "./lesson-credit-calls";
import { act, render, renderHook, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LocaleProvider, useLocale } from "@/i18n/locale-provider";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { listeningLessons } from "@/features/listening/catalog";
import { mockListeningMedia } from "../fixtures/listening-media";
import { useListeningSpeech } from "@/features/listening/use-listening-speech";

let media: ReturnType<typeof mockListeningMedia>;
let utterance: SpeechSynthesisUtterance;
const speak = vi.fn((value: SpeechSynthesisUtterance) => { utterance = value; });
const cancel = vi.fn();
beforeEach(() => {
  media = mockListeningMedia(); localStorage.clear(); speak.mockClear(); cancel.mockClear();
  vi.stubGlobal("fetch", vi.fn());
  vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; voice = null; onstart = null; onend = null; onerror = null; constructor(public text: string) {} });
  vi.stubGlobal("speechSynthesis", { speak, cancel, getVoices: () => [] });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
function Languages() { const { setLocale } = useLocale(); return <><button onClick={() => setLocale("en")}>English UI</button><button onClick={() => setLocale("es")}>Spanish UI</button></>; }
function setup() { render(<LocaleProvider><Languages /><ListeningPractice /></LocaleProvider>); return userEvent.setup(); }

const goToStep = (user: ReturnType<typeof userEvent.setup>, n: number) => user.click(screen.getByRole("button", { name: new RegExp(`^Câu ${n}(,|$)`) }));

describe("recorded listening journeys", () => {
 it("filters levels, opens without autoplay, plays at chosen speed and stops on exit", async () => {
  const user = setup(); await user.click(screen.getByRole("radio", { name: "B1" }));
  await user.click(screen.getByRole("button", { name: `Bắt đầu nghe: ${listeningLessons[1].title}` }));
 await user.click(screen.getByRole("button", { name: /^(Vào bài nghe|Continue to listening|Continuar a la escucha)$/ }));
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(listeningLessons[1].title);
  expect(media.play).not.toHaveBeenCalled(); expect(speak).not.toHaveBeenCalled();
  await selectOption(user, screen.getByRole("combobox"), "0.75");
  await user.click(screen.getByRole("button", { name: "Phát bài nghe" }));
  expect(media.audio().src).toContain("wind-sun.wav"); expect(media.audio().playbackRate).toBe(.75);
  expect(screen.getByRole("status")).toHaveTextContent("Đang phát bài nghe");
  expect(document.querySelector("[data-audio-range]")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Về danh sách bài nghe" }));
  expect(media.pause).toHaveBeenCalled(); expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
  expect(screen.getAllByRole("button", { name: /Bắt đầu nghe:/ })).toHaveLength(listeningLessons.filter(item => item.level === "B1").length);
 });
 it("grades mixed choices, preserves drafts across locale, resets on retry, never writes records", async () => {
  const user = setup(), item = listeningLessons[0];
  await user.click(screen.getByRole("button", { name: `Bắt đầu nghe: ${item.title}` }));
 await user.click(screen.getByRole("button", { name: /^(Vào bài nghe|Continue to listening|Continuar a la escucha)$/ }));
  expect(screen.queryByRole("button", { name: "Kiểm tra đáp án" })).not.toBeInTheDocument();
  for (const [i,q] of item.questions.entries()) { await goToStep(user, i + 1); await user.click(within(screen.getByRole("group", { name: `${i+1}. ${q.prompt}` })).getByRole("radio", { name: q.options[i===1 ? (q.correctIndex+1)%3 : q.correctIndex] })); }
  await user.click(screen.getByRole("button", { name: "English UI" }));
  await user.click(screen.getByRole("button", { name: "Check answers" }));
  expect(screen.getByRole("heading", { name: "Practice result: 4/5" })).toHaveFocus();
  // Graded answers are locked: the review list replaces the stepped form.
  expect(screen.queryAllByRole("radio")).toHaveLength(0);
  await user.click(screen.getByRole("button", { name: "Spanish UI" }));
  expect(screen.getByRole("heading", { name: "Resultado de la práctica: 4/5" })).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Reintentar" }));
  expect(screen.getAllByRole("radio").every(r => !(r as HTMLInputElement).checked)).toBe(true);
  expectOnlyLessonCredit();
 });
 it("keeps the transcript and localized support usable after an audio failure", async () => {
  media.play.mockRejectedValueOnce(new Error("blocked")); const user = setup();
  await user.click(screen.getByRole("button", { name: `Bắt đầu nghe: ${listeningLessons[0].title}` }));
 await user.click(screen.getByRole("button", { name: /^(Vào bài nghe|Continue to listening|Continuar a la escucha)$/ }));
  await user.click(screen.getByRole("button", { name: "Phát bài nghe" }));
  expect((await screen.findAllByRole("alert"))[0]).toHaveTextContent("Không phát được");
  await user.click(screen.getByText("Xem transcript tiếng Anh")); expect(screen.getByText(listeningLessons[0].audio.transcript[0].text)).toBeVisible();
  await user.click(screen.getByText("Xem bản dịch tham khảo")); expect(screen.getByText(listeningLessons[0].support.vi)).toBeVisible();
 });
});

describe("speech lifecycle", () => {
  it("prevents repeated queueing, handles end/replay and ignores stale callbacks after stop or unmount", () => {
    const { result, unmount } = renderHook(useListeningSpeech);
    act(() => { result.current.play("First", 1); result.current.play("First", 1); });
    expect(speak).toHaveBeenCalledTimes(1);
    const old = utterance; const staleEnd = old.onend; const staleStart = old.onstart;
    act(() => old.onstart?.({} as SpeechSynthesisEvent));
    expect(result.current.state).toBe("playing");
    act(() => result.current.stop());
    expect(old.onend).toBeNull(); expect(result.current.state).toBe("idle");
    act(() => result.current.play("Second", 1));
    act(() => { staleEnd?.call(old, {} as SpeechSynthesisEvent); staleStart?.call(old, {} as SpeechSynthesisEvent); });
    expect(result.current.state).toBe("starting");
    act(() => utterance.onend?.({} as SpeechSynthesisEvent));
    expect(result.current.state).toBe("ended");
    act(() => result.current.play("Third", 1));
    const last = utterance; unmount(); expect(last.onstart).toBeNull();
    expect(cancel).toHaveBeenCalledTimes(3);
  });
  it("recovers from thrown provider errors and asynchronous errors", () => {
    const { result } = renderHook(useListeningSpeech);
    speak.mockImplementationOnce(() => { throw new Error("blocked"); });
    act(() => result.current.play("Sample", 1));
    expect(result.current.error).toBe("failed"); expect(result.current.state).toBe("idle");
    act(() => result.current.play("Sample", 1));
    expect(result.current.error).toBeNull();
    act(() => utterance.onerror?.({} as SpeechSynthesisErrorEvent));
    expect(result.current.error).toBe("failed");
  });
  it("bounds both startup and started playback waits", () => {
    vi.useFakeTimers();
    const { result } = renderHook(useListeningSpeech);
    act(() => result.current.play("Sample", 1));
    act(() => vi.advanceTimersByTime(12_000));
    expect(result.current.error).toBe("failed");
    act(() => result.current.play("Sample", 1));
    act(() => utterance.onstart?.({} as SpeechSynthesisEvent));
    act(() => vi.advanceTimersByTime(12_000));
    expect(result.current.state).toBe("playing");
    act(() => vi.advanceTimersByTime(108_000));
    expect(result.current.error).toBe("failed"); expect(result.current.state).toBe("idle");
  });
});
