import type { SetWord } from './data-types';

/**
 * Word-set practice engine (pure, no timers); the questions come from questions.ts:
 * - Easy: every item once; items answered wrong come back after the last item, round after round, until all are right.
 * - Hard: any wrong answer, or HARD_SECONDS without an answer, fails the run; the learner restarts from item 1 with new questions.
 */
export type PracticeMode = 'easy' | 'hard';
/** `definition` picks the word from its English definition; `gap` and `gapFill` use the example sentence; `check` is true or false. */
export type QuestionKind = 'meaning' | 'word' | 'definition' | 'gap' | 'check' | 'fill' | 'gapFill';
export type Question = {
  id: string; kind: QuestionKind; word: SetWord; options: string[]; answer: string;
  /** VOCAB-019: 0 for an ordinary question, 1 (easy) to 3 (advanced) for a trick. */
  trick: 0 | 1 | 2 | 3;
  /** The sentence around the blank. */
  gap?: { before: string; after: string };
  /** `check`: the meaning the learner has to judge. */
  claim?: string;
  /** $option-feedback: the word each wrong option belongs to (aligned with `options`, `null` at the key), and for `check` the word a wrong claim belongs to. */
  optionWords?: (SetWord | null)[]; claimWord?: SetWord;
};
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
  | { type: 'restart'; questions?: Question[] };

export function shuffle<T>(values: readonly T[], random: () => number = Math.random): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; }
  return result;
}

// Diacritics and case never decide a typed answer ("resume" matches "résumé").
export function normalizeAnswer(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('en').replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
}

/** The questions are asked in the order given (questions.ts spreads the tricks). */
export function startPractice(mode: PracticeMode, questions: Question[]): PracticeState {
  return { mode, questions, queue: questions.map(question => question.id), index: 0, round: 1, attempt: 1, wrong: [], firstTryWrong: [], phase: 'answering', feedback: null, best: 0 };
}

export const currentQuestion = (state: PracticeState) => state.questions.find(question => question.id === state.queue[state.index]) ?? null;

export function isCorrect(question: Question, value: string) {
  return normalizeAnswer(value) === normalizeAnswer(question.answer);
}

export function practiceReducer(state: PracticeState, action: PracticeAction, random: () => number = Math.random): PracticeState {
  const question = currentQuestion(state);
  if (action.type === 'restart') return { ...startPractice(state.mode, action.questions ?? shuffle(state.questions, random)), attempt: state.mode === 'hard' ? state.attempt + 1 : 1, best: state.best };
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
