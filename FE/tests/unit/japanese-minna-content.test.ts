import { describe, expect, it } from 'vitest';
import { adjectiveForms, adjectives, buildQuiz, buildSectionQuiz, conjugate, conjugateForm, lessonRanges, lessons, nouns, conjugationRule, grammarQuestions, grammarSections, kanjiLessons, phrases, quizKinds, verbs, adverbs, type Verb } from '@/features/japanese/minna-content';
import { kanjiSheets } from '@/features/japanese/kanji-sheets';
import strokes from '@/features/japanese/data/kanji-strokes.json';
import { studyGroups } from '@/features/japanese/catalog';

const verb = (kana: string, kanji?: string) => verbs.find(item => item.kana === kana && (!kanji || item.kanji === kanji))!;
const seeded = (seed = 7) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

describe('Minna lesson content', () => {
  it('loads the supplied lesson 1–25 content with reviewed provenance', () => {
    const n5 = <T extends { lesson: number }>(list: T[]) => list.filter(word => word.lesson <= 25).length;
    expect([n5(verbs), n5(adjectives), n5(adverbs), n5(phrases)]).toEqual([138, 69, 47, 70]);
    expect(grammarSections.map(section => section.id)).toEqual(['danh-tu', 'tro-tu', 'the-masu', 'the-te', 'the-nai', 'the-tu-dien', 'the-ta', 'the-thuong', 'bo-sung', 'n4-kha-nang', 'n4-y-chi', 'n4-menh-lenh', 'n4-dieu-kien', 'n4-bi-dong', 'n4-sai-khien', 'n4-kinh-ngu', 'n4-mau-cau']);
    expect(grammarQuestions).toHaveLength(143); // 68 N5 + 75 N4 (JPN-013)
    for (const item of [...verbs, ...adjectives, ...adverbs, ...phrases, ...grammarQuestions]) expect(item.lesson).toBeGreaterThanOrEqual(1);
    for (const question of grammarQuestions) expect(new Set(question.options).size).toBe(4);
  });

  it('conjugates every verb group, irregulars and kanji spellings', () => {
    const cases: [Verb, Record<string, string>][] = [
      [verb('かきます'), { te: 'かいて', ta: 'かいた', nai: 'かかない', dict: 'かく', masen: 'かきません' }],
      [verb('いそぎます'), { te: 'いそいで', ta: 'いそいだ' }],
      [verb('のみます'), { te: 'のんで', ta: 'のんだ', nai: 'のまない', dict: 'のむ' }],
      [verb('かいます', '買います'), { te: 'かって', nai: 'かわない', dict: 'かう' }],
      [verb('はなします'), { te: 'はなして', nai: 'はなさない', dict: 'はなす' }],
      [verb('いきます'), { te: 'いって', ta: 'いった', nai: 'いかない' }],
      [verb('あります'), { nai: 'ない', te: 'あって' }],
      [verb('たべます'), { te: 'たべて', nai: 'たべない', dict: 'たべる', ta: 'たべた' }],
      [verb('べんきょうします'), { te: 'べんきょうして', nai: 'べんきょうしない', dict: 'べんきょうする' }],
      [verb('きます', '来ます'), { te: 'きて', nai: 'こない', dict: 'くる', ta: 'きた' }],
      [verb('もってきます'), { dict: 'もってくる', nai: 'もってこない' }],
    ];
    for (const [item, forms] of cases) for (const [form, expected] of Object.entries(forms)) expect(conjugateForm(item.kana, item.group, form as never), `${item.kana} ${form}`).toBe(expected);
    expect(conjugate(verb('きます', '来ます'), 'nai')).toEqual({ kana: 'こない', kanji: '来ない' });
    expect(conjugate(verb('もってきます'), 'te')).toEqual({ kana: 'もってきて', kanji: '持って来て' });
    expect(conjugate(verb('いきます'), 'te').kanji).toBe('行って');
    expect(conjugationRule(verb('かいます', '買います'), 'nai')).toContain('わ');
    expect(conjugationRule(verb('いきます'), 'te')).toContain('Ngoại lệ');
  });

  it('builds adjective forms including いい', () => {
    expect(adjectiveForms(adjectives.find(item => item.kana === 'いい')!).map(form => form.kana).slice(0, 3)).toEqual(['よくない', 'よかった', 'よくなかった']);
    expect(adjectiveForms(adjectives.find(item => item.kana === 'しずか')!).find(form => form.key === 'noun')?.kanji).toBe('静かな N');
  });

  it('keeps stroke data and lesson mapping aligned with the kanji catalog', () => {
    const characters = new Set(kanjiSheets.map(sheet => sheet.character));
    expect(kanjiSheets).toHaveLength(192);
    for (const [character, data] of Object.entries(strokes.strokes)) {
      expect(characters.has(character), character).toBe(true);
      expect(data.paths.length).toBe(data.numbers.length);
    }
    expect(kanjiSheets.filter(sheet => !(sheet.character in strokes.strokes)).map(sheet => sheet.character)).toEqual(['曜', '田']);
    expect(Object.keys(kanjiLessons)).toHaveLength(190);
    // JPN-015: every N4 study-group kanji has a sheet, KanjiVG strokes, Han-Viet and a lesson in 26-50.
    for (const group of studyGroups.filter(item => item.level === 'N4')) for (const character of group.kanji) {
      const sheet = kanjiSheets.find(item => item.character === character);
      expect(sheet?.hanViet, character).toBeTruthy();
      expect(character in strokes.strokes, character).toBe(true);
      expect(kanjiLessons[character], character).toBeGreaterThanOrEqual(26);
      expect(kanjiLessons[character], character).toBeLessThanOrEqual(50);
    }
    expect(strokes.source).toMatchObject({ name: 'KanjiVG', license: 'CC BY-SA 3.0' });
  });
});

describe('Minna practice rounds', () => {
  it('mixes selected kinds, keeps lesson scope and has exactly one valid answer', () => {
    const round = buildQuiz({ lessons: [14, 15], kinds: [...quizKinds], count: 30, random: seeded() });
    expect(round).toHaveLength(30);
    expect(new Set(round.map(question => question.kind)).size).toBeGreaterThanOrEqual(6);
    for (const question of round) {
      expect(question.options).toHaveLength(4);
      expect(new Set(question.options).size).toBe(4);
      expect(question.options[question.answer]).toBeDefined();
      if (question.kind !== 'conjugation') expect([14, 15]).toContain(question.lesson);
    }
    expect(new Set(round.map(question => question.id)).size).toBe(round.length);
  });

  it('only asks verb forms already introduced by the highest selected lesson', () => {
    const early = buildQuiz({ lessons: [5], kinds: ['conjugation'], count: 50, random: seeded(3) });
    expect(early.length).toBeGreaterThan(0);
    for (const question of early) {
      expect(question.prompt.type).toBe('conjugate');
      if (question.prompt.type === 'conjugate') expect(['masen', 'mashita']).toContain(question.prompt.form);
    }
    expect(buildQuiz({ lessons: [1], kinds: ['conjugation'], count: 10 })).toEqual([]);
  });

  it('returns an empty round for empty selections', () => {
    expect(buildQuiz({ lessons: [], kinds: ['vocab'], count: 10 })).toEqual([]);
    expect(buildQuiz({ lessons: [3], kinds: [], count: 10 })).toEqual([]);
  });
});

describe('N4 grammar (JPN-012)', () => {
  const n4 = grammarSections.filter(section => section.id.startsWith('n4-'));
  it('covers every Minna lesson 26–50 with complete items', () => {
    const items = n4.flatMap(section => section.items);
    expect(new Set(items.map(item => item.lesson))).toEqual(new Set(Array.from({ length: 25 }, (_, index) => index + 26)));
    for (const item of items) {
      expect(item.pattern && item.meaning, item.pattern).toBeTruthy();
      expect(item.examples, item.pattern).toHaveLength(2);
      for (const example of item.examples) expect(example.japanese && example.vietnamese, item.pattern).toBeTruthy();
    }
    expect(new Set(items.map(item => item.pattern)).size).toBe(items.length);
  });
  it('has three fill-in questions for every lesson 26–50 (JPN-013)', () => {
    const n4Questions = grammarQuestions.filter(question => question.lesson >= 26);
    for (let lesson = 26; lesson <= 50; lesson++) expect(n4Questions.filter(question => question.lesson === lesson), `lesson ${lesson}`).toHaveLength(3);
    for (const question of n4Questions) {
      expect(question.question, question.question).toContain('＿＿');
      expect(new Set(question.options).size, question.question).toBe(4);
      expect(question.options[question.answer], question.question).toBeTruthy();
      expect(question.explanation.length, question.question).toBeGreaterThan(5);
    }
    expect(new Set(n4Questions.map(question => question.question)).size).toBe(n4Questions.length);
  });
  it('includes fill-in questions in the Q&A round of N4 sections', () => {
    for (const section of n4) {
      const round = buildSectionQuiz(section, 30, () => 0.5);
      expect(round.some(question => question.id.startsWith(`${section.id}-fill-`)), section.id).toBe(true);
    }
  });
  it('builds a Q&A round for every N4 section', () => {
    for (const section of n4) expect(buildSectionQuiz(section, 8, () => 0.5).length, section.id).toBeGreaterThan(0);
  });
});

describe('N4 vocabulary (JPN-014)', () => {
  const n4 = <T extends { lesson: number }>(list: T[]) => list.filter(word => word.lesson >= 26);
  it('lists exactly the lessons that have vocabulary, with five-lesson ranges', () => {
    const withWords = new Set([...verbs, ...adjectives, ...adverbs, ...nouns, ...phrases].map(word => word.lesson));
    expect(lessons).toEqual([...withWords].sort((a, b) => a - b));
    expect(lessons.slice(0, 25)).toEqual(Array.from({ length: 25 }, (_, index) => index + 1));
    expect(lessonRanges[0]).toEqual([1, 5]);
    expect(lessonRanges.at(-1)![1]).toBe(lessons.at(-1));
  });
  it('gives every added lesson complete entries and conjugatable verbs', () => {
    for (const lesson of lessons.filter(lesson => lesson >= 26)) expect(n4(verbs).some(verb => verb.lesson === lesson) || n4(nouns).some(noun => noun.lesson === lesson), `lesson ${lesson}`).toBe(true);
    for (const verb of n4(verbs)) {
      expect(verb.kana.endsWith('ます') && verb.kanji.endsWith('ます'), verb.kana).toBe(true);
      expect(['1', '2', '3', '3k']).toContain(verb.group);
      for (const form of ['te', 'nai', 'dict', 'ta'] as const) {
        const { kana, kanji } = conjugate(verb, form);
        // A stem the rules do not know (e.g. a group-2 verb tagged group 1) yields "undefined" inside the string or throws.
        expect(`${kana} ${kanji}`, `${verb.kana} ${form}`).not.toMatch(/undefined/);
        expect(kana.length > 0 && kanji.length > 0, `${verb.kana} ${form}`).toBe(true);
      }
    }
    for (const adverb of n4(adverbs)) expect(adverb.example && adverb.exampleMeaning, adverb.kana).toBeTruthy();
    // New entries must not repeat any word (same kana and kanji); N5 keeps its two reviewed same-spelling senses.
    const key = (word: { kana: string; kanji: string }) => `${word.kana}|${word.kanji}`;
    const all = [...verbs, ...adjectives, ...adverbs, ...nouns];
    for (const word of all.filter(word => word.lesson >= 26)) expect(all.filter(other => key(other) === key(word)), key(word)).toHaveLength(1);
  });
  it('conjugates sample new verbs by group', () => {
    const find = (kana: string) => verbs.find(verb => verb.lesson >= 26 && verb.kana === kana)!;
    expect(conjugate(find('さがします'), 'te').kana).toBe('さがして');
    expect(conjugate(find('おくれます'), 'nai').kana).toBe('おくれない');
    expect(conjugate(find('ひろいます'), 'ta').kana).toBe('ひろった');
    expect(conjugate(find('れんらくします'), 'dict').kana).toBe('れんらくする');
  });
});
