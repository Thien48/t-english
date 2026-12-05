// CONTENT-010: CEFR re-level of the word sets. Checks the data against the level table, the set-id map, the V24
// migration and the browser remap (plan: docs/migrations/0022-content-010-cefr-relevel.md).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import levels from '@/features/word-sets/data/levels.json';
import moves from '@/features/word-sets/data/set-moves.json';
import { listOfSet, needsRemap, remapToeicPathDone, remapWordSets, type SetMoves } from '@/features/word-sets/relevel-remap';
import { resetWordSetStore, useWordSetStore } from '@/features/word-sets/use-word-set-store';

const root = resolve(__dirname, '../..');
const read = (path: string) => readFileSync(resolve(root, path), 'utf8');
type Word = { word: string; cefr?: string; cefrBand?: boolean };
type LevelFile = { id: string; cefr: string; topics: { id: string; sets: { id: string; words: Word[] }[] }[] };
const levelFile = (id: string) => JSON.parse(read(`src/features/word-sets/data/${id}.json`)) as LevelFile;
const table = new Map(read('scripts/word-lists/source/cefr-levels.tsv').split(/\r?\n/).filter(line => line && !line.startsWith('#')).map(line => line.split('\t') as [string, string, string]).map(([word, level]) => [word, level]));
const map = moves as unknown as SetMoves;

describe('CEFR re-level data', () => {
  it('places every general word at its CEFR-J level, or marks the frequency estimate', () => {
    for (const level of levels.filter(item => item.id !== 'toeic')) {
      for (const topic of levelFile(level.id).topics) for (const set of topic.sets) for (const word of set.words) {
        expect(word.cefr, `${set.id} ${word.word}`).toBe(level.cefr);
        if (table.has(word.word)) { expect(table.get(word.word), word.word).toBe(level.cefr); expect(word.cefrBand, word.word).toBeUndefined(); }
        else expect(word.cefrBand, word.word).toBe(true);
      }
    }
  });

  it('orders each TOEIC topic from easy to hard by CEFR level', () => {
    const rank = (word: Word) => ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(word.cefr ?? '') + 1 || 9;
    for (const topic of levelFile('toeic').topics) {
      const words = topic.sets.flatMap(set => set.words);
      const ranks = words.map(rank);
      expect(ranks, topic.id).toEqual([...ranks].sort((a, b) => a - b));
      for (const word of words) expect(word.cefr, word.word).toBe(table.get(word.word));
    }
  });

  it('keeps sets between 4 and 20 words and topics at 4 or more', () => {
    for (const level of levels) for (const topic of levelFile(level.id).topics) {
      expect(topic.sets.reduce((sum, set) => sum + set.words.length, 0), `${level.id} ${topic.id}`).toBeGreaterThanOrEqual(4);
      for (const set of topic.sets) { expect(set.words.length, set.id).toBeLessThanOrEqual(20); expect(set.words.length, set.id).toBeGreaterThanOrEqual(1); }
    }
  });
});

describe('set id map, V24 and the inverse script', () => {
  const rows = read('scripts/word-lists/set-id-map.tsv').split(/\r?\n/).filter(line => line && !line.startsWith('#')).map(line => line.split('\t'));
  const where = new Map<string, string>();
  for (const level of levels) for (const topic of levelFile(level.id).topics) for (const set of topic.sets) for (const word of set.words) where.set(`${level.id === 'toeic' ? 'toeic' : 'general'}|${word.word}`, set.id);

  it('maps every word once, to the set that now holds it', () => {
    expect(rows).toHaveLength(where.size);
    for (const [list, word, , to] of rows) expect(where.get(`${list}|${word}`), `${list} ${word}`).toBe(to);
    const moved = rows.filter(([, , from, to]) => from !== to);
    expect(Object.keys(map.moves.general).length + Object.keys(map.moves.toeic).length).toBe(moved.length);
    for (const [list, word, , to] of moved) expect(map.moves[list as 'general' | 'toeic'][word]).toBe(to);
  });

  it('moves exactly the moved words in V24 and back in the inverse script', () => {
    const v24 = read('db/migration/V24__content_010_relevel_learned_words.sql');
    const inverse = read('../docs/migrations/0022-content-010-inverse.sql');
    const moved = rows.filter(([, , from, to]) => from !== to);
    const values = (sql: string) => (sql.match(/^\s+\('(?:general|toeic)',/gm) ?? []).length;
    expect(values(v24)).toBe(moved.length);
    expect(values(inverse)).toBe(moved.length);
    expect(v24).toMatch(/SET set_id = map\.new_set_id[\s\S]*learned\.set_id = map\.old_set_id;/);
    expect(inverse).toMatch(/SET set_id = map\.old_set_id[\s\S]*learned\.set_id = map\.new_set_id;/);
    // Data only: no statement drops, deletes, truncates or alters anything (the temporary map table drops itself on commit).
    expect(v24).not.toMatch(/^\s*(DROP|DELETE|TRUNCATE|ALTER)\b/m);
  });
});

describe('browser remap', () => {
  const fake: SetMoves = { version: 2, moves: { general: { cat: 'a1-home-food-2', run: 'a2-verbs-1' }, toeic: { invoice: 'toeic-office-1' } }, unchanged: ['a1-time-weather-1'] };

  it('moves learned words to their new sets and keeps progress only for unchanged sets', () => {
    const next = remapWordSets({ progress: { 'a1-places-things-1': { easy: true }, 'a1-time-weather-1': { hard: true } }, learned: { 'a1-places-things-1': ['cat', 'dog'], 'b1-verbs-action-2': ['run'], 'toeic-office-3': ['invoice'] } }, fake);
    expect(next.learned).toEqual({ 'a1-home-food-2': ['cat'], 'a1-places-things-1': ['dog'], 'a2-verbs-1': ['run'], 'toeic-office-1': ['invoice'] });
    expect(next.progress).toEqual({ 'a1-time-weather-1': { hard: true } });
    expect(next.version).toBe(2);
    expect(needsRemap(next)).toBe(false);
    expect(needsRemap({})).toBe(true);
    expect(listOfSet('toeic-office-1')).toBe('toeic');
  });

  it('drops TOEIC path word-set task marks only', () => {
    expect(remapToeicPathDone({ 'w1-set-a1-pronouns-1': true, 'w1-ipa': true, 'w3-grammar': true })).toEqual({ 'w1-ipa': true, 'w3-grammar': true });
  });

  describe('store', () => {
    beforeEach(() => { localStorage.clear(); resetWordSetStore(); });

    it('remaps data saved before the re-level once, with the shipped move list', async () => {
      const [word, target] = Object.entries(map.moves.general)[0];
      localStorage.setItem('tenglish.wordSets', JSON.stringify({ level: 'a2', progress: { 'old-set': { easy: true } }, learned: { 'a1-old-topic-1': [word] } }));
      const { result } = renderHook(() => useWordSetStore());
      await waitFor(() => expect(result.current.learned[target]).toEqual([word]));
      const saved = JSON.parse(localStorage.getItem('tenglish.wordSets')!);
      expect(saved).toMatchObject({ version: 2, level: 'a2', progress: {} });
      expect(saved.learned['a1-old-topic-1']).toBeUndefined();
    });

    it('writes the current version and leaves new data alone', () => {
      const { result } = renderHook(() => useWordSetStore());
      act(() => result.current.toggleLearned('a1-pronouns-1', 'you'));
      expect(JSON.parse(localStorage.getItem('tenglish.wordSets')!)).toMatchObject({ version: 2, learned: { 'a1-pronouns-1': ['you'] } });
    });
  });
});
