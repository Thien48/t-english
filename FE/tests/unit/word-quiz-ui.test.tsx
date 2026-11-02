import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { WordQuiz } from "@/features/vocabulary/components/word-quiz";
import { wordQuizCopy } from "@/i18n/word-quiz";
import type { WordNote } from "@/features/vocabulary/word-notes-api";
const notes: WordNote[] = Array.from({ length: 6 }, (_, i) => ({ id: `${i}`, term: `word${i}`, ipa: "/test/", meaningEn: `meaning ${i}`, meaningVi: `nghĩa ${i}`, meaningEs: `significado ${i}`, example: "", sourceTitle: "", sourceUrl: "", licenseName: "", licenseUrl: "", translationSource: "", createdAt: "" }));
beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value() { this.open = true; } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value() { this.open = false; } });
  vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), speak: vi.fn() });
  vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
});
it.each(["vi", "en", "es"] as const)("runs typed quiz, review and restart in %s without persistence", async locale => {
  localStorage.setItem("tenglish-locale", locale); const t = wordQuizCopy[locale]; const user = userEvent.setup();
  render(<LocaleProvider><WordQuiz notes={notes} onClose={() => {}} /></LocaleProvider>);
  await user.click(await screen.findByRole("radio", { name: t.typed })); await user.click(screen.getByRole("button", { name: t.start }));
  for (let i = 0; i < 5; i++) {
    const term = screen.getByRole("heading", { level: 3 }).textContent!; expect(screen.getByRole("heading", { level: 3 })).toHaveFocus();
    const meaning = `${locale === "vi" ? "nghĩa" : locale === "es" ? "significado" : "meaning"} ${term.slice(4)}`;
    await user.type(screen.getByRole("textbox", { name: t.answer }), i === 0 ? "incorrect" : ` ${meaning.toUpperCase()}! `);
    await user.click(screen.getByRole("button", { name: t.check })); expect(screen.getByRole("status")).toHaveFocus(); expect(screen.getByRole("status")).toHaveTextContent(meaning);
    await user.click(screen.getByRole("button", { name: i === 4 ? t.finish : t.next }));
  }
  expect(screen.getByText(/4\/5 · 80%/)).toBeVisible(); expect(screen.getAllByRole("listitem")).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: t.restart })); expect(screen.getByText(`${t.question} 1/5`)).toBeVisible();
  expect(screen.getByRole("textbox")).toHaveValue(""); expect(fetch).not.toHaveBeenCalled(); expect(localStorage.length).toBe(1);
});
it("validates count, supports choice feedback and speech cleanup", async () => {
  const user = userEvent.setup(); const t = wordQuizCopy.vi; const view = render(<LocaleProvider><WordQuiz notes={notes} onClose={() => {}} /></LocaleProvider>);
  const count = screen.getByRole("spinbutton"); await user.clear(count); await user.type(count, "7"); expect(screen.getByRole("button", { name: t.start })).toBeDisabled();
  await user.clear(count); await user.type(count, "6"); await user.click(screen.getByRole("button", { name: t.start }));
  await user.click(screen.getByRole("button", { name: "Nghe phát âm" })); expect(speechSynthesis.speak).toHaveBeenCalledTimes(1);
  const term = screen.getByRole("heading", { level: 3 }).textContent!;
  await user.click(screen.getByRole("radio", { name: new RegExp(`nghĩa ${term.slice(4)}`) })); await user.click(screen.getByRole("button", { name: t.check }));
  expect(within(screen.getByRole("status")).getByText(t.correct)).toBeVisible(); expect(speechSynthesis.cancel).toHaveBeenCalled();
  view.unmount(); render(<LocaleProvider><WordQuiz notes={notes.map(n => ({ ...n, meaningVi: "" }))} onClose={() => {}} /></LocaleProvider>);
  expect(screen.getByText(t.minimum)).toBeVisible(); expect(screen.getByRole("button", { name: t.start })).toBeDisabled();
});
it("offers typed mode when distractor meanings are insufficient", async () => {
  const user = userEvent.setup(); render(<LocaleProvider><WordQuiz notes={notes.map(n => ({ ...n, meaningVi: "same" }))} onClose={() => {}} /></LocaleProvider>);
  expect(screen.getByRole("radio", { name: wordQuizCopy.vi.choice })).toBeDisabled(); await user.click(screen.getByRole("radio", { name: wordQuizCopy.vi.typed })); expect(screen.getByRole("button", { name: wordQuizCopy.vi.start })).toBeEnabled();
});
