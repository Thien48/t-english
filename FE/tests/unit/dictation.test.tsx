import { selectOption } from "../select-option";
import { fireEvent, render, screen, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { listeningLessons } from "@/features/listening/catalog";
import { DictationDialog } from "@/features/listening/components/dictation-dialog";
import { listeningLessonFixture } from "./listening-lesson-fixture";
import { dictationSentences, matchesDictation, normalizeDictation } from "@/features/listening/dictation";
import { mockListeningMedia } from "../fixtures/listening-media";
import { dictationCopy } from "@/i18n/dictation";
let media: ReturnType<typeof mockListeningMedia>;
beforeEach(() => {
 media = mockListeningMedia();
 Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value() { this.open = true; } });
 Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value() { this.open = false; } });
});
it("uses three exact original excerpts per lesson and compares content rather than punctuation/case", () => {
  for (const lesson of listeningLessons) {
    const lines = dictationSentences[lesson.id]; expect(lines).toHaveLength(3);
    expect(new Set(lines).size).toBe(3);
    for (const line of lines) { expect(lesson.script).toContain(line); expect(matchesDictation(line.toUpperCase().replace(/['.,]/g, "") + "  ", line)).toBe(true); }
  }
  expect(normalizeDictation("  Let’s  meet!\n")).toBe("lets meet");
  expect(matchesDictation("", "a")).toBe(false); expect(matchesDictation("!!!", "a")).toBe(false);
  expect(matchesDictation("we meet", "meet we")).toBe(false); expect(matchesDictation("do not", "don't")).toBe(false);
  expect(matchesDictation("meet at park", "meet at the park")).toBe(false); expect(matchesDictation("a".repeat(501), "a".repeat(501))).toBe(false);
});
it("checks, retries wrong words, preserves support honesty, completes and restarts without persistence", async () => {
  const user = userEvent.setup(); const lesson = listeningLessonFixture("fox-grapes"); render(<LocaleProvider><DictationDialog lesson={lesson} onClose={() => {}} /></LocaleProvider>);
  expect(screen.getByRole("button", { name: "Đóng chép chính tả" })).toHaveFocus(); expect(screen.getByRole("button", { name: "Kiểm tra câu" })).toBeDisabled();
  await user.type(screen.getByRole("textbox"), "wrong words"); await user.click(screen.getByRole("button", { name: "Kiểm tra câu" }));
  expect(screen.getByRole("status")).toHaveTextContent("Có từ còn thiếu"); expect(screen.queryByRole("button", { name: "Câu tiếp theo" })).not.toBeInTheDocument();
  await user.clear(screen.getByRole("textbox")); await user.type(screen.getByRole("textbox"), dictationSentences[lesson.id][0].toUpperCase().replace(/['.]/g, ""));
  await user.click(screen.getByRole("button", { name: "Kiểm tra câu" }));
  const next = screen.getByRole("button", { name: "Câu tiếp theo" }); expect(next).toHaveFocus(); await user.dblClick(next);
  expect(screen.getByText("Câu 2/3")).toBeVisible(); expect(screen.getByRole("textbox")).toHaveValue("");
  await user.click(screen.getByRole("button", { name: "Xem đáp án" })); expect(screen.getByText(/Đã xem đáp án ·/)).toBeVisible(); expect(screen.getByRole("textbox")).toHaveAttribute("readonly");
  await user.click(screen.getByRole("button", { name: "Câu tiếp theo" }));
  await user.click(screen.getByRole("button", { name: "Xem đáp án" })); await user.click(screen.getByRole("button", { name: "Kết thúc lượt" }));
  expect(screen.getByRole("heading", { name: "Đã xong lượt chép chính tả" })).toHaveFocus();
  expect(screen.getByText(/Khớp câu mà không xem đáp án/)).toHaveTextContent("1/3"); expect(screen.getByText(/Luyện có xem đáp án/)).toHaveTextContent("2/3");
  await user.click(screen.getByRole("button", { name: "Bắt đầu lượt mới" })); expect(screen.getByText("Câu 1/3")).toBeVisible(); expect(screen.getByRole("textbox")).toHaveValue("");
  expect(fetch).not.toHaveBeenCalled(); expect(localStorage.length).toBe(0);
});
it("plays only explicitly at selected speed, rejects duplicate playback and cancels on next/unmount", async () => {
  const user = userEvent.setup(); const view = render(<LocaleProvider><DictationDialog lesson={listeningLessonFixture(listeningLessons[1].id)} onClose={() => {}} /></LocaleProvider>);
  expect(media.play).not.toHaveBeenCalled(); await selectOption(user, screen.getByRole("combobox"), "1");
  await user.click(screen.getByRole("button", { name: "Phát bài nghe" })); expect(media.audio().currentTime).toBe(0); expect(media.audio().playbackRate).toBe(1);
  expect(screen.getByRole("combobox")).toBeDisabled();
  await user.click(screen.getByRole("button", { name: "Xem đáp án" })); expect(media.pause).toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Câu tiếp theo" })); await user.click(screen.getByRole("button", { name: "Phát bài nghe" })); const calls = media.pause.mock.calls.length; view.unmount(); expect(media.pause.mock.calls.length).toBeGreaterThan(calls);
});
it.each(["en", "es"] as const)("has localized %s controls and allows support when speech fails", async locale => {
  localStorage.setItem("tenglish-locale", locale); const t = dictationCopy[locale]; const user = userEvent.setup();
  render(<LocaleProvider><DictationDialog lesson={listeningLessonFixture("fox-grapes")} onClose={() => {}} /></LocaleProvider>);
  expect(await screen.findByRole("heading", { name: t.title })).toBeVisible();
  await user.click(screen.getByRole("button", { name: locale === "en" ? "Play passage" : "Reproducir texto" })); fireEvent.error(media.audio());
  expect(screen.getByRole("alert")).toBeVisible(); await user.click(screen.getByRole("button", { name: t.reveal })); expect(screen.getByText(dictationSentences["fox-grapes"][0])).toHaveAttribute("lang", "en");
});
it("does not accept punctuation-only input, bounds answer size and supports missing speech", async () => {
  const user = userEvent.setup(); media.play.mockRejectedValueOnce(new Error("unsupported"));
  render(<LocaleProvider><DictationDialog lesson={listeningLessonFixture("fox-grapes")} onClose={() => {}} /></LocaleProvider>);
  await user.click(screen.getByRole("button", { name: "Phát bài nghe" })); expect(await screen.findByRole("alert")).toBeVisible();
  await user.type(screen.getByRole("textbox"), "!? "); expect(screen.getByRole("button", { name: "Kiểm tra câu" })).toBeDisabled();
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "a".repeat(600) } }); expect(String((screen.getByRole("textbox") as HTMLTextAreaElement).value)).toHaveLength(500);
});
it("integrates with both cards and clears draft on close/reopen", async () => {
  const user = userEvent.setup(); render(<LocaleProvider><ListeningPractice /></LocaleProvider>);
  expect(screen.getAllByRole("button", { name: /Chép chính tả:/ })).toHaveLength(listeningLessons.length);
  await user.click(screen.getByRole("button", { name: "Chép chính tả: The Fox and the Grapes" }));
 await user.click(screen.getByRole("button", { name: /^(Vào bài nghe|Continue to listening|Continuar a la escucha)$/ }));
  await user.type(screen.getByRole("textbox"), "private draft"); await user.click(screen.getByRole("button", { name: "Đóng chép chính tả" })); expect(screen.getByRole("button", { name: "Chép chính tả: The Fox and the Grapes" })).toHaveFocus();
  await user.click(screen.getByRole("button", { name: "Chép chính tả: The Fox and the Grapes" }));
 await user.click(screen.getByRole("button", { name: /^(Vào bài nghe|Continue to listening|Continuar a la escucha)$/ })); expect(within(screen.getByRole("dialog")).getByRole("textbox")).toHaveValue("");
});
