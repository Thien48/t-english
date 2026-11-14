import { expect, it } from 'vitest';
import { alignReadingExample } from '@/features/japanese/source-alignment';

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
