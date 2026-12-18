import { describe, expect, it } from 'vitest';
import { catalog, sentenceKana, snapshot, studyGroups, validateCatalog } from '@/features/japanese/catalog';

describe('Japanese source-backed sample', () => {
  it('validates all 116 user-selected N5 characters in the exact group order (102 + 14 Riki kanji in group 9)', () => {
    const n5Groups = studyGroups.filter(group => group.level === 'N5');
    const n5 = catalog.filter(item => n5Groups.some(group => group.kanji.includes(item.character)));
    expect(n5).toHaveLength(116);
    expect(n5Groups).toHaveLength(9);
    expect(n5Groups.at(-2)?.kanji).toEqual(['大', '小', '高', '安', '新', '古', '白', '多', '少', '長']);
    // JPN-018: kanji of the Riki N5 "Kanji" part that the original selection lacked.
    expect(n5Groups.at(-1)?.kanji).toEqual(['字', '牛', '犬', '馬', '者', '言', '米', '肉', '好', '寺', '町', '病', '回', '同']);
    expect(new Set(n5Groups.flatMap(group => group.kanji)).size).toBe(116);
    expect(n5.map(item => item.character)).toEqual(n5Groups.flatMap(group => group.kanji));
    expect(n5.flatMap(item => item.readings).filter(reading => reading.example)).toHaveLength(135);
  });
  it('adds the 88 JLPT N4 kanji of Minna lessons 26-50 after N5 (JPN-015)', () => {
    const n4Groups = studyGroups.filter(group => group.level === 'N4');
    expect(n4Groups.map(group => group.topic)).toEqual(['Bài 26–30', 'Bài 31–35', 'Bài 36–40', 'Bài 41–45', 'Bài 46–50']);
    expect(n4Groups.flatMap(group => group.kanji)).toHaveLength(88);
    expect(catalog).toHaveLength(204);
    expect(snapshot.catalogCount).toBe(206);
    expect(new Set(studyGroups.flatMap(group => group.kanji)).size).toBe(204);
    expect(catalog.map(item => item.character)).toEqual(studyGroups.flatMap(group => group.kanji));
    expect(catalog.every(item => item.meaningVi?.trim())).toBe(true);
    expect(validateCatalog(catalog)).toEqual([]);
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
