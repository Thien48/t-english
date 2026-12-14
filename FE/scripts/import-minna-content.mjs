// Converts the user-supplied "Học tiếng Nhật N5 – Minna no Nihongo" HTML page into typed JSON.
// Explicit editorial step only. The page's first <script> holds data literals and is evaluated in an
// empty VM context (no globals); everything else in the page is ignored.
// Usage: node scripts/import-minna-content.mjs <path-to-html>
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import vm from 'node:vm';

const [input] = process.argv.slice(2);
if (!input) throw Error('Pass the path to the supplied HTML page');
const dataDir = new URL('../src/features/japanese/data/', import.meta.url);
const html = await readFile(input, 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
if (!script || /\b(fetch|import|require|document|window|eval|Function)\b/.test(script)) throw Error('Unexpected data script');
const context = vm.createContext({});
vm.runInContext(`${script}\n;globalThis.out = { VERBS, ADJS, ADVS, PHRASES, KANJI, GRAMMAR, GQ, KSVG };`, context, { timeout: 2000 });
const { VERBS, ADJS, ADVS, PHRASES, KANJI, GRAMMAR, GQ, KSVG } = JSON.parse(JSON.stringify(context.out));

const kana = /^[ぁ-ゖァ-ヺー～\s]+$/u;
const errors = [];
const check = (ok, message) => { if (!ok) errors.push(message); };
const lesson = value => Number.isInteger(value) && value >= 1 && value <= 25;
const source = { name: 'User-supplied lesson page (Minna no Nihongo lesson order 1–25)', sha256: createHash('sha256').update(html).digest('hex'), importedAt: new Date().toISOString().slice(0, 10) };

// Corrections to the source page: 足ります (足りる) is ichidan, group II.
const GROUP_FIXES = { '足ります': 2 };
const verbs = VERBS.map(([l, kanaForm, kanji, meaning, sourceGroup, note]) => {
  const group = GROUP_FIXES[kanji] ?? sourceGroup;
  check(lesson(l) && kana.test(kanaForm) && kanaForm.endsWith('ます') && kanji.endsWith('ます') && meaning && [1, 2, 3, '3k'].includes(group), `verb ${kanaForm}`);
  return { lesson: l, kana: kanaForm, kanji, meaning, group: String(group), ...(note ? { note } : {}) };
});
const adjectives = ADJS.map(([l, kanaForm, kanji, meaning, kind]) => {
  check(lesson(l) && kana.test(kanaForm) && meaning && (kind === 'i' ? kanaForm.endsWith('い') : kind === 'na'), `adjective ${kanaForm}`);
  return { lesson: l, kana: kanaForm, kanji, meaning, kind };
});
const adverbs = ADVS.map(([l, kanaForm, kanji, meaning, example, exampleMeaning]) => {
  check(lesson(l) && kana.test(kanaForm) && meaning && example && exampleMeaning, `adverb ${kanaForm}`);
  return { lesson: l, kana: kanaForm, kanji, meaning, example, exampleMeaning };
});
const phrases = PHRASES.map(([l, text, meaning, situation]) => {
  check(lesson(l) && text && meaning && situation, `phrase ${text}`);
  return { lesson: l, text, meaning, situation };
});
const kanjiLessons = Object.fromEntries(KANJI.map(([character, l]) => { check(lesson(l), `kanji lesson ${character}`); return [character, l]; }));
const sections = GRAMMAR.map(section => ({
  id: section.id, title: section.t, japanese: section.jp, intro: section.intro,
  ...(section.rule ? { rules: section.rule } : {}), ...(section.conj ? { conjugation: section.conj } : {}), ...(section.table ? { table: section.table } : {}),
  items: section.items.map(item => {
    check(lesson(item.l) && item.p && item.m && item.ex.length, `grammar ${section.id} ${item.p}`);
    return { lesson: item.l, pattern: item.p, meaning: item.m, ...(item.n ? { note: item.n } : {}), examples: item.ex.map(([japanese, vietnamese]) => ({ japanese, vietnamese })) };
  }),
}));
const questions = GQ.map(item => {
  check(lesson(item.l) && item.q.includes('＿＿') && item.o.length === 4 && new Set(item.o).size === 4 && item.o[item.a] && item.e, `question ${item.q}`);
  return { lesson: item.l, question: item.q, options: item.o, answer: item.a, explanation: item.e };
});
const strokes = Object.fromEntries(Object.entries(KSVG).map(([character, data]) => {
  check(data.p.length > 0 && data.p.length === data.n.length && data.p.every(path => /^M[\d.,\sMLCSQTAZmlcsqtaz-]+$/.test(path)), `strokes ${character}`);
  return [character, { paths: data.p, numbers: data.n }];
}));
if (errors.length) throw Error(`Invalid supplied content:\n${errors.join('\n')}`);

const review = { review_status: 'reviewed', reviewNote: 'Content supplied and confirmed by the user on 2026-11-17.' };
await writeFile(new URL('minna-vocabulary.json', dataDir), JSON.stringify({ source, ...review, verbs, adjectives, adverbs, phrases, kanjiLessons }, null, 1) + '\n');
await writeFile(new URL('minna-grammar.json', dataDir), JSON.stringify({ source, ...review, sections, questions }, null, 1) + '\n');
await writeFile(new URL('kanji-strokes.json', dataDir), JSON.stringify({
  source: { name: 'KanjiVG', author: 'Ulrich Apel', license: 'CC BY-SA 3.0', url: 'https://kanjivg.tagaini.net', via: source.name, sha256: source.sha256 },
  strokes,
}) + '\n');
console.log(JSON.stringify({ verbs: verbs.length, adjectives: adjectives.length, adverbs: adverbs.length, phrases: phrases.length, sections: sections.length, patterns: sections.reduce((n, s) => n + s.items.length, 0), questions: questions.length, strokes: Object.keys(strokes).length }));
