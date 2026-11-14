import { expect, it } from 'vitest';
import { alignEnrichmentExample, alignReadingExample, tatoebaFurigana } from '@/features/japanese/source-alignment';

it('matches the exact annotated character and okurigana inside a verified vocabulary span', () => {
  const word = { word: '小さい', reading: 'ちいさい', jmdict_id: 1 };
  const example = { ja: '小さいです。', furigana: '{小|ちい}さいです。', en: 'It is small.', tatoeba_id: 1 };
  expect(alignReadingExample('小', 'ちい.さい', word, example)).toMatchObject({ kana: 'ちいさいです。' });
  expect(alignReadingExample('小', 'こ', word, example)).toBeNull();
  expect(alignReadingExample('小', 'ちい.さな', word, example)).toBeNull();
  expect(alignReadingExample('小', 'ちい.さい', { ...word, reading: 'こさい' }, example)).toBeNull();
});

it('does not guess individual readings from an indivisible compound annotation', () => {
  expect(alignReadingExample('二', 'ニ', { word: '二人', reading: 'ふたり', jmdict_id: 1 }, { ja: '二人です。', furigana: '{二人|ふたり}です。', en: 'There are two people.', tatoeba_id: 1 })).toBeNull();
});

it('rejects annotation from another word occurrence and incomplete sentence kana', () => {
  const word = { word: '国', reading: 'くに', jmdict_id: 1 };
  expect(alignReadingExample('国', 'くに', word, { ja: '国です。', furigana: '{国|こく}です。', en: 'It is a country.', tatoeba_id: 1 })).toBeNull();
  expect(alignReadingExample('国', 'くに', word, { ja: '国です。', furigana: '{国|くに}山です。', en: 'It is a country.', tatoeba_id: 1 })).toBeNull();
  expect(alignReadingExample('国', 'くに-', word, { ja: '国です。', furigana: '{国|くに}です。', en: 'It is a country.', tatoeba_id: 1 })).toBeNull();
});

it('converts external transcription markup only when the complete source surface is unchanged', () => {
  expect(tatoebaFurigana('二、三デメリットがありますね。', '[二|に]、[三|さん]デメリットがありますね。')).toBe('{二|に}、{三|さん}デメリットがありますね。');
  expect(tatoebaFurigana('三です。', '[三|さん]でした。')).toBeNull();
  expect(tatoebaFurigana('三人です。', '[三|さん]人です。')).toBeNull();
  expect(tatoebaFurigana('三です。', '<ruby>三</ruby>です。')).toBeNull();
  expect(tatoebaFurigana('三です。', '[三|さん|み]です。')).toBeNull();
});

it('accepts sourced サン but rejects assigning a さん sentence to the Kun み reading', () => {
  const sentence = { ja: '二、三デメリットがありますね。', en: 'There are a few disadvantages to it.', tatoeba_id: 123182, furigana: '{二|に}、{三|さん}デメリットがありますね。' };
  const word = { word: '三', reading: 'さん', jmdict_id: 1579350 };
  expect(alignReadingExample('三', 'サン', word, sentence)).toMatchObject({ kana: 'に、さんデメリットがありますね。' });
  expect(alignReadingExample('三', 'み', { ...word, reading: 'み' }, sentence)).toBeNull();
  expect(alignReadingExample('三', 'ゾウ', word, sentence)).toBeNull();
});

it('does not use a longer verb to fill a shorter okurigana variant during enrichment', () => {
  const word = { word: '分ける', reading: 'わける', jmdict_id: 1 };
  const sentence = { ja: '分ける。', furigana: '{分|わ}ける。', en: 'Divide it.', tatoeba_id: 1 };
  expect(alignEnrichmentExample('分', 'わ.け', word, sentence)).toBeNull();
  expect(alignEnrichmentExample('分', 'わ.ける', word, sentence)).not.toBeNull();
});
