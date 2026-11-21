// Builds the A1–C2 and TOEIC word sets from the NGSL/NAWL/TSL source lists and the topic files.
// Every word in a level's band must appear in exactly one topic, so a missing or extra word fails the build.
// Usage: node scripts/build-word-sets.mjs [--check]   (--check validates without writing)
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const root = new URL('./word-lists/', import.meta.url);
const outDir = new URL('../src/features/word-sets/data/', import.meta.url);
const check = process.argv.includes('--check');

// CEFR levels are an estimate from frequency bands, not an official mapping (see word-lists/README.md).
const levels = [
  { id: 'a1', cefr: 'A1', list: 'ngsl', from: 1, to: 500 },
  { id: 'a2', cefr: 'A2', list: 'ngsl', from: 501, to: 1200 },
  { id: 'b1', cefr: 'B1', list: 'ngsl', from: 1201, to: 2000 },
  { id: 'b2', cefr: 'B2', list: 'ngsl', from: 2001, to: 2809 },
  { id: 'c1', cefr: 'C1', list: 'nawl', from: 1, to: 480 },
  { id: 'c2', cefr: 'C2', list: 'nawl', from: 481, to: 957 },
  { id: 'toeic', cefr: 'TOEIC', list: 'tsl', from: 1, to: 1250 },
];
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
const ipaOf = word => britfone.has(word) ? { ipa: britfoneToIpa(britfone.get(word)) } : ipaExtra.has(word) ? { ipa: ipaExtra.get(word), ipaAi: true } : null;

const sources = {};
for (const list of ['ngsl', 'nawl', 'tsl']) sources[list] = parseCsv(await readFile(new URL(`source/${list}.csv`, root), 'utf8'));

const problems = []; const index = []; const setIndex = [];
if (!check) await mkdir(outDir, { recursive: true });
for (const level of levels) {
  const band = sources[level.list].filter(entry => entry.rank >= level.from && entry.rank <= level.to);
  const byWord = new Map(band.map(entry => [entry.word, entry]));
  let text;
  try { text = await readFile(new URL(`topics/${level.id}.txt`, root), 'utf8'); } catch { problems.push(`${level.id}: topics/${level.id}.txt missing`); continue; }
  const { topics, errors } = parseTopics(text, `${level.id}.txt`);
  problems.push(...errors);
  const seen = new Map();
  for (const topic of topics) for (const item of topic.items) {
    if (!byWord.has(item.word)) problems.push(`${level.id}: "${item.word}" is not in ${level.list} ranks ${level.from}-${level.to} (topic ${topic.id})`);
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

  const data = {
    id: level.id, cefr: level.cefr, list: level.list, from: level.from, to: level.to,
    topics: topics.map(topic => {
      const words = topic.items.filter(item => byWord.has(item.word)).map(item => ({ ...item, entry: byWord.get(item.word) })).sort((a, b) => a.entry.rank - b.entry.rank);
      return {
        id: topic.id, titleVi: topic.titleVi, titleEn: topic.titleEn,
        sets: chunk(words).map((part, number) => ({
          id: `${level.id}-${topic.id}-${number + 1}`,
          words: part.map(({ word, vi, entry }) => ({ word, ...ipaOf(word), vi, definition: entry.definition, rank: entry.rank })),
        })),
      };
    }),
  };
  // Light index (no words) for pages that schedule sets, such as the TOEIC path.
  for (const topic of data.topics) topic.sets.forEach((set, number) => setIndex.push({ id: set.id, level: level.id, titleVi: topic.titleVi, titleEn: topic.titleEn, number: number + 1, words: set.words.length, preview: set.words.slice(0, 3).map(word => word.word) }));
  const wordCount = data.topics.reduce((sum, topic) => sum + topic.sets.reduce((total, set) => total + set.words.length, 0), 0);
  index.push({ id: level.id, cefr: level.cefr, list: level.list, from: level.from, to: level.to, words: wordCount, topics: data.topics.length, sets: data.topics.reduce((sum, topic) => sum + topic.sets.length, 0) });
  if (!check) await writeFile(new URL(`${level.id}.json`, outDir), JSON.stringify(data) + '\n');
}

if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; }
if (!check && !problems.length) {
  await writeFile(new URL('levels.json', outDir), JSON.stringify(index, null, 1) + '\n');
  await writeFile(new URL('sets.json', outDir), JSON.stringify(setIndex) + '\n');
}
console.log(index.map(level => `${level.id}: ${level.words} words, ${level.topics} topics, ${level.sets} sets`).join('\n'));
