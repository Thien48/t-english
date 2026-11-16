import type { ReactNode } from "react";
import { LocaleProvider } from "@/i18n/locale-provider";
import { act, render as testingRender, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { IpaQuiz } from "@/features/ipa/components/ipa-quiz";
import { allQuizQuestionTypes, buildQuizQuestions } from "@/features/ipa/quiz";
import { useQuizSpeech } from "@/features/ipa/use-quiz-speech";

vi.mock("@/features/ipa/quiz", async importOriginal => {
  const original = await importOriginal<typeof import("@/features/ipa/quiz")>();
  return { ...original, buildQuizQuestions: vi.fn(original.buildQuizQuestions) };
});
const original = await vi.importActual<typeof import("@/features/ipa/quiz")>("@/features/ipa/quiz");
function seeded(seed: number) { let state = seed; return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; }; }
const first = original.buildQuizQuestions("all", 10, allQuizQuestionTypes, seeded(42)).slice(0, 2);
const second = original.buildQuizQuestions("all", 10, allQuizQuestionTypes, seeded(43)).slice(0, 2);

beforeEach(() => {
  localStorage.clear();
  vi.mocked(buildQuizQuestions).mockReset().mockReturnValue(first);
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value() { this.open = true; } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value() { this.open = false; } });
  vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), speak: vi.fn() });
  vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; constructor(public text: string) {} });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

async function start() {
  const user = userEvent.setup();
  const view = render(<IpaQuiz scope="all" returnGroup="monophthongs" onExit={vi.fn()} />);
  await user.click(screen.getByRole("button", { name: "Bắt đầu" }));
  return { user, ...view };
}
describe("IPA quiz learning flow", () => {
  it("uses native selection, explanation/Guide and focus, retries only mistakes and creates a fresh reset session", async () => {
    vi.mocked(buildQuizQuestions).mockReturnValueOnce(first).mockReturnValueOnce(second);
    const { user } = await start();
    expect(screen.getByRole("heading", { name: first[0].prompt })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Kiểm tra đáp án" })).toBeDisabled();
    expect(screen.queryByText(first[0].options[0].transcription)).not.toBeInTheDocument();
    const wrong = first[0].options.find(option => option.word !== first[0].correctAnswer)!;
    await user.click(screen.getByRole("radio", { name: `Chọn ${wrong.word}` }));
    await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
    expect(screen.getByRole("status")).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent(first[0].explanation);
    for (const radio of screen.getAllByRole("radio")) expect(radio).toBeDisabled();
    const guide = screen.getAllByRole("button", { name: new RegExp(`Guide âm ${first[0].symbol.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} cho từ`) })[0];
    await user.click(guide);
    expect(screen.getByRole("dialog")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Đóng guide" }));
    expect(guide).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Câu sau" }));
    expect(screen.getByRole("heading", { name: first[1].prompt })).toHaveFocus();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
    await user.click(screen.getByRole("radio", { name: `Chọn ${first[1].correctAnswer}` }));
    await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
    await user.click(screen.getByRole("button", { name: "Xem kết quả" }));
    expect(screen.getByText("1/2 đúng")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Luyện lại 1 câu sai" }));
    expect(screen.getByRole("heading", { name: first[0].prompt })).toHaveFocus();
    expect(screen.getByText(/Ôn câu sai · Câu 1 \/ 1/)).toBeVisible();
    await user.click(screen.getByRole("radio", { name: `Chọn ${first[0].correctAnswer}` }));
    await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
    await user.click(screen.getByRole("button", { name: "Xem kết quả" }));
    expect(screen.getByText("1/1 đúng")).toBeVisible();
    expect(screen.queryByRole("button", { name: /Luyện lại.*câu sai/ })).not.toBeInTheDocument();
    expect(screen.getByText(/chưa lưu vào tiến độ/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Làm đề mới" }));
    expect(buildQuizQuestions).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("heading", { name: second[0].prompt })).toHaveFocus();
    for (const radio of screen.getAllByRole("radio")) expect(radio).not.toBeChecked();
  });

  it("shows playback state, prevents replay spam, ignores stale events and clears speech on leave", async () => {
    const { user, unmount } = await start();
    const questionAudio = screen.getByRole("button", { name: "Nghe câu hỏi" });
    await user.click(questionAudio);
    expect(questionAudio).toBeDisabled();
    expect(screen.queryByText(/Đang phát:/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Dừng phát" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: `Chọn ${first[0].correctAnswer}` }));
    await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
    const firstWord = first[0].options[0].word;
    const nextWord = first[0].options[1].word;
    await user.click(screen.getByRole("button", { name: `Nghe phát âm từ ${firstWord}` }));
    const old = vi.mocked(speechSynthesis.speak).mock.calls.at(-1)![0];
    expect(screen.getByRole("button", { name: `Nghe phát âm từ ${firstWord}` })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: `Nghe phát âm từ ${nextWord}` }));
    const current = vi.mocked(speechSynthesis.speak).mock.calls.at(-1)![0];
    act(() => old.onend?.call(old, new Event("end") as SpeechSynthesisEvent));
    expect(screen.getByRole("button", { name: `Nghe phát âm từ ${nextWord}` })).toBeDisabled();
    act(() => current.onend?.call(current, new Event("end") as SpeechSynthesisEvent));
    expect(screen.getByRole("button", { name: `Nghe phát âm từ ${nextWord}` })).toBeEnabled();
    await user.click(screen.getByRole("button", { name: `Nghe phát âm từ ${firstWord}` }));
    await user.click(screen.getByRole("button", { name: `Nghe phát âm từ ${nextWord}` }));
    const cancel = vi.mocked(speechSynthesis.cancel);
    const before = cancel.mock.calls.length;
    unmount();
    expect(cancel.mock.calls.length).toBe(before + 1);
  });

  it("allows answering when voice capability or synthesis fails", async () => {
    vi.stubGlobal("SpeechSynthesisUtterance", undefined);
    const { user } = await start();
    await user.click(screen.getByRole("button", { name: "Nghe câu hỏi" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Không phát được từ mẫu");
    await user.click(screen.getByRole("radio", { name: `Chọn ${first[0].correctAnswer}` }));
    expect(screen.getByRole("button", { name: "Kiểm tra đáp án" })).toBeEnabled();
  });

  it("supports skipping, Previous navigation and preserved draft selections", async () => {
    const { user } = await start();
    const draft = first[0].options[0].word;
    await user.click(screen.getByRole("radio", { name: `Chọn ${draft}` }));
    await user.click(screen.getByRole("button", { name: "Câu sau" }));
    expect(screen.getByRole("heading", { name: first[1].prompt })).toHaveFocus();
    expect(screen.getByText("Đã trả lời: 0/2")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Câu trước" }));
    expect(screen.getByRole("radio", { name: `Chọn ${draft}` })).toBeChecked();
  });

  it("bounds missing speech callbacks and surfaces voice errors", () => {
    vi.useFakeTimers();
    const { result, unmount } = renderHook(() => useQuizSpeech());
    act(() => result.current.speak("tea"));
    expect(result.current.playingWord).toBe("tea");
    act(() => vi.advanceTimersByTime(12_000));
    expect(result.current.playingWord).toBeUndefined();
    expect(result.current.audioError).toBe(true);
    act(() => result.current.speak("cat"));
    const utterance = vi.mocked(speechSynthesis.speak).mock.calls.at(-1)![0];
    act(() => utterance.onerror?.call(utterance, new Event("error") as SpeechSynthesisErrorEvent));
    expect(result.current.audioError).toBe(true);
    unmount();
  });

  it("offers an advanced level that plays either side of a minimal pair and names the near miss", async () => {
    const advanced = original.buildQuizQuestions({ kind: "sound", soundKey: "k", contrastSoundKey: "g" }, 10, ["sound-identification"], seeded(9), "advanced");
    vi.mocked(buildQuizQuestions).mockReturnValue(advanced);
    const user = userEvent.setup();
    render(<IpaQuiz scope={{ kind: "sound", soundKey: "k", contrastSoundKey: "g" }} returnGroup="plosives" onExit={vi.fn()} />);
    expect(screen.getByRole("radio", { name: /Cơ bản/ })).toBeChecked();
    await user.click(screen.getByRole("radio", { name: /Nâng cao/ }));
    await user.click(screen.getByRole("button", { name: "Bắt đầu" }));
    expect(vi.mocked(buildQuizQuestions).mock.calls.at(-1)?.[4]).toBe("advanced");
    const question = advanced[0];
    expect(screen.getByRole("heading", { name: `Bạn nghe thấy từ nào? Chú ý phân biệt ${question.symbol} và ${question.contrastSymbol}.` })).toHaveFocus();
    expect(screen.getByText(/Nâng cao/, { selector: "span" })).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: `Chọn ${question.correctAnswer}` }));
    await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
    expect(screen.getByRole("status")).toHaveTextContent(`Từ được phát là ${question.answerWord}`);
    if (question.confusable) expect(screen.getByRole("status")).toHaveTextContent(`Dễ nhầm với ${question.confusable.word}`);
  });
});

function render(ui: ReactNode) { return testingRender(<LocaleProvider>{ui}</LocaleProvider>); }
