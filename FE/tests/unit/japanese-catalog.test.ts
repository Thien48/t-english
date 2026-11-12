import { describe, expect, it } from 'vitest';
import { catalog, sentenceKana, snapshot, validateCatalog } from '@/features/japanese/catalog';

describe('Japanese source-backed sample', () => {
  it('validates ten unique records from the pinned 84-character catalog', () => {
    expect(catalog).toHaveLength(10);
    expect(snapshot.catalogCount).toBe(84);
    expect(validateCatalog(catalog)).toEqual([]);
    expect(catalog.every(item => item.readings.some(reading => reading.example))).toBe(true);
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
