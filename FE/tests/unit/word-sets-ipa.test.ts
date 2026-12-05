import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { britfoneToIpa } from '../../scripts/word-lists/britfone-ipa.mjs';
import levels from '@/features/word-sets/data/levels.json';

describe('word-set IPA', () => {
  it('moves Britfone stress marks to the start of the syllable and uses the IPA Lab symbols', () => {
    expect(britfoneToIpa('ə b ˈaʊ t')).toBe('əˈbaʊt');
    expect(britfoneToIpa('ɪ k s t ɹ ˈɔː d ɪ n ə ɹ i')).toBe('ɪkˈstrɔːdɪnəri');
    expect(britfoneToIpa('ˌɐ n d ə s t ˈæ n d')).toBe('ˌʌndəˈstænd');
    expect(britfoneToIpa('k w ˈɛ s tʃ ə n')).toBe('ˈkwestʃən');
    // One-syllable words have no stress mark.
    expect(britfoneToIpa('h ˈɒ t')).toBe('hɒt');
  });

  it('gives every word in every level a British IPA transcription', async () => {
    for (const level of levels) {
      const data = (await import(`@/features/word-sets/data/${level.id}.json`)).default as { topics: { sets: { words: { word: string; ipa?: string }[] }[] }[] };
      const words = data.topics.flatMap(topic => topic.sets.flatMap(set => set.words));
      expect(words.filter(word => !word.ipa?.trim()).map(word => word.word), level.id).toEqual([]);
      expect(words.every(word => !/[ɹɐɛ]/.test(word.ipa!)), level.id).toBe(true);
    }
  });

  // CONTENT-009: reviewed corrections in ipa-overrides.tsv replace Britfone and the AI-written extras.
  it('applies every reviewed IPA override, each with a reason, to the level files', async () => {
    const rows = readFileSync(resolve(__dirname, '../../scripts/word-lists/source/ipa-overrides.tsv'), 'utf8')
      .split(/\r?\n/).filter(line => line && !line.startsWith('#')).map(line => line.split('\t'));
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.filter(row => row.length !== 3 || !row[2].trim()).map(row => row[0])).toEqual([]);
    const overrides = new Map(rows.map(([word, ipa]) => [word, ipa]));
    const seen = new Set<string>();
    for (const level of levels) {
      const data = (await import(`@/features/word-sets/data/${level.id}.json`)).default as { topics: { sets: { words: { word: string; ipa?: string; ipaAi?: boolean }[] }[] }[] };
      for (const word of data.topics.flatMap(topic => topic.sets.flatMap(set => set.words))) {
        if (!overrides.has(word.word)) continue;
        seen.add(word.word);
        expect(word.ipa, `${level.id} ${word.word}`).toBe(overrides.get(word.word));
        expect(word.ipaAi, `${level.id} ${word.word}`).toBeUndefined();
      }
    }
    expect([...overrides.keys()].filter(word => !seen.has(word))).toEqual([]);
  });

  it('uses the strong (dictionary) form for function words and the word-class stress of the definition', async () => {
    // CONTENT-010: words now sit at their CEFR level, so look them up across the general levels.
    const ipa = new Map<string, string>();
    for (const level of levels.filter(item => item.id !== 'toeic')) {
      const data = (await import(`@/features/word-sets/data/${level.id}.json`)).default as { topics: { sets: { words: { word: string; ipa: string }[] }[] }[] };
      for (const word of data.topics.flatMap(topic => topic.sets.flatMap(set => set.words))) ipa.set(word.word, word.ipa);
    }
    expect(ipa.get('the')).toBe('ðiː');
    expect(ipa.get('and')).toBe('ænd');
    expect(ipa.get('can')).toBe('kæn');
    expect(ipa.get('present')).toBe('ˈprezənt');
    expect(ipa.get('increase')).toBe('ɪnˈkriːs');
  });
});
