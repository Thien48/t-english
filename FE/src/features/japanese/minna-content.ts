import vocabularyData from './data/minna-vocabulary.json';
import grammarData from './data/minna-grammar.json';
// JPN-008: nouns and the remaining lesson patterns, written for T-English in Minna lesson order (reviewed by the user, JPN-008-V2).
import supplementData from './data/minna-supplement.json';
// JPN-012: N4 grammar in Minna II lesson order (26–50), written for T-English (reviewed by the user, JPN-012-V2).
import grammarN4Data from './data/minna-grammar-n4.json';
// JPN-014: Minna II vocabulary (lessons 26–50), written for T-English and added five lessons per reviewed pass.
import vocabularyN4Data from './data/minna-vocabulary-n4.json';
import { kanjiSheets } from './kanji-sheets';

// Lesson content supplied by the user (Minna no Nihongo lesson order 1–25). Vietnamese text is content,
// not interface copy, so it is rendered with lang="vi" in every interface locale.
export type VerbGroup = '1' | '2' | '3' | '3k';
export type Verb = { lesson: number; kana: string; kanji: string; meaning: string; group: VerbGroup; note?: string };
export type Adjective = { lesson: number; kana: string; kanji: string; meaning: string; kind: 'i' | 'na' };
export type Noun = { lesson: number; kana: string; kanji: string; meaning: string };
export type Adverb = { lesson: number; kana: string; kanji: string; meaning: string; example: string; exampleMeaning: string };
export type Phrase = { lesson: number; text: string; meaning: string; situation: string };
export type GrammarItem = { lesson: number; pattern: string; meaning: string; note?: string; /** Written for T-English and not yet reviewed. */ draft?: boolean; examples: { japanese: string; vietnamese: string }[] };
export type GrammarSection = { id: string; title: string; japanese: string; intro: string; rules?: string[]; conjugation?: VerbForm; table?: GrammarTable; compares?: (GrammarTable & { title: string; note?: string })[]; items: GrammarItem[] };
export type GrammarTable = { head: string[]; rows: string[][] };
export type GrammarQuestion = { lesson: number; question: string; options: string[]; answer: number; explanation: string; optionNotes?: (string | null)[]; explanationBy?: 'ai'; optionNotesBy?: 'ai' };

export const nouns = [...supplementData.nouns, ...vocabularyN4Data.nouns] as Noun[];
export const verbs = [...vocabularyData.verbs, ...vocabularyN4Data.verbs] as Verb[];
export const adjectives = [...vocabularyData.adjectives, ...vocabularyN4Data.adjectives] as Adjective[];
export const adverbs = [...vocabularyData.adverbs, ...vocabularyN4Data.adverbs] as Adverb[];
export const phrases = [...vocabularyData.phrases, ...vocabularyN4Data.phrases] as Phrase[];
/** First lesson of each studied kanji: N5 kanji (lessons 1–25) and the JLPT N4 kanji first used in lessons 26–50 (JPN-015). */
export const kanjiLessons: Record<string, number> = { ...vocabularyData.kanjiLessons, ...vocabularyN4Data.kanjiLessons };
export const grammarSections = [...grammarData.sections, supplementData.grammar, ...grammarN4Data.sections] as GrammarSection[];
export const grammarQuestions = [...grammarData.questions, ...grammarN4Data.questions] as GrammarQuestion[];
/** Lessons that have vocabulary: 1–25 plus every Minna II lesson added so far (JPN-014 adds them five at a time). */
export const lessons = [...new Set([...verbs, ...adjectives, ...adverbs, ...nouns, ...phrases].map(word => word.lesson))].sort((a, b) => a - b);
/** Five-lesson ranges for quick selection (1–5, 6–10, …) up to the last lesson with content. */
export const lessonRanges: [number, number][] = Array.from({ length: Math.ceil(Math.max(...lessons) / 5) }, (_, index) => [index * 5 + 1, Math.min(index * 5 + 5, Math.max(...lessons))]);
export const contentSource = { ...vocabularyData.source, reviewStatus: vocabularyData.review_status };
export const supplementSource = { ...supplementData.source, reviewStatus: supplementData.review_status };

/* ---------- Conjugation ---------- */
export type VerbForm = 'masu' | 'masen' | 'mashita' | 'te' | 'nai' | 'dict' | 'ta';
export const baseForms = ['masu', 'te', 'nai', 'dict', 'ta'] as const satisfies readonly VerbForm[];
const toU: Record<string, string> = { い: 'う', き: 'く', ぎ: 'ぐ', し: 'す', ち: 'つ', に: 'ぬ', び: 'ぶ', み: 'む', り: 'る' };
const toA: Record<string, string> = { い: 'わ', き: 'か', ぎ: 'が', し: 'さ', ち: 'た', に: 'な', び: 'ば', み: 'ま', り: 'ら' };
const toTe: Record<string, string> = { い: 'って', ち: 'って', り: 'って', み: 'んで', び: 'んで', に: 'んで', き: 'いて', ぎ: 'いで', し: 'して' };
const ending = { 2: { dict: 'る', nai: 'ない', te: 'て', ta: 'た' }, 3: { dict: 'する', nai: 'しない', te: 'して', ta: 'した' }, '3kana': { dict: 'くる', nai: 'こない', te: 'きて', ta: 'きた' }, '3kanji': { dict: '来る', nai: '来ない', te: '来て', ta: '来た' } } as const;
const teToTa = (te: string) => te.replace('て', 'た').replace('で', 'だ');
const isIku = (masu: string) => /(いきます|行きます)$/.test(masu);

/** Conjugates a ます-form string. `script` selects kana or kanji spelling for irregular 来ます. */
export function conjugateForm(masu: string, group: VerbGroup, form: VerbForm, script: 'kana' | 'kanji' = 'kana'): string {
  const stem = masu.slice(0, -2);
  if (form === 'masu') return masu;
  if (form === 'masen') return `${stem}ません`;
  if (form === 'mashita') return `${stem}ました`;
  if (group === '2') return stem + ending[2][form];
  if (group === '3') return masu.slice(0, -3) + ending[3][form];
  if (group === '3k') {
    // 来ます/きます: drop the irregular syllable plus ます, then add the form in the requested script.
    const prefix = masu.slice(0, -3);
    return prefix + (script === 'kanji' && masu.endsWith('来ます') ? ending['3kanji'][form] : ending['3kana'][form]);
  }
  const last = stem.slice(-1), before = stem.slice(0, -1);
  if (form === 'dict') return before + toU[last];
  if (form === 'nai') return masu === 'あります' ? 'ない' : `${before}${toA[last]}ない`;
  const te = isIku(masu) ? 'って' : toTe[last];
  return before + (form === 'te' ? te : teToTa(te));
}

export function conjugate(verb: Verb, form: VerbForm) {
  return { kana: conjugateForm(verb.kana, verb.group, form, 'kana'), kanji: conjugateForm(verb.kanji, verb.group, form, 'kanji') };
}

/** Vietnamese rule explanation (content language) for a conjugation. */
export function conjugationRule(verb: Verb, form: VerbForm): string {
  if (form === 'masu') return 'Thể lịch sự gốc.';
  if (form === 'masen' || form === 'mashita') return `Đổi đuôi ます → ${form === 'masen' ? 'ません (phủ định)' : 'ました (quá khứ)'}.`;
  if (verb.group === '2') return `Nhóm II: bỏ ます, thêm ${ending[2][form]}.`;
  if (verb.group === '3') return `Nhóm III: します → ${ending[3][form]}.`;
  if (verb.group === '3k') return `Nhóm III: きます → ${ending['3kana'][form]}.`;
  const last = verb.kana.slice(-3, -2);
  if (form === 'dict') return `Nhóm I: âm 「${last}」 (hàng い) → 「${toU[last]}」 (hàng う).`;
  if (form === 'nai') return verb.kana === 'あります' ? 'Đặc biệt: あります → ない.' : `Nhóm I: 「${last}」 → 「${toA[last]}」 + ない${last === 'い' ? ' (い đổi thành わ).' : '.'}`;
  if (isIku(verb.kana)) return `Ngoại lệ: いきます → ${form === 'te' ? 'いって' : 'いった'}.`;
  return `Nhóm I: 「${last}」 → 「${form === 'te' ? toTe[last] : teToTa(toTe[last])}」.`;
}

export type AdjectiveFormKey = 'negative' | 'past' | 'pastNegative' | 'connective' | 'become' | 'noun';
export function adjectiveForms(adjective: Adjective): { key: AdjectiveFormKey; kanji: string; kana: string }[] {
  const make = (key: AdjectiveFormKey, build: (word: string) => string) => ({ key, kanji: build(adjective.kanji), kana: build(adjective.kana) });
  if (adjective.kind === 'i') {
    const stem = (word: string) => word === 'いい' ? 'よ' : word.slice(0, -1);
    return [make('negative', w => `${stem(w)}くない`), make('past', w => `${stem(w)}かった`), make('pastNegative', w => `${stem(w)}くなかった`), make('connective', w => `${stem(w)}くて`), make('become', w => `${stem(w)}くなります`), make('noun', w => `${w} N`)];
  }
  return [make('negative', w => `${w}じゃない`), make('past', w => `${w}だった`), make('pastNegative', w => `${w}じゃなかった`), make('connective', w => `${w}で`), make('become', w => `${w}になります`), make('noun', w => `${w}な N`)];
}

/* ---------- Special group II verbs (おきます, みます…: い-row before ます, like group I) ---------- */
const isSpecialGroup2Table = (table: { title: string }) => table.title.startsWith('Nhóm II đặc biệt');
/** The table and note of the Thể ます section; other places reuse its title and note. */
export const specialGroup2 = grammarSections.flatMap(section => section.compares ?? []).find(isSpecialGroup2Table) as GrammarTable & { title: string; note: string };
export const isSpecialGroup2 = (verb: Pick<Verb, 'kana' | 'group'>) => verb.group === '2' && /[いきぎしじちにびみり]ます$/.test(verb.kana);
const mentionsGroup2 = (text: string) => /nhóm (?:II|2)(?![\p{L}\p{N}])/iu.test(text);
/** Where a section teaches the group II rule: after its rules, or after the comparison table with a group II row. Null when it does not, or when it already holds the special table itself. */
export function group2RulePlace(section: GrammarSection): 'rules' | number | null {
  if (section.compares?.some(isSpecialGroup2Table)) return null;
  if (section.conjugation || section.rules?.some(mentionsGroup2)) return 'rules';
  const compare = section.compares?.findIndex(table => table.rows.some(row => /^nhóm (?:II|2)$/i.test(row[0]))) ?? -1;
  return compare < 0 ? null : compare;
}

/**
 * What the reminder says about one form: the ending of group II, then the look-alikes 置きます and 折ります (group I, said
 * like 起きます and 降ります) and 来ます (group III, said like 着ます) in that form.
 */
const group2Forms = {
  te: { ending: 'て', oku: 'おいて', oru: 'おって', kuru: 'きて' },
  nai: { ending: 'ない', oku: 'おかない', oru: 'おらない', kuru: 'こない' },
  dict: { ending: 'る', oku: 'おく', oru: 'おる', kuru: 'くる' },
  ta: { ending: 'た', oku: 'おいた', oru: 'おった', kuru: 'きた' },
  nakatta: { ending: 'なかった', oku: 'おかなかった', oru: 'おらなかった', kuru: 'こなかった' },
  potential: { ending: 'られる', oku: 'おける', oru: 'おれる', kuru: 'こられる' },
  volitional: { ending: 'よう', oku: 'おこう', oru: 'おろう', kuru: 'こよう' },
  conditional: { ending: 'れば', oku: 'おけば', oru: 'おれば', kuru: 'くれば' },
  potentialMasu: { ending: 'られます', oku: 'おけます', oru: 'おれます', kuru: 'こられます' },
  imperative: { ending: 'ろ', oku: 'おけ', oru: 'おれ', kuru: 'こい' },
  prohibitive: { ending: 'るな', oku: 'おくな', oru: 'おるな', kuru: 'くるな' },
  passiveMasu: { ending: 'られます', oku: 'おかれます', oru: 'おられます', kuru: 'こられます' },
  causativeMasu: { ending: 'させます', oku: 'おかせます', oru: 'おらせます', kuru: 'こさせます' },
} as const;
export type Group2Form = keyof typeof group2Forms;
/** Keeps the forms the reminder applies to. ます, ません and ました are left out: every group forms them alike. */
export const toGroup2Forms = (forms: readonly string[]) => forms.filter((form): form is Group2Form => form in group2Forms);
/** The forms taught by each section that teaches the group II rule. */
export const sectionGroup2Forms: Record<string, readonly Group2Form[]> = {
  'the-te': ['te'], 'the-nai': ['nai'], 'the-tu-dien': ['dict'], 'the-ta': ['ta'], 'the-thuong': ['dict', 'nai', 'ta', 'nakatta'],
  'n4-kha-nang': ['potentialMasu'], 'n4-y-chi': ['volitional'], 'n4-menh-lenh': ['imperative', 'prohibitive'], 'n4-dieu-kien': ['conditional'], 'n4-bi-dong': ['passiveMasu'], 'n4-sai-khien': ['causativeMasu'],
};
/** The mnemonic of the Thể ます note, then the rule and the look-alikes in the given forms; one or two forms also get an example. */
export function specialGroup2Note(forms: readonly Group2Form[]): string {
  const list = (key: 'ending' | 'oku' | 'oru' | 'kuru') => forms.map(form => group2Forms[form][key]).join('・');
  const mnemonic = specialGroup2.note.slice(0, specialGroup2.note.indexOf(' Cách chia:'));
  const example = forms.length <= 2 ? ` (おきます → ${forms.map(form => `おき${group2Forms[form].ending}`).join('・')})` : '';
  // 来て and 着て are said the same, as are 来た and 着た, so there the line says so instead of suggesting a difference.
  const alike = forms.every(form => form === 'te' || form === 'ta') ? ', đọc giống 着ます (mặc)' : '';
  return `${mnemonic} Cách chia: chỉ bỏ ます rồi thêm ${list('ending')}${example}, không đổi âm như nhóm I. `
    + `Dễ nhầm nhóm I: 置きます (đặt) → ${list('oku')}, 折ります (gấp) → ${list('oru')}. Dễ nhầm nhóm III: 来ます (đến) → ${list('kuru')}${alike}.`;
}

/* ---------- Practice question bank ---------- */
export const quizKinds = ['vocab', 'vocabReverse', 'reading', 'kanji', 'conjugation', 'grammar', 'phrase'] as const;
export type QuizKind = (typeof quizKinds)[number];
// Lesson where each tested verb form is introduced; later forms are not asked before that lesson.
export const formLesson: Partial<Record<VerbForm, number>> = { masen: 4, mashita: 4, te: 14, nai: 17, dict: 18, ta: 19 };
export type QuizPrompt =
  | { type: 'meaningOf'; word: string; reading?: string }
  | { type: 'wordFor'; meaning: string }
  | { type: 'readingOf'; word: string; meaning: string }
  | { type: 'kanji'; character: string }
  | { type: 'kanjiWord'; word: string; meaning: string }
  | { type: 'conjugate'; word: string; reading?: string; meaning: string; group: VerbGroup; form: VerbForm }
  | { type: 'blank'; sentence: string }
  | { type: 'phraseMeaning'; text: string; situation: string }
  | { type: 'phraseFor'; meaning: string; situation: string }
  | { type: 'sentenceFor'; meaning: string; pattern: string };
export type QuizQuestion = { id: string; kind: QuizKind; lesson: number; prompt: QuizPrompt; options: string[]; optionsLang: 'ja' | 'vi'; answer: number; explanation?: string; speak?: string;
  /** Why each wrong option is wrong, aligned with `options`, `null` at the key ($option-feedback). */
  optionNotes?: (string | null)[]; optionNotesBy?: 'ai'; explanationBy?: 'ai' };

type Random = () => number;
export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const copy = items.slice();
  for (let index = copy.length - 1; index > 0; index--) { const swap = Math.floor(random() * (index + 1)); [copy[index], copy[swap]] = [copy[swap], copy[index]]; }
  return copy;
}
function distractors(correct: string, pool: readonly string[], random: Random, count = 3) {
  const out: string[] = [];
  const seen = new Set([correct]);
  for (const value of shuffle(pool, random)) { if (value && !seen.has(value)) { seen.add(value); out.push(value); } if (out.length >= count) break; }
  return out;
}
/** `note` says why a wrong option is wrong; generated quizzes compute it from the data ($option-feedback). */
function choice(base: Omit<QuizQuestion, 'options' | 'answer'>, correct: string, wrong: string[], random: Random, note?: (wrong: string) => string | null | undefined): QuizQuestion | null {
  if (wrong.length < 3) return null;
  const options = shuffle([correct, ...wrong.slice(0, 3)], random);
  const optionNotes = note && options.map(option => option === correct ? null : note(option) ?? null);
  return { ...base, options, answer: options.indexOf(correct), ...(optionNotes ? { optionNotes } : {}) };
}
/** "X" là nghĩa của Y / Y nghĩa là "X": a note from a lookup of what the wrong option belongs to. */
const ownerNote = (owners: Map<string, string>, say: (option: string, owner: string) => string) => (option: string) => {
  const owner = owners.get(option);
  return owner === undefined ? null : say(option, owner);
};
const firstOwner = <T,>(items: readonly T[], key: (item: T) => string, value: (item: T) => string) => {
  const map = new Map<string, string>();
  for (const item of items) if (!map.has(key(item))) map.set(key(item), value(item));
  return map;
};

const FORM_VI: Record<VerbForm, string> = { masu: 'thể ます', masen: 'thể ません (phủ định)', mashita: 'thể ました (quá khứ)', te: 'thể て', nai: 'thể ない', dict: 'thể từ điển', ta: 'thể た' };
const GROUP_VI: Record<VerbGroup, string> = { '1': 'nhóm I', '2': 'nhóm II', '3': 'nhóm III', '3k': 'nhóm III' };
const tryForm = (masu: string, group: VerbGroup, form: VerbForm) => { try { return conjugateForm(masu, group, form); } catch { return undefined; } };
/** Why a wrong conjugation is wrong: another form of the same verb, the rule of another group, or not the rule at all. */
export function conjugationNote(verb: Pick<Verb, 'kana' | 'group'>, form: VerbForm, wrong: string): string {
  const otherForm = (Object.keys(FORM_VI) as VerbForm[]).find(other => other !== form && tryForm(verb.kana, verb.group, other) === wrong);
  if (otherForm) return `${wrong} là ${FORM_VI[otherForm]} của ${verb.kana}, đề hỏi ${FORM_VI[form]}.`;
  const otherGroup = (['1', '2'] as VerbGroup[]).find(group => group !== verb.group && tryForm(verb.kana, group, form) === wrong);
  if (otherGroup) return `${wrong} là cách chia theo động từ ${GROUP_VI[otherGroup]}; ${verb.kana} thuộc ${GROUP_VI[verb.group]}.`;
  return `${wrong} không theo quy tắc ${FORM_VI[form]} của động từ ${GROUP_VI[verb.group]} như ${verb.kana}.`;
}
/** Stored notes of a fixed item, looked up by option text after shuffling. */
const storedNote = (question: GrammarQuestion) => question.optionNotes && ((wrong: string) => question.optionNotes![question.options.indexOf(wrong)]);
const aiMarks = (question: GrammarQuestion) => ({ ...(question.explanationBy ? { explanationBy: question.explanationBy } : {}), ...(question.optionNotesBy ? { optionNotesBy: question.optionNotesBy } : {}) });
const label = (word: { kana: string; kanji: string }) => word.kanji !== word.kana ? `${word.kanji}（${word.kana}）` : word.kana;

function conjugationDistractors(verb: Verb, form: VerbForm, correct: string, random: Random) {
  const masu = verb.kana, stem = masu.slice(0, -2), before = stem.slice(0, -1);
  const pool: Record<VerbForm, string[]> = {
    masu: [], masen: [`${stem}ました`, `${stem}ませんでした`, `${stem}ましょう`, `${stem}ませんか`], mashita: [`${stem}ません`, `${stem}ませんでした`, `${stem}ましょう`, `${stem}ます`],
    te: [`${before}って`, `${before}んで`, `${before}いて`, `${before}して`, `${before}いで`, `${stem}て`, `${stem}って`],
    ta: [`${before}った`, `${before}んだ`, `${before}いた`, `${before}した`, `${before}いだ`, `${stem}た`, `${stem}った`],
    nai: [`${before}あない`, `${before}かない`, `${before}わない`, `${before}らない`, `${stem}ない`, `${before}さない`, `${before}ない`],
    dict: [`${stem}る`, `${before}う`, `${before}く`, `${before}る`, `${before}す`, `${before}む`, `${stem}う`],
  };
  let candidates = pool[form];
  if (verb.group === '3' || verb.group === '3k') {
    const prefix = masu.slice(0, -3);
    const irregular: Partial<Record<VerbForm, string[]>> = { te: ['して', 'しって', 'すて', 'きて', 'くて', 'こて'], ta: ['した', 'しった', 'すた', 'きた', 'くた', 'こた'], nai: ['しない', 'さない', 'すない', 'こない', 'きない', 'くない'], dict: ['する', 'しる', 'すう', 'くる', 'きる', 'こる'] };
    candidates = [...candidates, ...(irregular[form] ?? []).map(value => prefix + value)];
  }
  return distractors(correct, [...new Set(candidates)], random);
}

function conjugationQuestion(verb: Verb, form: VerbForm, index: number, random: Random): QuizQuestion | null {
  const correct = conjugateForm(verb.kana, verb.group, form);
  return choice({ id: `conj-${index}-${verb.kana}-${form}`, kind: 'conjugation', lesson: verb.lesson, prompt: { type: 'conjugate', word: verb.kanji, reading: verb.kanji !== verb.kana ? verb.kana : undefined, meaning: verb.meaning, group: verb.group, form }, optionsLang: 'ja', explanation: conjugationRule(verb, form), speak: correct }, correct, conjugationDistractors(verb, form, correct, random), random, wrong => conjugationNote(verb, form, wrong));
}

export type QuizOptions = { lessons: readonly number[]; kinds: readonly QuizKind[]; count: number; random?: Random };

/** Builds a mixed round, taking questions from each selected kind in turn so no kind dominates. */
export function buildQuiz({ lessons: chosen, kinds, count, random = Math.random }: QuizOptions): QuizQuestion[] {
  const selected = new Set(chosen);
  if (!selected.size || !kinds.length) return [];
  const maxLesson = Math.max(...selected);
  const inLesson = (item: { lesson: number }) => selected.has(item.lesson);
  const words = [...nouns.map(w => ({ ...w, type: 'noun' as const })), ...verbs.map(w => ({ ...w, type: 'verb' as const })), ...adjectives.map(w => ({ ...w, type: 'adj' as const })), ...adverbs.map(w => ({ ...w, type: 'adv' as const }))];
  const sameType = (type: string) => words.filter(word => word.type === type);
  const meaningOwner = firstOwner(words, word => word.meaning, label), labelMeaning = firstOwner(words, label, word => word.meaning);
  const kanaOwner = firstOwner(words, word => word.kana, label);
  const meaningNote = ownerNote(meaningOwner, (option, owner) => `“${option}” là nghĩa của ${owner}.`);
  const wordNote = ownerNote(labelMeaning, (option, meaning) => `${option} nghĩa là “${meaning}”.`);
  const readingNote = ownerNote(kanaOwner, (option, owner) => `${option} là cách đọc của ${owner}.`);
  const phraseMeaningNote = ownerNote(firstOwner(phrases, phrase => phrase.meaning, phrase => phrase.text), (option, text) => `“${option}” là nghĩa của câu ${text}.`);
  const phraseTextNote = ownerNote(firstOwner(phrases, phrase => phrase.text, phrase => phrase.meaning), (option, meaning) => `${option} nghĩa là “${meaning}”.`);
  const banks: Record<QuizKind, () => (QuizQuestion | null)[]> = {
    vocab: () => words.filter(inLesson).map((word, index) => choice({ id: `vocab-${index}-${word.kana}`, kind: 'vocab', lesson: word.lesson, prompt: { type: 'meaningOf', word: word.kanji, reading: word.kanji !== word.kana ? word.kana : undefined }, optionsLang: 'vi', speak: word.kana, explanation: `${label(word)} nghĩa là “${word.meaning}”.` }, word.meaning, distractors(word.meaning, sameType(word.type).map(other => other.meaning), random), random, meaningNote)),
    vocabReverse: () => words.filter(inLesson).map((word, index) => choice({ id: `reverse-${index}-${word.kana}`, kind: 'vocabReverse', lesson: word.lesson, prompt: { type: 'wordFor', meaning: word.meaning }, optionsLang: 'ja', speak: word.kana, explanation: `“${word.meaning}” trong tiếng Nhật là ${label(word)}.` }, label(word), distractors(label(word), sameType(word.type).filter(other => other.meaning !== word.meaning).map(label), random), random, wordNote)),
    reading: () => words.filter(word => inLesson(word) && word.kanji !== word.kana).map((word, index) => choice({ id: `reading-${index}-${word.kana}`, kind: 'reading', lesson: word.lesson, prompt: { type: 'readingOf', word: word.kanji, meaning: word.meaning }, optionsLang: 'ja', speak: word.kana, explanation: `${word.kanji} đọc là ${word.kana}, nghĩa là “${word.meaning}”.` }, word.kana, distractors(word.kana, words.filter(other => other.type === word.type && Math.abs(other.kana.length - word.kana.length) <= 2).map(other => other.kana), random), random, readingNote)),
    kanji: () => {
      const sheets = kanjiSheets.filter(sheet => selected.has(kanjiLessons[sheet.character]));
      const meaningLabel = (sheet: (typeof kanjiSheets)[number]) => `${sheet.hanViet} · ${sheet.meaningVi}`;
      const allWords = kanjiSheets.flatMap(sheet => [...sheet.on.words, ...sheet.kun.words]);
      const kanjiNote = ownerNote(firstOwner(kanjiSheets, meaningLabel, sheet => sheet.character), (option, character) => `“${option}” là nghĩa của chữ ${character}.`);
      const kanjiReadingNote = ownerNote(firstOwner(allWords, other => other.reading, other => other.word), (option, word) => `${option} là cách đọc của ${word}.`);
      return sheets.flatMap(sheet => {
        const lesson = kanjiLessons[sheet.character];
        const identity = choice({ id: `kanji-${sheet.character}`, kind: 'kanji', lesson, prompt: { type: 'kanji', character: sheet.character }, optionsLang: 'vi', explanation: `Chữ ${sheet.character}: ${meaningLabel(sheet)}.` }, meaningLabel(sheet), distractors(meaningLabel(sheet), kanjiSheets.map(meaningLabel), random), random, kanjiNote);
        const sheetWords = [...sheet.on.words, ...sheet.kun.words];
        const word = sheetWords[Math.floor(random() * sheetWords.length)];
        const reading = word && choice({ id: `kanji-word-${sheet.character}-${word.word}`, kind: 'kanji', lesson, prompt: { type: 'kanjiWord', word: word.word, meaning: word.meaningVi }, optionsLang: 'ja', speak: word.reading, explanation: `${word.word} đọc là ${word.reading}, nghĩa là “${word.meaningVi}”.` }, word.reading, distractors(word.reading, allWords.map(other => other.reading), random), random, kanjiReadingNote);
        return [identity, reading ?? null];
      });
    },
    conjugation: () => {
      const forms = (Object.keys(formLesson) as VerbForm[]).filter(form => (formLesson[form] ?? 99) <= maxLesson);
      if (!forms.length) return [];
      const pool = verbs.filter(inLesson).length ? verbs.filter(inLesson) : verbs.filter(verb => verb.lesson <= maxLesson);
      return pool.map((verb, index) => conjugationQuestion(verb, forms[Math.floor(random() * forms.length)], index, random));
    },
    grammar: () => grammarQuestions.filter(inLesson).map((question, index) => choice({ id: `grammar-${index}`, kind: 'grammar', lesson: question.lesson, prompt: { type: 'blank', sentence: question.question }, optionsLang: 'ja', explanation: question.explanation, ...aiMarks(question) }, question.options[question.answer], question.options.filter((_, option) => option !== question.answer), random, storedNote(question))),
    phrase: () => phrases.filter(inLesson).map((phrase, index) => random() < 0.5
      ? choice({ id: `phrase-${index}-meaning`, kind: 'phrase', lesson: phrase.lesson, prompt: { type: 'phraseMeaning', text: phrase.text, situation: phrase.situation }, optionsLang: 'vi', speak: phrase.text, explanation: `${phrase.text} nghĩa là “${phrase.meaning}”.` }, phrase.meaning, distractors(phrase.meaning, phrases.map(other => other.meaning), random), random, phraseMeaningNote)
      : choice({ id: `phrase-${index}-text`, kind: 'phrase', lesson: phrase.lesson, prompt: { type: 'phraseFor', meaning: phrase.meaning, situation: phrase.situation }, optionsLang: 'ja', speak: phrase.text, explanation: `“${phrase.meaning}” trong tiếng Nhật là ${phrase.text}.` }, phrase.text, distractors(phrase.text, phrases.map(other => other.text), random), random, phraseTextNote)),
  };
  const active = kinds.map(kind => shuffle(banks[kind]().filter((question): question is QuizQuestion => question !== null), random)).filter(bank => bank.length);
  const out: QuizQuestion[] = [];
  for (let turn = 0; out.length < count && active.some(bank => bank.length); turn++) {
    const bank = active[turn % active.length];
    const next = bank.pop();
    if (next) out.push(next);
  }
  return shuffle(out, random);
}

/** Text a learner hears for a prompt-free speak target: strip study markers and spacing. */
export const speakable = (text: string) => text.replace(/[～\[\]［］()（）]/g, '').replace(/\s+/g, '');

/* ---------- Questions for one grammar section ("Hỏi – đáp" under each form) ---------- */
/** Verb forms practised in each section; sections without an entry (nouns, particles) use sentence and fill-in questions only. */
export const sectionForms: Record<string, VerbForm[]> = { 'the-masu': ['masen', 'mashita'], 'the-te': ['te'], 'the-nai': ['nai'], 'the-tu-dien': ['dict'], 'the-ta': ['ta'], 'the-thuong': ['dict', 'nai', 'ta'] };
const firstSentence = (text: string) => text.split(' — ')[0];

/** A short mixed round for one section: change a verb to the section's form, fill the blank, and pick the Japanese sentence for a Vietnamese one. */
export function buildSectionQuiz(section: GrammarSection, count = 8, random: Random = Math.random): QuizQuestion[] {
  const forms = sectionForms[section.id] ?? [];
  const lessonsInSection = new Set(section.items.map(item => item.lesson));
  const conjugation = forms.length ? shuffle(verbs, random).map((verb, index) => conjugationQuestion(verb, forms[index % forms.length], index, random)) : [];
  const fill = grammarQuestions.filter(question => lessonsInSection.has(question.lesson)).map((question, index) => choice({ id: `${section.id}-fill-${index}`, kind: 'grammar', lesson: question.lesson, prompt: { type: 'blank', sentence: question.question }, optionsLang: 'ja', explanation: question.explanation, ...aiMarks(question) }, question.options[question.answer], question.options.filter((_, option) => option !== question.answer), random, storedNote(question)));
  const own = section.items.flatMap(item => item.examples.map(example => ({ item, sentence: firstSentence(example.japanese), meaning: example.vietnamese })));
  const everySentence = grammarSections.flatMap(other => other.items.flatMap(item => item.examples.map(example => firstSentence(example.japanese))));
  const sentenceMeaning = firstOwner(grammarSections.flatMap(other => other.items.flatMap(item => item.examples)), example => firstSentence(example.japanese), example => example.vietnamese);
  const sentenceNote = ownerNote(sentenceMeaning, (option, meaning) => `${option} nghĩa là “${meaning}”.`);
  const sentences = own.map(({ item, sentence, meaning }, index) => choice({ id: `${section.id}-sentence-${index}`, kind: 'phrase', lesson: item.lesson, prompt: { type: 'sentenceFor', meaning, pattern: item.pattern }, optionsLang: 'ja', explanation: `${item.pattern} — ${item.meaning}`, speak: sentence },
    sentence, [...distractors(sentence, own.map(entry => entry.sentence), random), ...distractors(sentence, everySentence, random)].filter((value, at, all) => all.indexOf(value) === at), random, sentenceNote));
  const banks = [conjugation, fill, sentences].map(bank => shuffle(bank.filter((question): question is QuizQuestion => question !== null), random)).filter(bank => bank.length);
  const out: QuizQuestion[] = [];
  for (let turn = 0; out.length < count && banks.some(bank => bank.length); turn++) { const next = banks[turn % banks.length].pop(); if (next) out.push(next); }
  return shuffle(out, random);
}
