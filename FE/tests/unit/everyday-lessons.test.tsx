import { render, screen, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { listeningToeicCopy } from "@/i18n/listening-toeic";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { everydayListeningSets } from "@/features/listening/everyday-sets";
import { starterListeningSets } from "@/features/listening/exam-starter-sets";
import { toeicListeningSets } from "@/features/listening/toeic-listening";
import { everydayReadingLessons, everydayReadings } from "@/features/reading/everyday-lessons";
import { authoredWord } from "@/features/reading/word-entries";

// CONTENT-017: ten reading lessons and ten everyday listening sets.
const levels = { A1: 2, A2: 3, B1: 3, B2: 2 };
const count = (items: readonly { level: string }[]) => Object.fromEntries(Object.keys(levels).map(level => [level, items.filter(item => item.level === level).length]));
const positions = (questions: { correctIndex: number }[], options: number) => Array.from({ length: options }, (_, index) => questions.filter(question => question.correctIndex === index).length);
const x = listeningToeicCopy.vi;

describe("everyday reading", () => {
  it("has ten lessons whose every answer quotes the passage", () => {
    expect(everydayReadings).toHaveLength(10); expect(count(everydayReadings)).toEqual(levels);
    for (const [index, source] of everydayReadings.entries()) {
      const lesson = everydayReadingLessons[index]; const passage = lesson.paragraphs.join("\n");
      expect(source.questions.length, source.id).toBe(source.level.startsWith("A") ? 3 : 4);
      for (const [q, question] of source.questions.entries()) {
        expect(question.options, question.id).toHaveLength(3); expect(passage, `${source.id}/${question.id}`).toContain(question.evidence);
        for (const text of Object.values(lesson.questions[q].explanation)) expect(text).toContain(question.evidence);
      }
    }
  });
  it("teaches each word as a whole word of the passage, with IPA", () => {
    for (const lesson of everydayReadingLessons) for (const { word } of lesson.vocabulary) {
      const entry = authoredWord(word, lesson)!;
      expect(entry.ipa, word).toMatch(/^\/.+\/$/); expect(entry.example, `${lesson.id}/${word}`).toMatch(new RegExp(`\\b${word}\\b`, "i"));
    }
  });
  it("spreads the correct answers over the options", () => {
    for (const total of positions(everydayReadings.flatMap(lesson => lesson.questions), 3)) expect(total).toBeGreaterThanOrEqual(9);
  });
});

describe("everyday listening", () => {
  beforeEach(() => { vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), getVoices: () => [], speak: vi.fn() }); });

  it("has ten labelled browser-voice sets whose every answer quotes the script", () => {
    expect(everydayListeningSets).toHaveLength(10); expect(count(everydayListeningSets)).toEqual(levels);
    for (const set of everydayListeningSets) {
      expect(set.audioSource).toBe("browser-voice"); expect(set.style).toBe("everyday");
      const script = set.lines.map(line => line.text).join("\n");
      // Some browsers cut long utterances, so one line stays short.
      for (const line of set.lines) expect(line.text.length, line.text).toBeLessThanOrEqual(230);
      expect(set.questions, set.id).toHaveLength(set.level.startsWith("A") ? 3 : 4);
      for (const question of set.questions) {
        expect(new Set(question.options).size, question.id).toBe(4); expect(script, `${set.id}/${question.id}`).toContain(question.evidence);
        for (const text of Object.values(question.explanation)) expect(text).toContain(question.evidence);
      }
    }
    for (const total of positions(everydayListeningSets.flatMap(set => set.questions), 4)) expect(total).toBeGreaterThanOrEqual(7);
  });
  it("stays out of the exam collections, which also feed the mock tests", () => {
    const exam = new Set([...toeicListeningSets, ...starterListeningSets].map(set => set.id));
    for (const set of everydayListeningSets) expect(exam.has(set.id), set.id).toBe(false);
  });
  it("lists the sets in their own collection and opens one without a TOEIC label", async () => {
    const user = userEvent.setup(); render(<LocaleProvider><ListeningPractice /></LocaleProvider>);
    await user.click(screen.getByRole("radio", { name: x.everyday }));
    expect(screen.getByRole("heading", { name: x.everydayTitle })).toBeInTheDocument(); expect(screen.getByText(x.voice)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^Bắt đầu nghe:/ })).toHaveLength(10);
    await user.click(screen.getByRole("radio", { name: "A2" }));
    expect(screen.getAllByRole("button", { name: /^Bắt đầu nghe:/ })).toHaveLength(levels.A2);
    const set = everydayListeningSets.find(item => item.level === "A2")!;
    await user.click(screen.getByRole("button", { name: `Bắt đầu nghe: ${set.title}` }));
    expect(screen.getByText(`${x.everyday} · A2 · ${x.conversation}`)).toBeInTheDocument(); expect(screen.queryByText(/TOEIC/)).not.toBeInTheDocument();
    for (const [index, question] of set.questions.entries()) {
      await user.click(screen.getByRole("button", { name: new RegExp(`^Câu ${index + 1}(,|$)`) }));
      await user.click(within(screen.getByRole("group", { name: `${index + 1}. ${question.prompt}` })).getAllByRole("radio")[question.correctIndex]);
    }
    await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
    expect(screen.getByRole("heading", { name: /3\/3/ })).toHaveFocus(); expect(screen.getByText(x.transcriptAfter)).toBeInTheDocument();
  });
});
