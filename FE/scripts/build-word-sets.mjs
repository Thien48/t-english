// Builds the A1–C2 and TOEIC word sets from the NGSL/NAWL/TSL source lists, the CEFR level table and the topic files.
// CONTENT-010: a general word's level is its CEFR-J/Octanove level (source/cefr-levels.tsv); words the table does not list
// keep their NGSL/NAWL frequency band (cefrBand: true). Every word of a level must appear in exactly one of its topics.
// Usage: node scripts/build-word-sets.mjs [--check]   (--check validates without writing)
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const root = new URL('./word-lists/', import.meta.url);
const outDir = new URL('../src/features/word-sets/data/', import.meta.url);
const check = process.argv.includes('--check');

const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(cefr => ({ id: cefr.toLowerCase(), cefr, list: 'general' }))
  .concat({ id: 'toeic', cefr: 'TOEIC', list: 'tsl' });
// Fallback for words the CEFR table does not list: the frequency bands used before CONTENT-010.
const bands = { ngsl: [[500, 'A1'], [1200, 'A2'], [2000, 'B1'], [2809, 'B2']], nawl: [[480, 'C1'], [957, 'C2']] };
const bandOf = entry => bands[entry.list].find(([to]) => entry.rank <= to)?.[1];
const CEFR_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const MAX_SET = 20;

function parseCsv(text) {
  return text.trim().split(/\r?\n/).slice(1).map(line => {
    const cells = []; let cell = ''; let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && quoted && line[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = !quoted;
      else if (ch === ',' && !quoted) { cells.push(cell); cell = ''; }
      else cell += ch;
    }
    cells.push(cell);
    return { word: cells[0], rank: Number(cells[1]), definition: cells[2] };
  });
}

function parseTopics(text, file) {
  const topics = []; const errors = [];
  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (line.startsWith('@')) {
      const [id, vi, en] = line.slice(1).split('|').map(part => part.trim());
      if (!id || !vi || !en) errors.push(`${file}:${index + 1} topic header needs id | vi | en`);
      topics.push({ id, titleVi: vi, titleEn: en, items: [] });
      continue;
    }
    if (!topics.length) { errors.push(`${file}:${index + 1} words before the first topic`); continue; }
    for (const item of line.split(';').map(part => part.trim()).filter(Boolean)) {
      const at = item.indexOf('=');
      const word = item.slice(0, at).trim().toLowerCase(); const vi = item.slice(at + 1).trim();
      if (at < 1 || !vi) errors.push(`${file}:${index + 1} bad item "${item}"`);
      else topics.at(-1).items.push({ word, vi });
    }
  }
  return { topics, errors };
}

// Balanced chunks of at most MAX_SET words (27 words → 14 + 13, not 20 + 7).
function chunk(items) {
  const count = Math.ceil(items.length / MAX_SET); const size = Math.ceil(items.length / count);
  return Array.from({ length: count }, (_, index) => items.slice(index * size, (index + 1) * size)).filter(part => part.length);
}

import { britfoneToIpa } from './word-lists/britfone-ipa.mjs';

function parseTsv(text) {
  return new Map(text.split(/\r?\n/).filter(line => line && !line.startsWith('#')).map(line => { const [word, ipa] = line.split('\t'); return [word, ipa]; }));
}
const britfone = parseTsv(await readFile(new URL('source/ipa-britfone.tsv', root), 'utf8'));
const ipaExtra = parseTsv(await readFile(new URL('source/ipa-extra.tsv', root), 'utf8'));
// CONTENT-009: reviewed corrections (word, IPA, reason with reference) win over Britfone and the AI-written extras.
const ipaOverrides = parseTsv(await readFile(new URL('source/ipa-overrides.tsv', root), 'utf8'));
const ipaOf = word => ipaOverrides.has(word) ? { ipa: ipaOverrides.get(word) }
  : britfone.has(word) ? { ipa: britfoneToIpa(britfone.get(word)) } : ipaExtra.has(word) ? { ipa: ipaExtra.get(word), ipaAi: true } : null;

// Examples are added by later steps (add-word-examples.mjs from Tatoeba exports, apply-word-example-replacements.mjs).
// A rebuild keeps the examples already in the level file, so fixing a definition or an IPA value needs no Tatoeba export.
// Examples are kept per list (general A1–C2 or TOEIC), so a word that changes level keeps its example.
async function existingExamples(ids) {
  const examples = new Map();
  for (const id of ids) {
    try {
      const level = JSON.parse(await readFile(new URL(`${id}.json`, outDir), 'utf8'));
      for (const topic of level.topics) for (const set of topic.sets) for (const word of set.words) if (word.example) examples.set(word.word, word.example);
    } catch { /* first build: no examples yet */ }
  }
  return examples;
}
const examplesByList = { general: await existingExamples(['a1', 'a2', 'b1', 'b2', 'c1', 'c2']), tsl: await existingExamples(['toeic']) };

// VOCAB-015: a word's main part of speech, from the first column pair of entries/<level>.txt (`word|*pos|...`).
async function mainPartsOfSpeech(id) {
  try {
    const text = await readFile(new URL(`entries/${id}.txt`, root), 'utf8');
    return new Map(text.split(/\r?\n/).filter(line => /^[^#|]+\|\*/.test(line)).map(line => { const [word, pos] = line.split('|'); return [word, pos.slice(1)]; }));
  } catch { return new Map(); }
}

const sources = {};
for (const list of ['ngsl', 'nawl', 'tsl']) sources[list] = parseCsv(await readFile(new URL(`source/${list}.csv`, root), 'utf8')).map(entry => ({ ...entry, list }));
const cefrTable = new Map((await readFile(new URL('source/cefr-levels.tsv', root), 'utf8')).split(/\r?\n/)
  .filter(line => line && !line.startsWith('#')).map(line => line.split('\t')).map(([word, cefr]) => [word, cefr]));
const general = [...sources.ngsl, ...sources.nawl].map(entry => cefrTable.has(entry.word)
  ? { ...entry, cefr: cefrTable.get(entry.word) } : { ...entry, cefr: bandOf(entry), cefrBand: true });
const tsl = sources.tsl.map(entry => cefrTable.has(entry.word) ? { ...entry, cefr: cefrTable.get(entry.word) } : entry);
// General words: NGSL before NAWL, then by rank. TOEIC words: by CEFR level (unlisted last), then by rank, so sets go easy to hard.
const listOrder = { ngsl: 0, nawl: 1, tsl: 2 };
const order = (a, b) => (a.list === 'tsl' ? (CEFR_ORDER.indexOf(a.cefr) + 1 || 9) - (CEFR_ORDER.indexOf(b.cefr) + 1 || 9) : 0)
  || listOrder[a.list] - listOrder[b.list] || a.rank - b.rank;

const problems = []; const index = []; const setIndex = [];
if (!check) await mkdir(outDir, { recursive: true });
for (const level of levels) {
  const band = level.list === 'tsl' ? tsl : general.filter(entry => entry.cefr === level.cefr);
  const byWord = new Map(band.map(entry => [entry.word, entry]));
  let text;
  try { text = await readFile(new URL(`topics/${level.id}.txt`, root), 'utf8'); } catch { problems.push(`${level.id}: topics/${level.id}.txt missing`); continue; }
  const { topics, errors } = parseTopics(text, `${level.id}.txt`);
  problems.push(...errors);
  const seen = new Map();
  for (const topic of topics) for (const item of topic.items) {
    if (!byWord.has(item.word)) problems.push(`${level.id}: "${item.word}" is not a ${level.cefr} word (topic ${topic.id})`);
    if (seen.has(item.word)) problems.push(`${level.id}: "${item.word}" repeated in ${seen.get(item.word)} and ${topic.id}`);
    seen.set(item.word, topic.id);
  }
  const missing = band.filter(entry => !seen.has(entry.word)).map(entry => entry.word);
  if (missing.length) problems.push(`${level.id}: ${missing.length} words without a topic: ${missing.join(' ')}`);
  const ids = topics.map(topic => topic.id);
  if (new Set(ids).size !== ids.length) problems.push(`${level.id}: duplicate topic id`);
  for (const topic of topics) if (topic.items.length < 4) problems.push(`${level.id}: topic ${topic.id} has fewer than 4 words`);
  const noIpa = band.filter(entry => !ipaOf(entry.word)).map(entry => entry.word);
  if (noIpa.length) problems.push(`${level.id}: ${noIpa.length} words without IPA: ${noIpa.join(' ')}`);

  const examples = examplesByList[level.list];
  const partOfSpeech = await mainPartsOfSpeech(level.id);
  const data = {
    id: level.id, cefr: level.cefr, list: level.list,
    topics: topics.map(topic => {
      const words = topic.items.filter(item => byWord.has(item.word)).map(item => ({ ...item, entry: byWord.get(item.word) })).sort((a, b) => order(a.entry, b.entry));
      return {
        id: topic.id, titleVi: topic.titleVi, titleEn: topic.titleEn,
        sets: chunk(words).map((part, number) => ({
          id: `${level.id}-${topic.id}-${number + 1}`,
          words: part.map(({ word, vi, entry }) => ({ word, ...ipaOf(word), ...(partOfSpeech.has(word) ? { pos: partOfSpeech.get(word) } : {}), vi, definition: entry.definition, rank: entry.rank,
            ...(entry.cefr ? { cefr: entry.cefr } : {}), ...(entry.cefrBand ? { cefrBand: true } : {}), ...(examples.has(word) ? { example: examples.get(word) } : {}) })),
        })),
      };
    }),
  };
  // Light index (no words) for pages that schedule sets, such as the TOEIC path.
  for (const topic of data.topics) topic.sets.forEach((set, number) => setIndex.push({ id: set.id, level: level.id, titleVi: topic.titleVi, titleEn: topic.titleEn, number: number + 1, words: set.words.length, preview: set.words.slice(0, 3).map(word => word.word) }));
  const wordCount = data.topics.reduce((sum, topic) => sum + topic.sets.reduce((total, set) => total + set.words.length, 0), 0);
  index.push({ id: level.id, cefr: level.cefr, list: level.list, words: wordCount, topics: data.topics.length, sets: data.topics.reduce((sum, topic) => sum + topic.sets.length, 0) });
  if (!check) await writeFile(new URL(`${level.id}.json`, outDir), JSON.stringify(data) + '\n');
}

if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; }
if (!check && !problems.length) {
  await writeFile(new URL('levels.json', outDir), JSON.stringify(index, null, 1) + '\n');
  await writeFile(new URL('sets.json', outDir), JSON.stringify(setIndex) + '\n');
}
console.log(index.map(level => `${level.id}: ${level.words} words, ${level.topics} topics, ${level.sets} sets`).join('\n'));
