import { describe, expect, it } from 'vitest';
import { catalog, sentenceKana, snapshot, studyGroups, validateCatalog } from '@/features/japanese/catalog';

describe('Japanese source-backed sample', () => {
  it('validates all 97 user-selected characters in the exact group order', () => {
    expect(catalog).toHaveLength(97);
    expect(snapshot.catalogCount).toBe(97);
    expect(studyGroups).toHaveLength(20);
    expect(studyGroups.flatMap(group => group.kanji)).toHaveLength(97);
    expect(new Set(studyGroups.flatMap(group => group.kanji)).size).toBe(97);
    expect(catalog.every(item => studyGroups.some(group => group.kanji.includes(item.character)))).toBe(true);
    expect(validateCatalog(catalog)).toEqual([]);
    expect(catalog.map(item => item.character)).toEqual(studyGroups.flatMap(group => group.kanji));
    expect(catalog.flatMap(item => item.readings).filter(reading => reading.example)).toHaveLength(76);
  });
  it('rejects duplicate IDs, missing translations and wrong assigned readings', () => {
    expect(validateCatalog([...catalog, catalog[0]]).join()).toContain('Duplicate');
    const copy = structuredClone(catalog);
    const reading = copy[0].readings.find(item => item.example)!;
    reading.example!.translation = '';
    reading.example!.reading = 'あ';
    expect(validateCatalog(copy).join()).toContain('Incomplete');
    expect(validateCatalog(copy).join()).toContain('mismatch');
  });
  it('keeps missing groups valid and bound readings out of generic examples', () => {
    expect(validateCatalog([{ ...catalog[0], readings: [] }])).toEqual([]);
    expect(catalog.flatMap(item => item.readings).filter(item => item.exceptional).every(item => !item.example)).toBe(true);
    expect(sentenceKana('{国|くに}です。')).toBe('くにです。');
    expect(catalog.every(item => item.review_status === 'ai-generated')).toBe(true);
  });
});
