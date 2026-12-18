import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import enrichment from '@/features/japanese/data/example-enrichment.json';
import { catalog, snapshot, validateCatalog } from '@/features/japanese/catalog';
import { alignEnrichmentExample, tatoebaFurigana } from '@/features/japanese/source-alignment';

it('appends the seven Minna lesson kanji after the original 97 records', () => {
  // Records 98+ were appended later by scripts/append-japanese-kanji.mjs; the first 97 stay byte-identical.
  expect(snapshot.records.slice(97, 104).map(record => record.source.character)).toEqual(['社', '駅', '魚', '道', '帰', '買', '立']);
  // JPN-015 appended the 88 N4 kanji of Minna lessons 26-50 after them.
  expect(snapshot.records.slice(104, 192)).toHaveLength(88);
  // JPN-018 appended the 14 Riki kanji (study group 9) after the N4 records.
  expect(snapshot.records.slice(192).map(record => record.source.character).join('')).toBe('字牛犬馬者言米肉好寺町病回同');
});

it('keeps the original 97 records and their enrichment unchanged', () => {
  const keys = new Set(Object.keys(enrichment.examples));
  const original = snapshot.records.slice(0, 97).map(record => ({ ...record, examples: record.examples.filter(example => !keys.has(`${record.source.character}/${example.kind}/${example.reading}`)) }));
  expect(createHash('sha256').update(JSON.stringify(original)).digest('hex')).toBe('00461287d165f435afdbfd622435e3c8f235af96f79709bd1d2fcc06182cf445');
  expect(validateCatalog(catalog)).toEqual([]);
  const n5 = new Set(snapshot.records.slice(0, 104).map(record => record.source.character));
  expect([...keys].filter(key => n5.has(key.split('/')[0]))).toHaveLength(48);
  expect(keys.size).toBe(48 + 37); // JPN-015 enriched 37 readings of the N4 kanji.
  expect(catalog.filter(item => n5.has(item.character)).flatMap(item => item.readings).filter(reading => reading.example)).toHaveLength(128);
  expect(new Set(snapshot.records.slice(0, 104).flatMap(record => record.examples.map(example => example.sentenceId))).size).toBe(119);
});

it('preserves provenance, review flags and exact target alignment for every addition', () => {
  for (const [key, provenance] of Object.entries(enrichment.examples)) {
    const [character, kind, reading] = key.split('/');
    const record = snapshot.records.find(record => record.source.character === character)!;
    const example = record.examples.find(example => example.kind === kind && example.reading === reading)!;
    expect(example, key).toBeDefined();
    expect([219631, 74282]).not.toContain(example.sentenceId);
    expect(example.translation_review_status).toBe('ai-generated');
    expect(example.translation.trim()).not.toBe('');
    expect(typeof provenance.annotationNeedsReview).toBe('boolean');
    if (provenance.annotationProvider === 'OpenJLPT') expect(provenance.annotationNeedsReview).toBe(true);
    expect(provenance.vocabularyLevel).toMatch(/^n[1-5]$/);
    expect(alignEnrichmentExample(character, reading, { word: example.word, reading: example.wordReading, jmdict_id: example.dictionaryId }, { ja: example.sentence, en: example.sentenceEn, furigana: example.furigana, tatoeba_id: example.sentenceId })).not.toBeNull();
    if ('transcriptionText' in provenance) {
      expect(tatoebaFurigana(example.sentence, provenance.transcriptionText)).toBe(example.furigana);
      expect(provenance.sentenceLicense).toBe('CC BY 2.0 FR');
      expect(provenance.sha256).toMatch(/^[a-f0-9]{64}$/);
      expect(provenance.sourceUrl).toBe(`https://tatoeba.org/en/api_v0/sentence/${example.sentenceId}`);
    }
  }
});

it('fills 三 サン independently and keeps unsupported readings explicitly missing', () => {
  const three = catalog.find(item => item.character === '三')!;
  const san = three.readings.find(reading => reading.reading === 'サン')!;
  expect(san.example).toMatchObject({ word: '三', reading: 'さん', sentenceId: 123182, kana: 'に、さんデメリットがありますね。', annotationNeedsReview: true, vocabularyLevel: 'N5' });
  for (const reading of ['ゾウ', 'み', 'み.つ']) expect(three.readings.find(item => item.reading === reading)?.example).toBeNull();
  expect(three.readings.find(item => item.reading === 'みっ.つ')?.example?.sentenceId).toBe(224844);
  expect(three.readings.find(item => item.reading === 'サン')?.example?.sentenceId).not.toBe(224844);
});
