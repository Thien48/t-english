import { describe, expect, it } from 'vitest';
import { adjectiveForms, findWordForms, jlptLevels, singleWord, verbForms, type AdjectiveForms, type VerbForms } from '@/features/japanese/japanese-forms';
import { adjectives, verbs } from '@/features/japanese/minna-content';

// JPN-007: table-driven checks of the locally computed forms (no provider involved).
const verb = (kana: string, kanji: string) => verbs.find(item => item.kana === kana && item.kanji === kanji)!;
const adjective = (kana: string) => adjectives.find(item => item.kana === kana)!;
const table = (entry: VerbForms) => Object.fromEntries(entry.forms.map(form => [form.key, form.value.kana]));
const kanjiTable = (entry: VerbForms) => Object.fromEntries(entry.forms.map(form => [form.key, form.value.kanji]));

describe('verb forms', () => {
  it.each([
    // kana, kanji, dict, te, ta, nai, nakatta, potential, volitional, conditional
    ['かきます', '書きます', 'かく', 'かいて', 'かいた', 'かかない', 'かかなかった', 'かける', 'かこう', 'かけば'],
    ['いきます', '行きます', 'いく', 'いって', 'いった', 'いかない', 'いかなかった', 'いける', 'いこう', 'いけば'],
    ['のみます', '飲みます', 'のむ', 'のんで', 'のんだ', 'のまない', 'のまなかった', 'のめる', 'のもう', 'のめば'],
    ['まちます', '待ちます', 'まつ', 'まって', 'まった', 'またない', 'またなかった', 'まてる', 'まとう', 'まてば'],
    ['かいます', '買います', 'かう', 'かって', 'かった', 'かわない', 'かわなかった', 'かえる', 'かおう', 'かえば'],
    ['およぎます', '泳ぎます', 'およぐ', 'およいで', 'およいだ', 'およがない', 'およがなかった', 'およげる', 'およごう', 'およげば'],
    ['はなします', '話します', 'はなす', 'はなして', 'はなした', 'はなさない', 'はなさなかった', 'はなせる', 'はなそう', 'はなせば'],
    ['あそびます', '遊びます', 'あそぶ', 'あそんで', 'あそんだ', 'あそばない', 'あそばなかった', 'あそべる', 'あそぼう', 'あそべば'],
    ['たべます', '食べます', 'たべる', 'たべて', 'たべた', 'たべない', 'たべなかった', 'たべられる', 'たべよう', 'たべれば'],
    ['みます', '見ます', 'みる', 'みて', 'みた', 'みない', 'みなかった', 'みられる', 'みよう', 'みれば'],
    ['します', 'します', 'する', 'して', 'した', 'しない', 'しなかった', 'できる', 'しよう', 'すれば'],
    ['べんきょうします', '勉強します', 'べんきょうする', 'べんきょうして', 'べんきょうした', 'べんきょうしない', 'べんきょうしなかった', 'べんきょうできる', 'べんきょうしよう', 'べんきょうすれば'],
    ['きます', '来ます', 'くる', 'きて', 'きた', 'こない', 'こなかった', 'こられる', 'こよう', 'くれば'],
  ])('%s', (kana, kanji, dict, te, ta, nai, nakatta, potential, volitional, conditional) => {
    const forms = table(verbForms(verb(kana, kanji)));
    expect(forms).toMatchObject({ dict, te, ta, nai, nakatta, potential, volitional, conditional, masu: kana });
    expect(forms.masen).toBe(`${kana.slice(0, -2)}ません`);
    expect(forms.masendeshita).toBe(`${kana.slice(0, -2)}ませんでした`);
  });

  it('keeps the kanji spelling, including the irregular 来る', () => {
    expect(kanjiTable(verbForms(verb('かきます', '書きます')))).toMatchObject({ dict: '書く', te: '書いて', potential: '書ける' });
    expect(kanjiTable(verbForms(verb('きます', '来ます')))).toMatchObject({ dict: '来る', nai: '来ない', potential: '来られる', volitional: '来よう', conditional: '来れば' });
  });

  it('gives ある its irregular negative and leaves out potential and volitional', () => {
    const forms = table(verbForms(verb('あります', 'あります')));
    expect(forms).toMatchObject({ dict: 'ある', nai: 'ない', nakatta: 'なかった', conditional: 'あれば' });
    expect(forms).not.toHaveProperty('potential');
    expect(forms).not.toHaveProperty('volitional');
  });
});

describe('adjective forms', () => {
  const plain = (entry: AdjectiveForms) => entry.forms.map(form => form.plain.kana);
  const polite = (entry: AdjectiveForms) => entry.forms.map(form => form.polite.kana);
  it('conjugates い-adjectives, with いい from よ-', () => {
    expect(plain(adjectiveForms(adjective('おおきい')))).toEqual(['おおきい', 'おおきくない', 'おおきかった', 'おおきくなかった']);
    expect(plain(adjectiveForms(adjective('いい')))).toEqual(['いい', 'よくない', 'よかった', 'よくなかった']);
    expect(polite(adjectiveForms(adjective('いい')))).toEqual(['いいです', 'よくないです', 'よかったです', 'よくなかったです']);
  });
  it('conjugates な-adjectives in plain and polite speech', () => {
    const entry = adjectiveForms(adjective('げんき'));
    expect(plain(entry)).toEqual(['げんきだ', 'げんきじゃない', 'げんきだった', 'げんきじゃなかった']);
    expect(entry.forms.map(form => form.polite.kanji)).toEqual(['元気です', '元気じゃありません', '元気でした', '元気じゃありませんでした']);
  });
});

describe('lookup', () => {
  it('finds a word from any of its forms, in kana or kanji, with punctuation and spaces trimmed', () => {
    for (const text of ['かきます', '書く', 'かいて', ' 書かなかった。', '書ける']) expect(findWordForms(text, 'N5').map(entry => entry.word.kanji), text).toEqual(['書きます']);
    // かける is the potential of 書きます and the dictionary form of かけます: the base-form match comes first.
    const kakeru = findWordForms('かける', 'N5').map(entry => entry.word.kanji);
    expect(kakeru[0]).not.toBe('書きます');
    expect(kakeru).toContain('書きます');
    expect(findWordForms('よかったです', 'N5').map(entry => entry.word.kana)).toEqual(['いい']);
    expect(findWordForms('元気じゃない', 'N5').map(entry => entry.word.kana)).toEqual(['げんき']);
  });
  it('returns every homograph', () => {
    expect(findWordForms('きます', 'N5').map(entry => entry.word.kanji).sort()).toEqual(['来ます', '着ます'].sort());
  });
  it('gives no forms for sentences, Vietnamese, unknown words or levels without a list', () => {
    expect(findWordForms('私は本を読みます', 'N5')).toEqual([]);
    expect(findWordForms('xin chào', 'N5')).toEqual([]);
    expect(findWordForms('しにます', 'N5')).toEqual([]); // lesson 39 (N4) is not part of the N5 list
    expect(findWordForms('しにます', 'N4').map(entry => entry.word.lesson)).toEqual([39]);
    expect(findWordForms('しんだ', 'N4').map(entry => entry.word.kana)).toEqual(['しにます']);
    for (const level of jlptLevels.filter(level => level !== 'N5')) expect(findWordForms('かきます', level)).toEqual([]); // N5 word: no other level lists it
    expect(singleWord('かき ます')).toBe('かきます');
    expect(singleWord('book')).toBe('');
  });
});
