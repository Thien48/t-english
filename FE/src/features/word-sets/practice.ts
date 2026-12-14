import { sharesSense } from '@/lib/meaning-senses';
import type { SetWord } from './data-types';

/**
 * Word-set practice engine (pure, no timers):
 * - Easy: every item once; items answered wrong come back after the last item, round after round, until all are right.
 * - Hard: any wrong answer, or HARD_SECONDS without an answer, fails the run; the learner restarts from item 1 in a new order.
 */
export type PracticeMode = 'easy' | 'hard';
export type QuestionKind = 'meaning' | 'word' | 'fill';
export type Question = { id: string; kind: QuestionKind; word: SetWord; options: string[]; answer: string };
export const HARD_SECONDS = 45;

export type Feedback = { questionId: string; correct: boolean; given: string; timedOut: boolean };
export type PracticeState = {
  mode: PracticeMode;
  questions: Question[];      // the full pool for this set
  queue: string[];            // question ids of the current pass
  index: number;              // position in queue
  round: number;              // easy: 1 = first pass, 2+ = repeat passes of wrong items
  attempt: number;            // hard: 1-based run number
  wrong: string[];            // easy: ids answered wrong in this pass
  firstTryWrong: string[];    // easy: ids missed at least once (for the result)
  phase: 'answering' | 'feedback' | 'failed' | 'done';
  feedback: Feedback | null;
  best: number;               // hard: most items answered right in one run
};
export type PracticeAction =
  | { type: 'answer'; value: string }
  | { type: 'timeout' }
  | { type: 'next' }
  | { type: 'restart' };

export function shuffle<T>(values: readonly T[], random: () => number = Math.random): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; }
  return result;
}

// Diacritics and case never decide a typed answer ("resume" matches "résumé").
export function normalizeAnswer(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('en').replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
}

const meaningOf = (word: SetWord, useVietnamese: boolean) => useVietnamese ? word.vi : word.definition;

/**
 * One question per word, kinds rotating meaning → word → fill. Distractors come from the same set first,
 * then from `pool` (the rest of the level) when the set is too small for three distinct ones.
 * VOCAB-018: a word whose Vietnamese gloss shares a sense with the answer's (much/many "nhiều", hi/hello "xin chào")
 * is never a distractor, in either direction and in either language, so every question has exactly one right option.
 */
export function buildQuestions(words: SetWord[], pool: SetWord[], useVietnamese: boolean, random: () => number = Math.random): Question[] {
  const kinds: QuestionKind[] = ['meaning', 'word', 'fill'];
  return words.map((word, index) => {
    const kind = kinds[index % kinds.length];
    const id = `${kind}:${word.word}`;
    if (kind === 'fill') return { id, kind, word, options: [], answer: word.word };
    const pick = (value: SetWord) => kind === 'meaning' ? meaningOf(value, useVietnamese) : value.word;
    const answer = pick(word);
    const seen = new Set([normalizeAnswer(answer)]);
    const distractors: string[] = [];
    for (const candidate of [...shuffle(words, random), ...shuffle(pool, random)]) {
      if (distractors.length === 3) break;
      const value = pick(candidate); const key = normalizeAnswer(value);
      if (candidate.word === word.word || seen.has(key) || sharesSense(candidate.vi, word.vi)) continue;
      seen.add(key); distractors.push(value);
    }
    return { id, kind, word, answer, options: shuffle([answer, ...distractors], random) };
  });
}

export function startPractice(mode: PracticeMode, questions: Question[], random: () => number = Math.random): PracticeState {
  return { mode, questions, queue: shuffle(questions.map(question => question.id), random), index: 0, round: 1, attempt: 1, wrong: [], firstTryWrong: [], phase: 'answering', feedback: null, best: 0 };
}

export const currentQuestion = (state: PracticeState) => state.questions.find(question => question.id === state.queue[state.index]) ?? null;

export function isCorrect(question: Question, value: string) {
  return normalizeAnswer(value) === normalizeAnswer(question.answer);
}

export function practiceReducer(state: PracticeState, action: PracticeAction, random: () => number = Math.random): PracticeState {
  const question = currentQuestion(state);
  if (action.type === 'restart') return { ...startPractice(state.mode, state.questions, random), attempt: state.mode === 'hard' ? state.attempt + 1 : 1, best: state.best };
  if (!question) return state;

  if (action.type === 'answer' || action.type === 'timeout') {
    if (state.phase !== 'answering') return state;
    if (action.type === 'timeout' && state.mode !== 'hard') return state;
    const given = action.type === 'answer' ? action.value : '';
    if (action.type === 'answer' && !given.trim()) return state;
    if (action.type === 'answer' && question.options.length && !question.options.includes(given)) return state;
    const correct = action.type === 'answer' && isCorrect(question, given);
    const feedback: Feedback = { questionId: question.id, correct, given, timedOut: action.type === 'timeout' };
    if (state.mode === 'hard') {
      if (!correct) return { ...state, phase: 'failed', feedback, best: Math.max(state.best, state.index) };
      return { ...state, phase: 'feedback', feedback, best: Math.max(state.best, state.index + 1) };
    }
    return {
      ...state, phase: 'feedback', feedback,
      wrong: correct ? state.wrong : [...state.wrong, question.id],
      firstTryWrong: correct || state.firstTryWrong.includes(question.id) ? state.firstTryWrong : [...state.firstTryWrong, question.id],
    };
  }

  // next
  if (state.phase !== 'feedback') return state;
  if (state.index + 1 < state.queue.length) return { ...state, index: state.index + 1, phase: 'answering', feedback: null };
  if (state.mode === 'easy' && state.wrong.length) {
    return { ...state, queue: shuffle(state.wrong, random), index: 0, round: state.round + 1, wrong: [], phase: 'answering', feedback: null };
  }
  return { ...state, phase: 'done', feedback: null };
}
