// VOCAB-009: builds the unit word sets (units 1–28) from scripts/word-lists/unit-sets-*.txt and the general
// word-set data. CONTENT-010: a word's level is its CEFR level from the word sets; units take A1–A2 words, and B1 words
// are allowed as stretch words. The data (IPA from Britfone, Vietnamese gloss, English definition; see src/features/word-sets/data/LICENSE.md).
// Fails on unknown or duplicate words, wrong set sizes, empty fields and examples that do not use the word.
// Usage: node scripts/build-unit-word-sets.mjs [--check]   (--check validates without writing)
import { readFile, readdir, writeFile } from 'node:fs/promises';

const listDir = new URL('./word-lists/', import.meta.url);
const dataDir = new URL('../src/features/word-sets/data/', import.meta.url);
const check = process.argv.includes('--check');
const parts = new Set(['noun', 'verb', 'adjective', 'adverb', 'preposition', 'pronoun', 'determiner', 'conjunction', 'number']);
// Irregular forms an example may use instead of the headword.
const irregular = { find: ['found'], tell: ['told'], buy: ['bought'], bring: ['brought'], think: ['thought'], teach: ['taught'], catch: ['caught'], feel: ['felt'], leave: ['left'], meet: ['met'], keep: ['kept'], sell: ['sold'], hold: ['held'], fall: ['fell'], begin: ['began'], choose: ['chose'], drive: ['drove'], eat: ['ate'], fly: ['flew', 'flies'], give: ['gave'], go: ['went'], ride: ['rode'], run: ['ran'], see: ['saw'], sing: ['sang'], speak: ['spoke'], take: ['took'], win: ['won'], break: ['broke', 'broken'], strike: ['struck'], grow: ['grew', 'grown'], become: ['became'], wear: ['wore'], lose: ['lost'], forget: ['forgot'], spend: ['spent'], hurt: ['hurt'], hit: ['hit'], beat: ['beat'], throw: ['threw'], sleep: ['slept'], stand: ['stood'], understand: ['understood'], pay: ['paid'], say: ['said'], lead: ['led'], send: ['sent'], build: ['built'], mean: ['meant'], write: ['wrote'], be: ['was', 'were', 'is', 'are'], have: ['had', 'has'], do: ['did', 'does'], can: ["can't"], lie: ['lying'], die: ['dying', 'died'], good: ['better', 'best'], bad: ['worse', 'worst'], child: ['children'], man: ['men'], woman: ['women'], person: ['people'] };

const errors = [];
const fail = message => errors.push(message);

const levels = {};
for (const id of ['a1', 'a2', 'b1', 'b2', 'c1', 'c2']) {
  const level = JSON.parse(await readFile(new URL(`${id}.json`, dataDir), 'utf8'));
  for (const topic of level.topics) for (const set of topic.sets) for (const word of set.words) levels[word.word] = { ...word, level: word.cefr ?? level.cefr };
}
const UNIT_LEVELS = ['A1', 'A2', 'B1'];

// VOCAB-015: a unit teaches one part of speech of a word, which is not always the word-set row's own sense
// ("light" in a unit is the noun, the A1 row is the adjective). When the word has an extended entry, the Vietnamese
// meaning and English definition come from that part of speech; an optional 5th cell picks its nth sense (default 1).
const entries = {};
for (const id of ['a1', 'a2', 'b1', 'b2', 'c1', 'c2']) {
  try { Object.assign(entries, JSON.parse(await readFile(new URL(`entries/${id}.json`, dataDir), 'utf8'))); } catch { /* level not extended yet */ }
}
// Units call modal verbs "verb" and answer words such as "yes" "adverb".
const ENTRY_POS = { noun: ['noun'], verb: ['verb', 'modal'], adjective: ['adj'], adverb: ['adv', 'intj'], preposition: ['prep'], pronoun: ['pron'], determiner: ['det'], conjunction: ['conj'], number: ['num'] };
function senseOf(word, source, pos, number, where) {
  const entry = entries[word];
  if (!entry) return { en: source.definition, vi: source.vi };
  const group = entry.groups.find(item => ENTRY_POS[pos]?.includes(item.pos));
  if (!group) { fail(`${where}: "${word}" has no ${pos} use in its extended entry`); return { en: source.definition, vi: source.vi }; }
  const senses = group.senses.map((sense, index) => group.main && index === 0 ? { en: source.definition, vi: source.vi } : { en: sense.definition, vi: sense.vi.join(', ') });
  if (!Number.isInteger(number) || number < 1 || number > senses.length) { fail(`${where}: "${word}" ${pos} has no sense ${number}`); return senses[0]; }
  return senses[number - 1];
}

const files = (await readdir(listDir)).filter(name => /^unit-sets-\d+\.txt$/.test(name)).sort();
const units = [];
const seen = new Map();
for (const file of files) {
  const lines = (await readFile(new URL(file, listDir), 'utf8')).split(/\r?\n/);
  let unit = null;
  lines.forEach((raw, index) => {
    const line = raw.trim();
    const where = `${file}:${index + 1}`;
    if (!line || line.startsWith('# ')) return;
    if (line.startsWith('## ')) {
      const [number, cefr, en, vi, es] = line.slice(3).split('|').map(cell => cell.trim());
      unit = { unit: Number(number), cefr, title: { en, vi, es }, words: [] };
      if (!Number.isInteger(unit.unit) || !['A1', 'A2'].includes(cefr) || !en || !vi || !es) fail(`${where}: bad unit header`);
      units.push(unit);
      return;
    }
    const cells = line.split('|').map(cell => cell.trim());
    if (!unit || (cells.length !== 4 && cells.length !== 5)) return fail(`${where}: expected "word | part of speech | Spanish | example [| sense]"`);
    const [word, pos, es, example, senseCell] = cells;
    const source = levels[word];
    if (!source) return fail(`${where}: "${word}" is not in the general word sets`);
    if (!UNIT_LEVELS.includes(source.level)) return fail(`${where}: "${word}" is ${source.level}; units take A1–A2 words (B1 as stretch)`);
    if (seen.has(word)) return fail(`${where}: "${word}" is already in unit ${seen.get(word)}`);
    seen.set(word, unit.unit);
    if (!parts.has(pos)) fail(`${where}: unknown part of speech "${pos}"`);
    if (!es || es === '—' || !example || example === '—') fail(`${where}: "${word}" needs a Spanish meaning and an example`);
    const tokens = example.toLowerCase().match(/[a-z']+/g) ?? [];
    const stem = word.slice(0, Math.max(3, word.length - 2));
    const forms = irregular[word] ?? [];
    if (!tokens.some(token => token.startsWith(stem) || forms.includes(token))) fail(`${where}: the example does not use "${word}"`);
    if (!/^[A-Z].*[.?!]$/.test(example)) fail(`${where}: the example must be a full sentence`);
    const sense = senseOf(word, source, pos, senseCell ? Number(senseCell) : 1, where);
    unit.words.push({ word, pos, ipa: source.ipa, ...(source.ipaAi ? { ipaAi: true } : {}), level: source.level, rank: source.rank, en: sense.en, vi: sense.vi, es, example });
  });
}

units.sort((a, b) => a.unit - b.unit);
units.forEach((unit, index) => {
  if (unit.unit !== index + 1) fail(`unit ${index + 1} is missing (found ${unit.unit})`);
  if (unit.words.length < 25 || unit.words.length > 40) fail(`unit ${unit.unit} has ${unit.words.length} words (25–40 expected)`);
});
if (units.length !== 28 && check) fail(`expected 28 units, found ${units.length}`);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
const words = units.flatMap(unit => unit.words);
const summary = { units: units.length, words: words.length, byLevel: Object.fromEntries(UNIT_LEVELS.map(level => [level, words.filter(w => w.level === level).length])) };
console.log(JSON.stringify(summary));
if (!check) await writeFile(new URL('units.json', dataDir), `${JSON.stringify({ source: 'ngsl', license: 'CC BY-SA 4.0', summary, units }, null, 1)}\n`);
