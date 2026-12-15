import { describe, expect, it } from 'vitest';
import { meaningSenses, sharesSense } from '@/lib/meaning-senses';
import { buildRun } from '@/features/word-sets/questions';
import type { Level, SetWord } from '@/features/word-sets/data-types';
import a1 from '@/features/word-sets/data/a1.json';
import a2 from '@/features/word-sets/data/a2.json';
import b1 from '@/features/word-sets/data/b1.json';
import b2 from '@/features/word-sets/data/b2.json';
import c1 from '@/features/word-sets/data/c1.json';
import c2 from '@/features/word-sets/data/c2.json';
import toeic from '@/features/word-sets/data/toeic.json';

// VOCAB-018: every choice question in every word set has exactly one right option, and no function word is glossed
// by a bare syllable that reads oddly as an answer ("which" = "nào").
const levels = [a1, a2, b1, b2, c1, c2, toeic] as unknown as Level[];
const wordsOf = (level: Level) => level.topics.flatMap(topic => topic.sets.flatMap(set => set.words));
function seeded(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

describe('meaning senses', () => {
  it('splits a gloss into senses and ignores hints in parentheses', () => {
    expect([...meaningSenses('nào, cái nào (hỏi để chọn)')]).toEqual(['nào', 'cái nào']);
    expect([...meaningSenses('vợ/chồng')]).toEqual(['vợ', 'chồng']);
    expect([...meaningSenses('Xin chào!')]).toEqual(['xin chào']);
    expect([...meaningSenses('(mạo từ)')]).toEqual(['mạo từ']);
  });
  it('finds glosses that share a sense', () => {
    expect(sharesSense('nhiều (đếm được)', 'nhiều (không đếm được)')).toBe(true);
    expect(sharesSense('to, lớn', 'lớn, rộng')).toBe(true);
    expect(sharesSense('xin chào', 'Xin chào')).toBe(true);
    expect(sharesSense('nhiều hơn', 'nhiều')).toBe(false);
    expect(sharesSense('nào, cái nào', 'cái gì')).toBe(false);
  });
});

describe('word-set practice over every set', () => {
  it.each(levels.map(level => [level.id, level] as const))('%s: no wrong option shares a sense with the answer', (_, level) => {
    const pool = wordsOf(level);
    const byWord = new Map(pool.map(word => [word.word, word]));
    const problems: string[] = [];
    for (const topic of level.topics) for (const set of topic.sets) for (const useVietnamese of [true, false]) for (const mode of ['easy', 'hard'] as const) {
      for (const question of buildRun({ mode, words: set.words, pool, entries: null, useVietnamese }, seeded(1))) {
        if (!question.options.length || question.kind === 'check') continue;
        expect(question.options.filter(option => option === question.answer)).toHaveLength(1);
        for (const option of question.options) {
          if (option === question.answer) continue;
          const other: SetWord | undefined = question.kind !== 'meaning' ? byWord.get(option)
            : pool.find(word => (useVietnamese ? word.vi : word.definition) === option && word.word !== question.word.word);
          if (other && sharesSense(other.vi, question.word.vi)) problems.push(`${set.id} ${question.id}: "${other.word}" (${other.vi}) vs ${question.word.vi}`);
        }
      }
    }
    expect(problems).toEqual([]);
  }, 60_000);
});

// Function words whose one-syllable gloss is natural on its own; any other bare gloss needs a second meaning or a hint.
const BARE_OK = new Set(['i', 'will', 'should', 'must', 'and', 'but', 'if', 'also', 'one', 'very', 'enough', 'quite', 'far', 'fairly']);
const FUNCTION_POS = new Set(['det', 'pron', 'prep', 'conj', 'adv', 'modal', 'intj', 'num']);
it('glosses no function word with an unreviewed bare syllable', () => {
  const bare = levels.flatMap(level => wordsOf(level)
    .filter(word => word.pos && FUNCTION_POS.has(word.pos) && word.vi.trim().split(/\s+/).length === 1 && !BARE_OK.has(word.word))
    .map(word => `${level.id}:${word.word}=${word.vi}`));
  expect(bare).toEqual([]);
});
