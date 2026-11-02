import { expect, it } from "vitest";
import { createQuiz, normalizeMeaning, quizReducer, quizScore, quizWords, startQuiz } from "@/features/vocabulary/word-quiz";
import type { WordNote } from "@/features/vocabulary/word-notes-api";
const notes: WordNote[] = Array.from({ length: 12 }, (_, i) => ({ id: `${i}`, term: `word${i}`, ipa: "/test/", meaningEn: `meaning ${i}`, meaningVi: `nghĩa ${i}`, meaningEs: `significado ${i}`, example: "", sourceTitle: "", sourceUrl: "", licenseName: "", licenseUrl: "", translationSource: "", createdAt: "" }));
function seeded(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
it.each([5, 6, 12])("creates %i distinct questions with four unique choices and one answer", count => {
  const words = quizWords(notes, "vi");
  for (let seed = 0; seed < 40; seed++) {
    const questions = createQuiz(words, count, "choice", seeded(seed));
    expect(questions).toHaveLength(count); expect(new Set(questions.map(q => q.term)).size).toBe(count);
    for (const q of questions) { expect(q.options).toHaveLength(4); expect(new Set(q.options.map(normalizeMeaning)).size).toBe(4); expect(q.options.filter(o => normalizeMeaning(o) === normalizeMeaning(q.meaning))).toHaveLength(1); }
  }
  expect(notes[0].term).toBe("word0");
});
it("bounds count, rejects insufficient choices, and filters absent locale and duplicate terms", () => {
  const words = quizWords([...notes, notes[0], { ...notes[0], id: "dup", term: " WORD0 " }, { ...notes[0], term: "missing", meaningVi: "" }], "vi"); expect(words).toHaveLength(12);
  for (const count of [0, 4, 5.5, 13, NaN]) expect(createQuiz(words, count, "typed")).toEqual([]);
  const same = words.map(w => ({ ...w, meaning: "same" })); expect(createQuiz(same, 5, "choice")).toEqual([]); expect(createQuiz(same, 5, "typed")).toHaveLength(5);
  expect(quizWords([{ ...notes[0], meaningEs: "..." }], "es")).toEqual([]);
});
it("normalizes case, NFC, whitespace and surrounding punctuation without accepting synonyms", () => {
  expect(normalizeMeaning(' “ NGHĨA   MỚI! ” ')).toBe("nghĩa mới"); expect(normalizeMeaning("café")).not.toBe(normalizeMeaning("cafe")); expect(normalizeMeaning("fast")).not.toBe(normalizeMeaning("quick"));
});
it("scores once, guards duplicate next, reviews wrong answers and resets/reshuffles", () => {
  const words = quizWords(notes, "en"); const q = createQuiz(words, 5, "typed", seeded(1)); let state = startQuiz(q);
  expect(quizReducer(state, { type: "next" })).toBe(state);
  for (const answer of [" ", "a".repeat(2001)]) expect(quizReducer(state, { type: "check", answer })).toBe(state);
  for (let i = 0; i < 5; i++) {
    state = quizReducer(state, { type: "check", answer: i === 0 ? "wrong" : ` ${q[i].meaning.toUpperCase()}! ` });
    expect(quizReducer(state, { type: "check", answer: "wrong" })).toBe(state);
    state = quizReducer(state, { type: "next" }); expect(quizReducer(state, { type: "next" })).toBe(state);
  }
  expect(quizScore(state.answers)).toMatchObject({ correct: 4, total: 5, percent: 80 }); expect(quizScore(state.answers).wrong[0].answer).toBe("wrong");
  expect(startQuiz(q).answers).toEqual([]); expect(createQuiz(words, 5, "typed", seeded(2)).map(w => w.id)).not.toEqual(q.map(w => w.id)); expect(quizScore([]).percent).toBe(0);
  const choice = startQuiz(createQuiz(words, 5, "choice", seeded(2))); expect(quizReducer(choice, { type: "check", answer: "forged" })).toBe(choice);
});
