import { beforeAll, describe, expect, it } from 'vitest';
import { levelSummaries, loadEntries, loadLevel, type Level, type LevelId, type SetWord, type WordEntries } from '@/features/word-sets/data-types';
import type { Question } from '@/features/word-sets/practice';
import { buildRun, gapOf, looksLike, QUESTION_COUNT, relations } from '@/features/word-sets/questions';
import { entriesFor, loadSentenceWords, splitWords, type SentenceWords } from '@/features/word-sets/sentence-words';

// VOCAB-019: every set of every level, with the real data the page uses.
const seeded = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const wordsOf = (level: Level) => level.topics.flatMap(topic => topic.sets.flatMap(set => set.words));
let extra: SetWord[] = [];
const data = new Map<LevelId, { level: Level; entries: WordEntries | null }>();
beforeAll(async () => {
  for (const { id } of levelSummaries) data.set(id, { level: await loadLevel(id), entries: await loadEntries(id) });
  extra = [...(await loadSentenceWords(undefined)).values()];
}, 60_000);

describe.each(levelSummaries.map(level => level.id))('question sets: %s', id => {
  it.each([['easy', true], ['hard', true], ['easy', false], ['hard', false]] as const)('%s (Vietnamese: %s)', (mode, useVietnamese) => {
    const { level, entries } = data.get(id)!; const pool = wordsOf(level); const all = new Map([...extra, ...pool].map(word => [word.word, word]));
    const { sameMeaning } = relations(entries); const problems: string[] = [];
    for (const set of level.topics.flatMap(topic => topic.sets)) {
      const run = buildRun({ mode, words: set.words, pool, entries, useVietnamese, extra }, seeded(set.words.length + 7));
      const say = (question: Question, text: string) => problems.push(`${set.id} ${question.id}: ${text}`);
      if (run.length !== QUESTION_COUNT[mode]) problems.push(`${set.id}: ${run.length} questions`);
      if (new Set(run.map(question => question.id)).size !== run.length) problems.push(`${set.id}: repeated id`);
      // Every word is asked, and none a third time before all were asked twice.
      const times = set.words.map(word => run.filter(question => question.word.word === word.word).length);
      if (Math.max(...times) - Math.min(...times) > 1) problems.push(`${set.id}: uneven words ${times}`);
      if (new Set(run.map(question => question.kind)).size < 5) problems.push(`${set.id}: too few kinds`);
      if (run.filter(question => question.trick).length < (mode === 'hard' ? 12 : 5)) problems.push(`${set.id}: too few tricks`);
      // Tricks grow along the run and are not bunched at its end.
      const tricks = run.flatMap((question, index) => question.trick ? [{ index, trick: question.trick }] : []);
      if (tricks.some((item, i) => i > 0 && item.trick < tricks[i - 1].trick)) problems.push(`${set.id}: trick order`);
      if (tricks[0].index > run.length / 2) problems.push(`${set.id}: tricks bunched`);
      for (const question of run) {
        const { kind, word, options, answer } = question;
        if (kind === 'fill' || kind === 'gapFill') { if (options.length || answer !== word.word) say(question, 'typed question'); }
        else if (kind === 'check') {
          const right = question.claim === (useVietnamese ? word.vi : word.definition);
          if (options.join() !== 'true,false' || (answer === 'true') !== right) say(question, 'claim');
        } else {
          if (options.length !== 4 || new Set(options).size !== 4 || !options.includes(answer)) say(question, `options ${options}`);
          if (kind !== 'meaning') for (const option of options) {
            const other = all.get(option)!;
            if (option !== answer && sameMeaning(word, other)) say(question, `"${option}" is right too`);
          }
        }
        if (kind === 'gap' || kind === 'gapFill') {
          if (!question.gap || !word.example!.en.startsWith(question.gap.before) || !word.example!.en.endsWith(question.gap.after)) say(question, 'gap');
        }
      }
    }
    expect(problems).toEqual([]);
  }, 60_000);
});

describe('tricks', () => {
  it('takes look-alikes but not unrelated or very short words', () => {
    expect(looksLike('quite', 'quiet')).toBe(true);
    expect(looksLike('form', 'from')).toBe(true);
    expect(looksLike('career', 'cancer')).toBe(true);
    expect(looksLike('house', 'table')).toBe(false);
    expect(looksLike('a', 'i')).toBe(false);
  });
  it('makes a blank only when the word stands once, as itself', () => {
    const word = (value: string, en: string): SetWord => ({ word: value, vi: 'x', definition: 'x', rank: 1, example: { en, vi: 'x', original: true } });
    expect(gapOf(word('run', 'I run home.'))).toEqual({ before: 'I ', after: ' home.' });
    expect(gapOf(word('run', 'She runs home.'))).toBeNull();
    expect(gapOf(word('no', 'No, no!'))).toBeNull();
    expect(gapOf(word('it', "It's late."))).toBeNull();
  });
});

describe('words of a sentence', () => {
  let words: SentenceWords;
  beforeAll(async () => { words = await loadSentenceWords('c1'); }, 60_000);
  const find = (token: string, start = false) => entriesFor(token, words, start).map(entry => entry.word);
  it('finds exact words, endings and irregular forms', () => {
    expect(find('teacher')).toEqual(['teacher']);
    expect(find('Books', true)).toEqual(['book']);
    expect(find('running')).toEqual(['run']);
    expect(find('studied')).toEqual(['study']);
    expect(find('went')).toEqual(['go']);
    // "found" may be "find" or "to found": the everyday reading comes first.
    expect(find('found')[0]).toBe('find');
  });
  it('gives names no meaning, and leaves unknown words as plain text', () => {
    expect(find('Rose')).toEqual([]);
    expect(find('zzzz')).toEqual([]);
    const parts = splitWords('Tom went home.', words);
    expect(parts.map(part => part.text).join('')).toBe('Tom went home.');
    expect(parts.filter(part => part.entries.length).map(part => part.text)).toEqual(['went', 'home']);
  });
});
