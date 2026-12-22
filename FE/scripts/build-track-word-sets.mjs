// VOCAB-010: builds the Phase 2 track word sets (TOEIC and IELTS, units 29-38) from scripts/word-lists/track-sets-*.txt and
// the TSL/NGSL-derived word-set data (IPA from Britfone, English definition, Vietnamese gloss; see src/features/word-sets/data/LICENSE.md).
// Fails on unknown or duplicate words, wrong set sizes, empty fields, and examples or collocations that do not use the word.
// Usage: node scripts/build-track-word-sets.mjs [--check]   (--check validates without writing)
import { readFile, writeFile } from 'node:fs/promises';
import { loadEntries, senseOf } from './word-senses-lib.mjs';

const listDir = new URL('./word-lists/', import.meta.url);
const dataDir = new URL('../src/features/word-sets/data/', import.meta.url);
const check = process.argv.includes('--check');
const parts = new Set(['noun', 'verb', 'adjective', 'adverb', 'preposition', 'pronoun', 'determiner', 'conjunction', 'number']);
const irregular = { 'headquarter': ['headquartered', 'headquarters'], 'lose': ['lost'], 'spill': ['spilled', 'spilt'], 'injure': ['injured'], 'freeze': ['froze', 'frozen'], 'hunt': ['hunted'], 'breath': ['breathe'], 'justify': ['justified'], 'embarrass': ['embarrassed'], 'cater': ['catered'], 'derive': ['derives', 'derived'], 'adopt': ['adopted'], 'cite': ['citing', 'cited'] };
const errors = [];
const fail = message => errors.push(message);

const load = async id => JSON.parse(await readFile(new URL(`${id}.json`, dataDir), 'utf8'));
// CONTENT-010: word.cefr is the CEFR-J/Octanove level (or the frequency band for words CEFR-J does not list).
const flatten = level => level.topics.flatMap(topic => topic.sets.flatMap(set => set.words.map(word => ({ ...word, cefr: word.cefr ?? level.cefr, list: level.list }))));
const ngsl = {};
for (const id of ['a1', 'a2', 'b1', 'b2', 'c1', 'c2']) for (const word of flatten(await load(id))) ngsl[word.word] = word;
const tsl = {};
for (const level of [await load('toeic')]) for (const topic of level.topics) for (const set of topic.sets) for (const word of set.words) tsl[word.word] = word;
// The tracks keep their exam words (CONTENT-010 decision 3a); each word shows its CEFR level. IELTS words take the general
// word-set level. A TOEIC word takes its CEFR-J level; one CEFR-J does not list falls back to the track's B1 target.
// VOCAB-017: a track word takes the meaning of its own part of speech from the extended entry (word-senses-lib.mjs);
// an optional 6th cell picks its nth sense. IELTS words use the general entries, TOEIC words the TOEIC entries.
const trackEntries = { ielts: await loadEntries(dataDir, ['a1', 'a2', 'b1', 'b2', 'c1', 'c2']), toeic: await loadEntries(dataDir, ['toeic']) };
const levelOf = (track, word) => track === 'ielts' ? word.cefr : word.cefr ?? 'B1';

const setCount = { toeic: 10, ielts: 39 }; // VOCAB-020: IELTS grows to units 29-67
// VOCAB-020: IELTS topic words that the NGSL/NAWL/CEFR data lacks (deforestation, vaccination ...) come from source/ielts-topic.tsv;
// their IPA is AI-written (marked "AI" in the app).
const topic = {};
for (const line of (await readFile(new URL('source/ielts-topic.tsv', listDir), 'utf8')).split(/\r?\n/)) {
  if (!line || line.startsWith('#')) continue;
  const [word, , ipa, cefr, definition, vi] = line.split('\t');
  if (!word || !ipa || !cefr || !definition || !vi) fail(`ielts-topic.tsv: incomplete line for "${word}"`);
  else if (ngsl[word]) fail(`ielts-topic.tsv: "${word}" is already in the general word-set data`);
  else topic[word] = { word, ipa, ipaAi: true, cefr, rank: 0, definition, vi };
}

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
      set = { unit: Number(number), track: id, title: { en, vi, ...(es ? { es } : {}) }, words: [] };
      if (!Number.isInteger(set.unit) || id !== track || !en || !vi) fail(`${where}: bad set header`);
      tracks[track].push(set);
      return;
    }
    const cells = line.split('|').map(cell => cell.trim());
    if (!set || (cells.length !== 5 && cells.length !== 6)) return fail(`${where}: expected "word | part of speech | Spanish (may be empty) | collocation | example [| sense]"`);
    const [word, pos, es, collocation, example, senseCell] = cells;
    const source = track === 'toeic' ? tsl[word] : ngsl[word] ?? topic[word];
    if (!source) return fail(`${where}: "${word}" is not in the ${track === 'toeic' ? 'TSL' : 'general word-set'} data`);
    if (seen[track].has(word)) return fail(`${where}: "${word}" is already in unit ${seen[track].get(word)}`);
    seen[track].set(word, set.unit);
    if (!parts.has(pos)) fail(`${where}: unknown part of speech "${pos}"`);
    if (!collocation || !example) fail(`${where}: "${word}" needs a collocation and an example`);
    const stem = word.slice(0, Math.max(3, word.length - 2));
    const forms = irregular[word] ?? [];
    const uses = text => (text.toLowerCase().match(/[a-z']+/g) ?? []).some(token => token.startsWith(stem) || forms.includes(token));
    if (!uses(example)) fail(`${where}: the example does not use "${word}"`);
    if (!uses(collocation)) fail(`${where}: the collocation does not use "${word}"`);
    if (!/^[A-Z].*[.?!]$/.test(example)) fail(`${where}: the example must be a full sentence`);
    set.words.push({ word, pos, ipa: source.ipa, ...(source.ipaAi ? { ipaAi: true } : {}), level: levelOf(track, source), rank: source.rank, ...senseOf(trackEntries[track], fail, word, source, pos, senseCell ? Number(senseCell) : 1, where), ...(es ? { es } : {}), collocation, example });
  });
  tracks[track].sort((a, b) => a.unit - b.unit);
  tracks[track].forEach((entry, at) => {
    if (entry.unit !== 29 + at) fail(`${track}: unit ${29 + at} is missing (found ${entry.unit})`);
    if (entry.words.length !== 25) fail(`${track} unit ${entry.unit} has ${entry.words.length} words (25 expected)`);
  });
  if (tracks[track].length !== setCount[track]) fail(`${track}: expected ${setCount[track]} sets, found ${tracks[track].length}`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
const LEVEL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const summary = Object.fromEntries(Object.entries(tracks).map(([track, sets]) => {
  const words = sets.flatMap(entry => entry.words);
  // Word counts per CEFR level (CONTENT-010: every level that occurs, not only B1/B2).
  const count = list => Object.fromEntries(LEVEL_ORDER.map(level => [level, list.filter(w => w.level === level).length]).filter(([, n]) => n));
  return [track, { sets: sets.length, words: words.length, byLevel: count(words), sets_: sets.map(entry => ({ unit: entry.unit, words: entry.words.length, ...count(entry.words) })) }];
}));
for (const value of Object.values(summary)) { value.perSet = value.sets_; delete value.sets_; }
console.log(JSON.stringify({ toeic: { ...summary.toeic, perSet: undefined }, ielts: { ...summary.ielts, perSet: undefined } }));
// VOCAB-021: set titles by unit, small enough for the course path to import without loading the word lists.
const titles = Object.fromEntries(Object.entries(tracks).map(([track, sets]) => [track, Object.fromEntries(sets.map(entry => [entry.unit, entry.title]))]));
if (!check) await writeFile(new URL('track-titles.json', dataDir), `${JSON.stringify(titles, null, 1)}\n`);
if (!check) await writeFile(new URL('tracks.json', dataDir), `${JSON.stringify({ license: 'CC BY-SA 4.0', summary, tracks }, null, 1)}\n`);
