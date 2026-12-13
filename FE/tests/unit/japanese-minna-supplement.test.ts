import { describe, expect, it } from 'vitest';
import { adjectives, adverbs, buildQuiz, grammarSections, lessons, nouns, supplementSource, verbs } from '@/features/japanese/minna-content';
import { grammarEntries } from '@/features/japanese/grammar-search';

// JPN-008: nouns and remaining patterns for Minna lessons 1-25, written for T-English and approved by the user (JPN-008-V2).
describe('Minna supplement', () => {
  it('has nouns and grammar for every lesson 1-25', () => {
    const supplement = grammarSections.find(section => section.id === 'bo-sung')!;
    for (const lesson of lessons.filter(lesson => lesson <= 25)) {
      expect(nouns.some(noun => noun.lesson === lesson), `nouns in lesson ${lesson}`).toBe(true);
      expect(supplement.items.some(item => item.lesson === lesson), `grammar in lesson ${lesson}`).toBe(true);
    }
    expect(supplementSource.reviewStatus).toBe('reviewed');
  });

  it('keeps every noun complete and unique, without repeating curated words of the same lesson', () => {
    const keys = new Set<string>();
    const curated = new Set([...verbs, ...adjectives, ...adverbs].map(word => `${word.lesson}|${word.kana}`));
    for (const noun of nouns) {
      expect(noun.kana && noun.kanji && noun.meaning, JSON.stringify(noun)).toBeTruthy();
      expect(noun.lesson).toBeGreaterThanOrEqual(1); expect(noun.lesson).toBeLessThanOrEqual(50);
      const key = `${noun.kana}|${noun.kanji}`;
      expect(keys.has(key), key).toBe(false);
      keys.add(key);
      expect(curated.has(`${noun.lesson}|${noun.kana}`), key).toBe(false);
    }
  });

  it('gives every new pattern an example and makes it searchable', () => {
    const supplement = grammarSections.find(section => section.id === 'bo-sung')!;
    for (const item of supplement.items) expect(item.examples.length, item.pattern).toBeGreaterThan(0);
    expect(grammarEntries().some(entry => entry.item.pattern.startsWith('N が あります'))).toBe(true);
  });

  it('asks noun questions in vocabulary practice', () => {
    const round = buildQuiz({ lessons: [10], kinds: ['vocab'], count: 200, random: () => 0.3 });
    const asked = new Set(round.map(question => question.prompt.type === 'meaningOf' ? question.prompt.word : ''));
    expect(nouns.filter(noun => noun.lesson === 10).some(noun => asked.has(noun.kanji))).toBe(true);
  });
});
