import { describe, expect, it } from 'vitest';
import { catalog, sentenceKana, snapshot, studyGroups, validateCatalog } from '@/features/japanese/catalog';

describe('Japanese source-backed sample', () => {
  it('validates all 102 user-selected characters in the exact group order', () => {
    expect(catalog).toHaveLength(102);
    expect(snapshot.catalogCount).toBe(104);
    expect(studyGroups).toHaveLength(8);
    expect(studyGroups.at(-1)?.kanji).toEqual(['大', '小', '高', '安', '新', '古', '白', '多', '少', '長']);
    expect(studyGroups.flatMap(group => group.kanji)).toHaveLength(102);
    expect(new Set(studyGroups.flatMap(group => group.kanji)).size).toBe(102);
    expect(catalog.every(item => studyGroups.some(group => group.kanji.includes(item.character)))).toBe(true);
    expect(validateCatalog(catalog)).toEqual([]);
    expect(catalog.map(item => item.character)).toEqual(studyGroups.flatMap(group => group.kanji));
    expect(catalog.flatMap(item => item.readings).filter(reading => reading.example)).toHaveLength(128);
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
    const prefixReading = catalog.find(item => item.character === '一')!.readings.find(item => item.reading === 'ひと-')!;
    const independentReading = catalog.find(item => item.character === '人')!.readings.find(item => item.reading === 'ひと')!;
    expect(prefixReading.exceptional).toBe(true);
    expect(prefixReading.example).toBeNull();
    expect(independentReading.exceptional).toBe(false);
    expect(independentReading.example?.word).toBe('人');
    expect(sentenceKana('{国|くに}です。')).toBe('くにです。');
    expect(catalog.every(item => item.review_status === 'ai-generated')).toBe(true);
  });
  it('keeps PDF reading examples separate and visibly unverified when no matched sentence exists', () => {
    const ji = catalog.find(item => item.character === '時')!.readings.find(item => item.kind === 'On' && item.reading === 'ジ')!;
    expect(ji.example).toBeNull();
    expect(ji.suggestions).toEqual([{ word: '何時', reading: 'なんじ', meaningVi: 'Mấy giờ', sentences: ['おねえさんは何時から何時まではたらきますか。', '九時から五時までです。'] }]);
    expect(ji.suggestionSource).toMatchObject({ name: 'Riki JLPT', file: 'Bai6.pdf', page: 1, verified: false });
    const kan = catalog.find(item => item.character === '間')!.readings.find(item => item.kind === 'On' && item.reading === 'カン')!;
    expect(kan.suggestions[0]).toMatchObject({ word: '時間', reading: 'じかん', meaningVi: 'Thời gian' });
    expect(kan.suggestionSource?.verified).toBe(false);
  });
});
