import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { ReadingPractice } from "@/features/reading/components/reading-practice";
import { toeicReadingLessons } from "@/features/reading/toeic-lessons";
import { readingLessons } from "@/features/reading/catalog";
import { readingToeicCopy } from "@/i18n/reading-toeic";
import { authoredWord } from "@/features/reading/word-entries";

it("keeps TOEIC-style content in Part 7 shape: workplace texts, A–D options, 2–4 questions", () => {
  expect(toeicReadingLessons.length).toBeGreaterThanOrEqual(4);
  const ids = [...readingLessons, ...toeicReadingLessons].map(lesson => lesson.id); expect(new Set(ids).size).toBe(ids.length);
  for (const lesson of toeicReadingLessons) {
    expect(lesson.format).toBe("toeic"); expect(lesson.textType).toBeTruthy(); expect(lesson.heading?.length).toBeGreaterThan(0);
    expect(lesson.questions.length).toBeGreaterThanOrEqual(2); expect(lesson.questions.length).toBeLessThanOrEqual(4);
    const text = lesson.paragraphs.join(" ");
    for (const word of lesson.vocabulary) { expect(text).toContain(word.word); expect(authoredWord(word.word, lesson)?.ipa).toMatch(/^\/.+\/$/); }
    for (const question of lesson.questions) {
      expect(question.options).toHaveLength(4); expect(new Set(question.options).size).toBe(4);
      expect(question.options[question.correctIndex]).toBeTruthy();
      for (const value of Object.values(question.explanation)) expect(value.length).toBeGreaterThan(20);
    }
  }
  // Correct answers should not all sit in the same position.
  expect(new Set(toeicReadingLessons.flatMap(lesson => lesson.questions.map(q => q.correctIndex))).size).toBeGreaterThanOrEqual(3);
});
it("switches to the TOEIC set, shows the disclaimer and labels options A–D", async () => {
  const user = userEvent.setup(); const x = readingToeicCopy.vi; render(<LocaleProvider><ReadingPractice /></LocaleProvider>);
  expect(screen.getAllByRole("button", { name: /Bắt đầu đọc:/ })).toHaveLength(readingLessons.length);
  await user.click(screen.getByRole("radio", { name: x.toeic }));
  expect(screen.getByRole("heading", { name: x.toeicTitle })).toBeInTheDocument(); expect(screen.getByText(x.toeicNotice)).toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: /Bắt đầu đọc:/ })).toHaveLength(toeicReadingLessons.length);
  const lesson = toeicReadingLessons[0];
  await user.click(screen.getByRole("button", { name: `Bắt đầu đọc: ${lesson.title}` }));
  expect(screen.getByText(lesson.heading![0])).toBeInTheDocument();
  const first = screen.getByRole("group", { name: `1. ${lesson.questions[0].prompt}` });
  expect(within(first).getAllByRole("radio")).toHaveLength(4); expect(within(first).getByText(`(D) ${lesson.questions[0].options[3]}`)).toBeInTheDocument();
});

it("keeps IELTS-style passages to 4–6 questions with TFNG or four-option items and full support", async () => {
  const { ieltsReadingLessons } = await import("@/features/reading/ielts-lessons");
  expect(ieltsReadingLessons).toHaveLength(3);
  const ids = [...readingLessons, ...toeicReadingLessons, ...ieltsReadingLessons].map(lesson => lesson.id); expect(new Set(ids).size).toBe(ids.length);
  for (const lesson of ieltsReadingLessons) {
    expect(lesson.format).toBe("ielts"); expect(lesson.questions.length).toBeGreaterThanOrEqual(4); expect(lesson.questions.length).toBeLessThanOrEqual(6);
    const text = lesson.paragraphs.join(" ");
    for (const word of lesson.vocabulary) { expect(text).toContain(word.word); expect(authoredWord(word.word, lesson)?.ipa).toMatch(/^\/.+\/$/); }
    for (const value of Object.values(lesson.translation)) expect(value.length).toBeGreaterThan(80);
    for (const question of lesson.questions) {
      const tfng = question.options.join("|") === "True|False|Not Given";
      expect(tfng || question.options.length === 4).toBe(true); expect(question.options[question.correctIndex]).toBeTruthy();
    }
    expect(lesson.questions.some(q => q.options.length === 3)).toBe(true);
  }
});
it("shows the IELTS set with letters only on four-option questions", async () => {
  const { ieltsReadingLessons } = await import("@/features/reading/ielts-lessons");
  const user = userEvent.setup(); const x = readingToeicCopy.vi; render(<LocaleProvider><ReadingPractice /></LocaleProvider>);
  await user.click(screen.getByRole("radio", { name: x.ielts })); expect(screen.getByRole("heading", { name: x.ieltsTitle })).toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: /Bắt đầu đọc:/ })).toHaveLength(3);
  const lesson = ieltsReadingLessons[2]; await user.click(screen.getByRole("button", { name: `Bắt đầu đọc: ${lesson.title}` }));
  expect(within(screen.getByRole("group", { name: `1. ${lesson.questions[0].prompt}` })).getByText(`(B) ${lesson.questions[0].options[1]}`)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Câu 2" }));
  expect(within(screen.getByRole("group", { name: `2. ${lesson.questions[1].prompt}` })).getByText("Not Given")).toBeInTheDocument();
});
