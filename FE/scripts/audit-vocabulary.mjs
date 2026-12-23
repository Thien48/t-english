// Read-only audit of the word sets (phase 0 of the vocabulary enrichment): which words lack which information.
// It changes nothing and calls no model. The numbers it prints are the baseline a later AI pass must beat.
//
// Usage (from FE/): node scripts/audit-vocabulary.mjs [--json <file>] [--samples <n>]
//   --json     also writes every flagged word with its gaps to <file> (outside the repo is fine)
//   --samples  words shown per gap in the console (default 5)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { forms, tokens } from './word-examples-lib.mjs';

const data = new URL('../src/features/word-sets/data/', import.meta.url);
const read = path => JSON.parse(readFileSync(fileURLToPath(new URL(path, data)), 'utf8'));
const argValue = name => { const at = process.argv.indexOf(name); return at >= 0 ? process.argv[at + 1] : undefined; };
const samples = Number(argValue('--samples') ?? 5);
const jsonPath = argValue('--json');

const cefrIndex = level => ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(String(level ?? '').slice(0, 2).toUpperCase());
const levels = read('levels.json');

// Every gap has an id, a label, and whether a word without it is a problem (`info` gaps are normal: most words have no antonym).
const gaps = [
  ['noIpa', 'no IPA'], ['ipaAi', 'IPA written for this project (not Britfone)', 'info'],
  ['noVi', 'no Vietnamese meaning'], ['noDefinition', 'no English definition'],
  ['noExample', 'no example sentence'], ['exampleNoVi', 'example has no Vietnamese translation'],
  ['exampleLacksWord', 'example has no recognisable form of the word (irregular forms may be false alarms)'],
  ['exampleLong', 'example longer than 16 words'],
  ['noEntry', 'no extended entry'], ['noSynonyms', 'no synonyms'], ['noAntonyms', 'no antonyms', 'info'],
  ['noFamily', 'no word family'], ['noCollocations', 'no collocations'],
  ['posMissingInEntry', "entry has no group for the row's part of speech"],
  ['synonymHarder', 'a synonym is a harder CEFR level than the word'],
  ['selfReference', 'a synonym, antonym or family member is the word itself'],
  ['synonymIsAntonym', 'the same word is listed as synonym and antonym'],
];

const rows = [];
const cefrOf = new Map();
for (const level of levels) {
  const file = read(`${level.id}.json`);
  const entries = read(`entries/${level.id}.json`);
  for (const topic of file.topics) for (const set of topic.sets) for (const word of set.words) {
    const cefr = word.cefr ?? file.cefr;
    cefrOf.set(word.word.toLowerCase(), Math.min(cefrOf.get(word.word.toLowerCase()) ?? 9, cefrIndex(cefr)));
    rows.push({ level: level.id, set: set.id, word, cefr, entry: entries[word.word.toLowerCase()] });
  }
}

const flagsOf = ({ word, entry, cefr }) => {
  const flags = new Set();
  const key = word.word.toLowerCase();
  if (!word.ipa) flags.add('noIpa');
  if (word.ipaAi) flags.add('ipaAi');
  if (!word.vi?.trim()) flags.add('noVi');
  if (!word.definition?.trim()) flags.add('noDefinition');
  const example = word.example;
  if (!example) flags.add('noExample');
  else {
    if (!example.vi) flags.add('exampleNoVi');
    const found = tokens(example.en);
    if (!forms(key).some(form => found.includes(form)) && !key.includes(' ')) flags.add('exampleLacksWord');
    if (example.en.split(/\s+/).length > 16) flags.add('exampleLong');
  }
  if (!entry) { flags.add('noEntry'); return flags; }
  const groups = entry.groups ?? [];
  const synonyms = groups.flatMap(group => group.synonyms ?? []);
  const antonyms = groups.flatMap(group => group.antonyms ?? []);
  if (!synonyms.length) flags.add('noSynonyms');
  if (!antonyms.length) flags.add('noAntonyms');
  if (!entry.family?.length) flags.add('noFamily');
  if (!groups.some(group => group.collocations?.length)) flags.add('noCollocations');
  if (word.pos && !groups.some(group => group.pos === word.pos)) flags.add('posMissingInEntry');
  const own = cefrIndex(cefr);
  if (own >= 0 && synonyms.some(synonym => (cefrOf.get(synonym.toLowerCase()) ?? -1) > own)) flags.add('synonymHarder');
  if ([...synonyms, ...antonyms, ...(entry.family ?? [])].some(other => other.toLowerCase() === key)) flags.add('selfReference');
  if (synonyms.some(synonym => antonyms.includes(synonym))) flags.add('synonymIsAntonym');
  return flags;
};

for (const row of rows) row.flags = flagsOf(row);

const pct = (count, total) => total ? `${((100 * count) / total).toFixed(1)}%`.padStart(6) : '   n/a';
const unique = new Set(rows.map(row => row.word.word.toLowerCase()));
console.log(`Word rows: ${rows.length}   unique words: ${unique.size}   levels: ${levels.map(level => level.id).join(', ')}\n`);

const ids = levels.map(level => level.id);
console.log(`${'gap'.padEnd(18)}${'all'.padStart(7)}${ids.map(id => id.padStart(8)).join('')}   (count / share of rows)`);
for (const [id, , kind] of gaps) {
  const counts = ids.map(level => rows.filter(row => row.level === level && row.flags.has(id)).length);
  const all = counts.reduce((sum, count) => sum + count, 0);
  console.log(`${id.padEnd(18)}${String(all).padStart(7)}${counts.map(count => String(count).padStart(8)).join('')}   ${pct(all, rows.length)}${kind === 'info' ? '  (info)' : ''}`);
}
console.log(`\n${'rows per level'.padEnd(18)}${String(rows.length).padStart(7)}${ids.map(id => String(rows.filter(row => row.level === id).length).padStart(8)).join('')}\n`);

for (const [id, label, kind] of gaps) {
  const hit = rows.filter(row => row.flags.has(id));
  if (!hit.length || kind === 'info') continue;
  console.log(`- ${label} [${id}]: ${hit.length}. e.g. ${hit.slice(0, samples).map(row => row.word.word).join(', ')}`);
}

// Function words (pronouns, prepositions...) rarely have synonyms, a family or collocations, so a raw count overstates the gap.
const posIds = [...new Set(rows.map(row => row.word.pos ?? '?'))].sort();
console.log(`\nBy part of speech (gap count / rows of that part of speech):`);
console.log(`${'pos'.padEnd(8)}${'rows'.padStart(6)}${'noSyn'.padStart(14)}${'noFamily'.padStart(14)}${'noColloc'.padStart(14)}`);
for (const pos of posIds) {
  const own = rows.filter(row => (row.word.pos ?? '?') === pos);
  const cell = id => { const count = own.filter(row => row.flags.has(id)).length; return `${count} ${pct(count, own.length).trim()}`.padStart(14); };
  console.log(`${pos.padEnd(8)}${String(own.length).padStart(6)}${cell('noSynonyms')}${cell('noFamily')}${cell('noCollocations')}`);
}

const problem = new Set(gaps.filter(gap => gap[2] !== 'info').map(gap => gap[0]));
const clean = rows.filter(row => ![...row.flags].some(flag => problem.has(flag))).length;
console.log(`\nRows with no problem flag: ${clean} of ${rows.length} (${pct(clean, rows.length).trim()})`);

if (jsonPath) {
  const flagged = rows.filter(row => [...row.flags].some(flag => problem.has(flag)))
    .map(row => ({ level: row.level, set: row.set, word: row.word.word, flags: [...row.flags].filter(flag => problem.has(flag)) }));
  writeFileSync(jsonPath, `${JSON.stringify({ rows: rows.length, flagged }, null, 1)}\n`);
  console.log(`Wrote ${flagged.length} flagged words to ${jsonPath}`);
}
