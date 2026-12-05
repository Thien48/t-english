import { describe, expect, it } from 'vitest';
import { buildQuestions, currentQuestion, HARD_SECONDS, normalizeAnswer, practiceReducer, startPractice, type PracticeState } from '@/features/word-sets/practice';
import type { SetWord } from '@/features/word-sets/data-types';
import a1 from '@/features/word-sets/data/a1.json';
import levels from '@/features/word-sets/data/levels.json';

const words: SetWord[] = ['cat', 'dog', 'fish', 'bird', 'horse', 'cow'].map((word, index) => ({ word, vi: `nghĩa ${word}`, definition: `definition of ${word}`, rank: index + 1 }));
const fixed = () => 0.42;
const right = (state: PracticeState) => currentQuestion(state)!.answer;
const wrong = (state: PracticeState) => { const q = currentQuestion(state)!; return q.options.length ? q.options.find(option => option !== q.answer)! : 'zzz'; };

describe('word set data', () => {
  it('covers every source band with sets of at most 20 words and complete glosses', () => {
    expect(levels.map(level => level.id)).toEqual(['a1', 'a2', 'b1', 'b2', 'c1', 'c2', 'toeic']);
    // CONTENT-010: CEFR-J levels (frequency band for unlisted words); every NGSL/NAWL/TSL word exactly once.
    expect(levels.map(level => level.words)).toEqual([827, 793, 1054, 591, 286, 215, 1250]);
    expect(levels.slice(0, 6).reduce((sum, level) => sum + level.words, 0)).toBe(2809 + 957);
    for (const topic of a1.topics) for (const set of topic.sets) {
      expect(set.words.length).toBeGreaterThanOrEqual(4);
      expect(set.words.length).toBeLessThanOrEqual(20);
      for (const word of set.words) { expect(word.vi.trim()).not.toBe(''); expect(word.definition.trim()).not.toBe(''); }
    }
  });
});

describe('question building', () => {
  it('rotates choice and fill items with four distinct options that include the answer', () => {
    const questions = buildQuestions(words, [], true, fixed);
    expect(questions.map(q => q.kind)).toEqual(['meaning', 'word', 'fill', 'meaning', 'word', 'fill']);
    for (const q of questions.filter(q => q.kind !== 'fill')) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options).toContain(q.answer);
    }
    expect(questions[0].answer).toBe('nghĩa cat');
    expect(buildQuestions(words, [], false, fixed)[0].answer).toBe('definition of cat');
    expect(questions[2]).toMatchObject({ answer: 'fish', options: [] });
  });
  it('accepts typed answers without case or accent differences', () => {
    expect(normalizeAnswer('  Résumé ')).toBe(normalizeAnswer('resume'));
    expect(normalizeAnswer('O’Clock')).toBe("o'clock");
  });
});

describe('easy mode', () => {
  it('repeats only the wrong items after the last item until all are right', () => {
    let state = startPractice('easy', buildQuestions(words, [], true, fixed), fixed);
    const missed = [state.queue[0], state.queue[3]];
    for (let i = 0; i < 6; i++) {
      state = practiceReducer(state, { type: 'answer', value: missed.includes(state.queue[state.index]) ? wrong(state) : right(state) }, fixed);
      state = practiceReducer(state, { type: 'next' }, fixed);
    }
    expect(state.round).toBe(2);
    expect([...state.queue].sort()).toEqual([...missed].sort());
    expect(state.phase).toBe('answering');
    // Timeouts do not apply in easy mode.
    expect(practiceReducer(state, { type: 'timeout' }, fixed)).toBe(state);
    state = practiceReducer(state, { type: 'answer', value: wrong(state) }, fixed);
    state = practiceReducer(state, { type: 'next' }, fixed);
    state = practiceReducer(state, { type: 'answer', value: right(state) }, fixed);
    state = practiceReducer(state, { type: 'next' }, fixed);
    expect(state.round).toBe(3);
    expect(state.queue).toHaveLength(1);
    state = practiceReducer(state, { type: 'answer', value: right(state) }, fixed);
    state = practiceReducer(state, { type: 'next' }, fixed);
    expect(state.phase).toBe('done');
    expect([...state.firstTryWrong].sort()).toEqual([...missed].sort());
  });
});

describe('hard mode', () => {
  it('fails on a wrong answer and restarts from item 1 in a new order', () => {
    let state = startPractice('hard', buildQuestions(words, [], true, fixed), fixed);
    state = practiceReducer(state, { type: 'answer', value: right(state) }, fixed);
    state = practiceReducer(state, { type: 'next' }, fixed);
    state = practiceReducer(state, { type: 'answer', value: wrong(state) }, fixed);
    expect(state.phase).toBe('failed');
    expect(state.best).toBe(1);
    expect(practiceReducer(state, { type: 'next' }, fixed)).toBe(state);
    state = practiceReducer(state, { type: 'restart' }, () => 0.1);
    expect(state).toMatchObject({ phase: 'answering', index: 0, attempt: 2, best: 1 });
  });
  it(`fails when ${HARD_SECONDS} seconds pass without an answer`, () => {
    let state = startPractice('hard', buildQuestions(words, [], true, fixed), fixed);
    state = practiceReducer(state, { type: 'timeout' }, fixed);
    expect(state.phase).toBe('failed');
    expect(state.feedback).toMatchObject({ timedOut: true, correct: false });
  });
  it('finishes only after every item is right in one run', () => {
    let state = startPractice('hard', buildQuestions(words, [], true, fixed), fixed);
    for (let i = 0; i < 6; i++) {
      state = practiceReducer(state, { type: 'answer', value: right(state) }, fixed);
      state = practiceReducer(state, { type: 'next' }, fixed);
    }
    expect(state.phase).toBe('done');
    expect(state.best).toBe(6);
  });
});
