import { adjectives, conjugateForm, verbs, type Adjective, type Verb, type VerbGroup } from './minna-content';

// JPN-007: local forms table for single N5 words in the translator. Forms are computed from the curated Minna group
// (verbs) or kind (adjectives); nothing here is sent to the translation provider.

export const jlptLevels = ['N5', 'N4', 'N3', 'N2', 'N1'] as const;
export type JlptLevel = (typeof jlptLevels)[number];
/** Levels with a word list: Minna lessons 1–25 are the N5 list and 26–50 the N4 list (JPN-014); the others are shown as "available later". */
export const enabledLevels: ReadonlySet<JlptLevel> = new Set(['N5', 'N4']);

export const verbFormKeys = ['dict', 'masu', 'masen', 'mashita', 'masendeshita', 'te', 'ta', 'nai', 'nakatta', 'potential', 'volitional', 'conditional'] as const;
export type VerbFormKey = (typeof verbFormKeys)[number];
export const adjectiveFormKeys = ['present', 'negative', 'past', 'pastNegative'] as const;
export type AdjectiveFormKey = (typeof adjectiveFormKeys)[number];

export type Spelling = Readonly<{ kana: string; kanji: string }>;
export type VerbForms = Readonly<{ kind: 'verb'; word: Verb; forms: ReadonlyArray<Readonly<{ key: VerbFormKey; value: Spelling }>> }>;
export type AdjectiveForms = Readonly<{ kind: 'adjective'; word: Adjective; forms: ReadonlyArray<Readonly<{ key: AdjectiveFormKey; plain: Spelling; polite: Spelling }>> }>;
export type WordForms = VerbForms | AdjectiveForms;

const toE: Record<string, string> = { い: 'え', き: 'け', ぎ: 'げ', し: 'せ', ち: 'て', に: 'ね', び: 'べ', み: 'め', り: 'れ' };
const toO: Record<string, string> = { い: 'お', き: 'こ', ぎ: 'ご', し: 'そ', ち: 'と', に: 'の', び: 'ぼ', み: 'も', り: 'ろ' };
const kuru = { kana: { potential: 'こられる', volitional: 'こよう', conditional: 'くれば' }, kanji: { potential: '来られる', volitional: '来よう', conditional: '来れば' } } as const;

/** Forms that conjugateForm (minna-content) does not cover. Returns null when the form is not used for the verb. */
function extraForm(masu: string, group: VerbGroup, form: 'potential' | 'volitional' | 'conditional', script: 'kana' | 'kanji'): string | null {
  const stem = masu.slice(0, -2);
  if (group === '2') return stem + { potential: 'られる', volitional: 'よう', conditional: 'れば' }[form];
  if (group === '3') return masu.slice(0, -3) + { potential: 'できる', volitional: 'しよう', conditional: 'すれば' }[form];
  if (group === '3k') return masu.slice(0, -3) + (script === 'kanji' && masu.endsWith('来ます') ? kuru.kanji : kuru.kana)[form];
  // ある has no potential or volitional form in ordinary use.
  if (/^(あります|有ります)$/.test(masu) && form !== 'conditional') return null;
  const last = stem.slice(-1), before = stem.slice(0, -1);
  return form === 'volitional' ? `${before}${toO[last]}う` : `${before}${toE[last]}${form === 'potential' ? 'る' : 'ば'}`;
}

function verbForm(verb: Verb, key: VerbFormKey, script: 'kana' | 'kanji'): string | null {
  const word = script === 'kana' ? verb.kana : verb.kanji;
  switch (key) {
    case 'masendeshita': return `${word.slice(0, -2)}ませんでした`;
    case 'nakatta': return `${conjugateForm(word, verb.group, 'nai', script).slice(0, -1)}かった`;
    case 'potential': case 'volitional': case 'conditional': return extraForm(word, verb.group, key, script);
    default: return conjugateForm(word, verb.group, key, script);
  }
}

export function verbForms(verb: Verb): VerbForms {
  const forms = verbFormKeys.flatMap(key => {
    const kana = verbForm(verb, key, 'kana'), kanji = verbForm(verb, key, 'kanji');
    return kana && kanji ? [{ key, value: { kana, kanji } }] : [];
  });
  return { kind: 'verb', word: verb, forms };
}

export function adjectiveForms(adjective: Adjective): AdjectiveForms {
  const build = (key: AdjectiveFormKey, word: string): { plain: string; polite: string } => {
    if (adjective.kind === 'na') {
      const plain = { present: `${word}だ`, negative: `${word}じゃない`, past: `${word}だった`, pastNegative: `${word}じゃなかった` }[key];
      const polite = { present: `${word}です`, negative: `${word}じゃありません`, past: `${word}でした`, pastNegative: `${word}じゃありませんでした` }[key];
      return { plain, polite };
    }
    // いい conjugates from よ-; every other い-adjective drops the final い.
    const stem = word.endsWith('いい') ? `${word.slice(0, -2)}よ` : word.slice(0, -1);
    const plain = { present: word, negative: `${stem}くない`, past: `${stem}かった`, pastNegative: `${stem}くなかった` }[key];
    return { plain, polite: `${plain}です` };
  };
  return {
    kind: 'adjective', word: adjective,
    forms: adjectiveFormKeys.map(key => {
      const kana = build(key, adjective.kana), kanji = build(key, adjective.kanji);
      return { key, plain: { kana: kana.plain, kanji: kanji.plain }, polite: { kana: kana.polite, kanji: kanji.polite } };
    }),
  };
}

/** Trims spaces and closing punctuation; returns '' for text that is not a single word. */
export function singleWord(text: string): string {
  const word = text.normalize('NFKC').replace(/[\s　]+/g, '').replace(/[。．.！!？?、,]+$/u, '');
  return /^[぀-ヿ㐀-鿿々ー]{1,20}$/u.test(word) ? word : '';
}

let index: Map<string, WordForms[]> | undefined;
function wordIndex(): Map<string, WordForms[]> {
  if (index) return index;
  const map = new Map<string, WordForms[]>();
  const add = (spelling: string, entry: WordForms) => {
    const list = map.get(spelling) ?? [];
    if (!list.includes(entry)) list.push(entry);
    map.set(spelling, list);
  };
  for (const verb of verbs) {
    const entry = verbForms(verb);
    for (const form of entry.forms) { add(form.value.kana, entry); add(form.value.kanji, entry); }
  }
  for (const adjective of adjectives) {
    const entry = adjectiveForms(adjective);
    add(adjective.kana, entry); add(adjective.kanji, entry);
    for (const form of entry.forms) for (const spelling of [form.plain, form.polite]) { add(spelling.kana, entry); add(spelling.kanji, entry); }
  }
  index = map;
  return map;
}

/**
 * Finds the N5 verbs/adjectives that the text is a form of. Only enabled levels have a word list, so any other level
 * (or text that is not a single word) gives no match. Homographs (e.g. きます as 来ます and 着ます) return every entry.
 */
export function findWordForms(text: string, level: JlptLevel): WordForms[] {
  if (!enabledLevels.has(level)) return [];
  const word = singleWord(text);
  if (!word) return [];
  // A word typed in its own base form (dictionary/ます form, adjective stem) comes before words it is only a form of.
  const isBase = (entry: WordForms) => entry.kind === 'verb'
    ? entry.forms.some(form => (form.key === 'dict' || form.key === 'masu') && (form.value.kana === word || form.value.kanji === word))
    : entry.word.kana === word || entry.word.kanji === word || entry.forms[0].plain.kanji === word || entry.forms[0].plain.kana === word;
  // JPN-014: the word list holds Minna lessons 1–50; each level only sees its own lessons (1–25 N5, 26–50 N4).
  const inLevel = (entry: WordForms) => (entry.word.lesson <= 25 ? 'N5' : 'N4') === level;
  return [...wordIndex().get(word) ?? []].filter(inLevel).sort((a, b) => Number(isBase(b)) - Number(isBase(a)));
}
