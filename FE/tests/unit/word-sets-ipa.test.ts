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
});
