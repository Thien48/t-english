import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { lineProblems } from '../../scripts/word-examples-lib.mjs';
import type { Level, SetWord } from '@/features/word-sets/data-types';

// VOCAB-014: word-set examples that used another sense of the word are replaced by original sentences.
const root = resolve(__dirname, '../..');
const levels = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2', 'toeic'] as const;
const words = (id: string) => (JSON.parse(readFileSync(resolve(root, `src/features/word-sets/data/${id}.json`), 'utf8')) as Level).topics.flatMap(topic => topic.sets.flatMap(set => set.words));
const list = readFileSync(resolve(root, 'scripts/word-lists/example-replacements.txt'), 'utf8').split(/\r?\n/).filter(line => line && !line.startsWith('#')).map(line => {
  const [level, word, reason, oldId, en, vi] = line.split('|');
  return { level, word, reason, oldId, en, vi };
});

describe('word example replacements (VOCAB-014)', () => {
  it('accepts a well-formed line and names each problem', () => {
    expect(lineProblems({ word: 'it', reason: 'S', en: "Where's my coffee? I left it right here.", vi: 'Cà phê của tôi đâu?' })).toEqual([]);
    expect(lineProblems({ word: 'it', reason: 'X', en: 'I left it right here.', vi: 'Tôi để nó ở đây.' })).toEqual([expect.stringMatching(/reason/)]);
    expect(lineProblems({ word: 'take', reason: 'S', en: 'She took the bus to work.', vi: 'Cô ấy đi xe buýt.' })).toEqual([expect.stringMatching(/does not contain "take"/)]);
    expect(lineProblems({ word: 'party', reason: 'T', en: 'He was drunk at the party.', vi: 'Anh ấy say ở bữa tiệc.' })).toEqual([expect.stringMatching(/blocked/)]);
    expect(lineProblems({ word: 'it', reason: 'V', en: 'I left it right here.', vi: '' })).toEqual([expect.stringMatching(/Vietnamese/)]);
  });

  it('every listed line is valid and is what the level file holds', () => {
    const byLevel = new Map<string, Map<string, SetWord>>(levels.map(id => [id, new Map(words(id).map(word => [word.word, word]))]));
    for (const line of list) {
      expect(lineProblems(line), `${line.level} ${line.word}`).toEqual([]);
      expect(byLevel.get(line.level)?.get(line.word)?.example, `${line.level} ${line.word}`).toEqual({ en: line.en, vi: line.vi, original: true });
    }
  });

  it('marks only listed sentences as original and keeps the Tatoeba id on the rest', () => {
    const listed = new Set(list.map(line => `${line.level}|${line.word}`));
    for (const id of levels) for (const word of words(id)) {
      if (!word.example) continue;
      if ('original' in word.example) expect(listed.has(`${id}|${word.word}`), `${id} ${word.word}`).toBe(true);
      else expect(Number.isInteger(word.example.id), `${id} ${word.word}`).toBe(true);
    }
    expect(listed.size).toBe(list.length);
  });
});
