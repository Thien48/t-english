// VOCAB-010: builds the Phase 2 track word sets (TOEIC and IELTS, units 29-38) from scripts/word-lists/track-sets-*.txt and
// the TSL/NGSL-derived word-set data (IPA from Britfone, English definition, Vietnamese gloss; see src/features/word-sets/data/LICENSE.md).
// Fails on unknown or duplicate words, wrong set sizes, empty fields, and examples or collocations that do not use the word.
// Usage: node scripts/build-track-word-sets.mjs [--check]   (--check validates without writing)
import { readFile, writeFile } from 'node:fs/promises';

const listDir = new URL('./word-lists/', import.meta.url);
const dataDir = new URL('../src/features/word-sets/data/', import.meta.url);
const check = process.argv.includes('--check');
const parts = new Set(['noun', 'verb', 'adjective', 'adverb', 'preposition', 'pronoun', 'determiner', 'conjunction', 'number']);
const irregular = { 'headquarter': ['headquartered', 'headquarters'], 'lose': ['lost'], 'spill': ['spilled', 'spilt'], 'injure': ['injured'], 'freeze': ['froze', 'frozen'], 'hunt': ['hunted'], 'breath': ['breathe'], 'justify': ['justified'], 'embarrass': ['embarrassed'], 'cater': ['catered'], 'derive': ['derives', 'derived'], 'adopt': ['adopted'], 'cite': ['citing', 'cited'] };
const errors = [];
const fail = message => errors.push(message);

const load = async id => JSON.parse(await readFile(new URL(`${id}.json`, dataDir), 'utf8'));
const flatten = level => level.topics.flatMap(topic => topic.sets.flatMap(set => set.words.map(word => ({ ...word, cefr: level.cefr, list: level.list }))));
const ngsl = {};
for (const id of ['a1', 'a2', 'b1', 'b2']) for (const word of flatten(await load(id))) ngsl[word.word] = word;
const tsl = {};
for (const word of flatten(await load('toeic'))) tsl[word.word] = word;
// TOEIC stage 2T is B1: a TSL word that is also in NGSL keeps B2 only when NGSL bands it B2; every other TSL word takes the track's B1 target level.
const levelOf = (track, word) => track === 'ielts' ? ngsl[word.word].cefr : ngsl[word.word]?.cefr === 'B2' ? 'B2' : 'B1';

const tracks = { toeic: [], ielts: [] };
const seen = { toeic: new Map(), ielts: new Map() };
for (const track of Object.keys(tracks)) {
  const file = `track-sets-${track}.txt`;
  const lines = (await readFile(new URL(file, listDir), 'utf8')).split(/\r?\n/);
  let set = null;
  lines.forEach((raw, index) => {
    const line = raw.trim();
    const where = `${file}:${index + 1}`;
    if (!line || line.startsWith('# ')) return;
    if (line.startsWith('## ')) {
      const [number, id, en, vi, es] = line.slice(3).split('|').map(cell => cell.trim());
      set = { unit: Number(number), track: id, title: { en, vi, es }, words: [] };
      if (!Number.isInteger(set.unit) || id !== track || !en || !vi || !es) fail(`${where}: bad set header`);
      tracks[track].push(set);
      return;
    }
    const cells = line.split('|').map(cell => cell.trim());
    if (!set || cells.length !== 5) return fail(`${where}: expected "word | part of speech | Spanish | collocation | example"`);
    const [word, pos, es, collocation, example] = cells;
    const source = track === 'toeic' ? tsl[word] : ngsl[word];
    if (!source) return fail(`${where}: "${word}" is not in the ${track === 'toeic' ? 'TSL' : 'NGSL B1/B2'} data`);
    if (track === 'ielts' && !['B1', 'B2'].includes(source.cefr)) return fail(`${where}: "${word}" is ${source.cefr}, not B1/B2`);
    if (seen[track].has(word)) return fail(`${where}: "${word}" is already in unit ${seen[track].get(word)}`);
    seen[track].set(word, set.unit);
    if (!parts.has(pos)) fail(`${where}: unknown part of speech "${pos}"`);
    if (!es || !collocation || !example) fail(`${where}: "${word}" needs a Spanish meaning, a collocation and an example`);
    const stem = word.slice(0, Math.max(3, word.length - 2));
    const forms = irregular[word] ?? [];
    const uses = text => (text.toLowerCase().match(/[a-z']+/g) ?? []).some(token => token.startsWith(stem) || forms.includes(token));
    if (!uses(example)) fail(`${where}: the example does not use "${word}"`);
    if (!uses(collocation)) fail(`${where}: the collocation does not use "${word}"`);
    if (!/^[A-Z].*[.?!]$/.test(example)) fail(`${where}: the example must be a full sentence`);
    set.words.push({ word, pos, ipa: source.ipa, ...(source.ipaAi ? { ipaAi: true } : {}), level: levelOf(track, source), rank: source.rank, en: source.definition, vi: source.vi, es, collocation, example });
  });
  tracks[track].sort((a, b) => a.unit - b.unit);
  tracks[track].forEach((entry, at) => {
    if (entry.unit !== 29 + at) fail(`${track}: unit ${29 + at} is missing (found ${entry.unit})`);
    if (entry.words.length !== 25) fail(`${track} unit ${entry.unit} has ${entry.words.length} words (25 expected)`);
  });
  if (tracks[track].length !== 10) fail(`${track}: expected 10 sets, found ${tracks[track].length}`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
const summary = Object.fromEntries(Object.entries(tracks).map(([track, sets]) => {
  const words = sets.flatMap(entry => entry.words);
  return [track, { sets: sets.length, words: words.length, byLevel: { B1: words.filter(w => w.level === 'B1').length, B2: words.filter(w => w.level === 'B2').length }, sets_: sets.map(entry => ({ unit: entry.unit, words: entry.words.length, B1: entry.words.filter(w => w.level === 'B1').length, B2: entry.words.filter(w => w.level === 'B2').length })) }];
}));
for (const value of Object.values(summary)) { value.perSet = value.sets_; delete value.sets_; }
console.log(JSON.stringify({ toeic: { ...summary.toeic, perSet: undefined }, ielts: { ...summary.ielts, perSet: undefined } }));
if (!check) await writeFile(new URL('tracks.json', dataDir), `${JSON.stringify({ license: 'CC BY-SA 4.0', summary, tracks }, null, 1)}\n`);
