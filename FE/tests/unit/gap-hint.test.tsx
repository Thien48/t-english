import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { answerLetters, gapHintCopy, hintPattern } from "@/i18n/gap-hint";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { listeningLessons } from "@/features/listening/catalog";
import { gapFillExercises } from "@/features/listening/gap-fill";
import { mockListeningMedia } from "../fixtures/listening-media";

it("builds progressive hint patterns and counts letters only", () => {
  expect(answerLetters("Grapes")).toHaveLength(6); expect(answerLetters("well-known")).toHaveLength(9);
  expect(hintPattern("Grapes", 1)).toBe("G _ _ _ _ _"); expect(hintPattern("Grapes", 2)).toBe("G _ _ _ _ s");
  expect(hintPattern("well-known", 1)).toBe("w _ _ _ - _ _ _ _ _"); expect(hintPattern("a", 2)).toBe("a");
});
it("shows the letter count, reveals hints step by step and reports hint use", async () => {
  mockListeningMedia(); const user = userEvent.setup(); const lesson = listeningLessons[0], first = gapFillExercises[lesson.id][0], h = gapHintCopy.vi;
  render(<LocaleProvider><ListeningPractice /></LocaleProvider>);
  await user.click(screen.getByRole("button", { name: `Bắt đầu nghe: ${lesson.title}` })); await user.click(screen.getByRole("button", { name: /^Vào bài nghe$/ }));
  // The fill-in exercise sits beside the choice questions in the exercise pane (UI-010).
  await user.click(screen.getByRole("button", { name: `Điền từ còn thiếu · ${gapFillExercises[lesson.id].length}` }));
  const number = lesson.questions.length + 1, block = document.querySelector(`[data-gap-question="${number}"]`) as HTMLElement;
  expect(within(block).getByText(`(${h.letters(first.answer.length)})`)).toBeInTheDocument(); expect(within(block).queryByText("G _ _ _ _ _")).toBeNull();
  await user.click(within(block).getByRole("button", { name: h.hint })); expect(within(block).getByText("G _ _ _ _ _")).toBeInTheDocument();
  await user.click(within(block).getByRole("button", { name: h.moreHint })); expect(within(block).getByText("G _ _ _ _ s")).toBeInTheDocument();
  expect(within(block).getByRole("button", { name: h.moreHint })).toBeDisabled();
});
