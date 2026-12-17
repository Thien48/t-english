import type { Locale } from "@/i18n/messages";
import { sharesSense } from "@/lib/meaning-senses";
import type { WordNote } from "./word-notes-api";

export type QuizMode = "choice" | "typed";
export type QuizWord = { id: string; term: string; ipa: string; meaning: string };
/** `optionTerms`: the word each wrong meaning belongs to, aligned with `options` ($option-feedback); `null` at the key. */
export type QuizQuestion = QuizWord & { options: string[]; optionTerms?: (string | null)[] };
export function normalizeMeaning(value: string) {
  return value.normalize("NFC").toLocaleLowerCase().trim().replace(/^[\p{P}\s]+|[\p{P}\s]+$/gu, "").replace(/\s+/g, " ");
}
export function quizWords(notes: WordNote[], locale: Locale): QuizWord[] {
  const seen = new Set<string>();
  return notes.flatMap(note => {
    const meaning = (locale === "vi" ? note.meaningVi : locale === "es" ? note.meaningEs : note.meaningEn).trim();
    const term = note.term.trim(); const key = term.toLowerCase();
    if (!term || !normalizeMeaning(meaning) || seen.has(key)) return [];
    seen.add(key); return [{ id: note.id, term, ipa: note.ipa, meaning }];
  });
}
export function shuffle<T>(values: readonly T[], random: () => number = Math.random): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1)); [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function distinctMeanings(words: QuizWord[]) { return [...new Map(words.map(w => [normalizeMeaning(w.meaning), w.meaning])).values()]; }
// VOCAB-018: a wrong option never shares a sense with the right one ("to, lớn" next to "lớn").
export function createQuiz(words: QuizWord[], count: number, mode: QuizMode, random: () => number = Math.random): QuizQuestion[] {
  const meanings = distinctMeanings(words);
  const termOf = new Map(words.map(w => [normalizeMeaning(w.meaning), w.term]));
  if (!Number.isInteger(count) || count < 5 || count > words.length || (mode === "choice" && meanings.length < 4)) return [];
  return shuffle(words, random).slice(0, count).map(word => {
    const options = mode === "typed" ? [] : shuffle([word.meaning, ...shuffle(meanings.filter(m => normalizeMeaning(m) !== normalizeMeaning(word.meaning) && !sharesSense(m, word.meaning)), random).slice(0, 3)], random);
    return { ...word, options, optionTerms: options.map(option => option === word.meaning ? null : termOf.get(normalizeMeaning(option)) ?? null) };
  });
}
export type QuizAnswer = { question: QuizQuestion; answer: string; correct: boolean };
export type QuizRound = { questions: QuizQuestion[]; answers: QuizAnswer[]; index: number; checked: boolean };
export type QuizAction = { type: "check"; answer: string } | { type: "next" };
export function startQuiz(questions: QuizQuestion[]): QuizRound { return { questions, answers: [], index: 0, checked: false }; }
export function quizReducer(state: QuizRound, action: QuizAction): QuizRound {
  const question = state.questions[state.index]; if (!question) return state;
  if (action.type === "next") return state.checked ? { ...state, index: state.index + 1, checked: false } : state;
  if (state.checked || !action.answer.trim() || action.answer.length > 2000) return state;
  if (question.options.length && !question.options.includes(action.answer)) return state;
  return { ...state, checked: true, answers: [...state.answers, { question, answer: action.answer, correct: normalizeMeaning(action.answer) === normalizeMeaning(question.meaning) }] };
}
export function quizScore(answers: QuizAnswer[]) {
  const correct = answers.filter(a => a.correct).length;
  return { correct, total: answers.length, percent: answers.length ? Math.round(correct / answers.length * 100) : 0, wrong: answers.filter(a => !a.correct) };
}
