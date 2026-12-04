// VOCAB-013: add one Tatoeba example sentence per word to the word-set level files.
//
// Usage (from FE/): node scripts/add-word-examples.mjs --source <dir> [--check]
// <dir> holds the unpacked Tatoeba per-language exports (not committed):
//   eng_sentences.tsv, vie_sentences.tsv, eng-vie_links.tsv
//   https://downloads.tatoeba.org/exports/per_language/eng/eng_sentences.tsv.bz2
//   https://downloads.tatoeba.org/exports/per_language/vie/vie_sentences.tsv.bz2
//   https://downloads.tatoeba.org/exports/per_language/eng/eng-vie_links.tsv.bz2
// Run it after scripts/build-word-sets.mjs, which rewrites the level files without examples, and then run
// scripts/apply-word-example-replacements.mjs, which writes the reviewed original sentences (VOCAB-014).
// Words that already carry an original sentence ({ original: true }) are kept as they are.
// Tatoeba sentences are CC BY 2.0 FR; the ids are stored so each sentence links back to its source.
import { createReadStream } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { acceptableShape, forms, pickExample, tokens } from './word-examples-lib.mjs';

const args = process.argv.slice(2);
const source = args[args.indexOf('--source') + 1];
const check = args.includes('--check');
if (!args.includes('--source') || !source) { console.error('Usage: node scripts/add-word-examples.mjs --source <tatoeba-dir> [--check]'); process.exit(2); }

const dataDir = new URL('../src/features/word-sets/data/', import.meta.url);
const levels = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2', 'toeic'];
const data = Object.fromEntries(await Promise.all(levels.map(async id => [id, JSON.parse(await readFile(new URL(`${id}.json`, dataDir), 'utf8'))])));

// Only tokens that are forms of a target word are indexed, which keeps memory small.
const targets = new Set();
for (const level of Object.values(data)) for (const topic of level.topics) for (const set of topic.sets) for (const word of set.words) for (const form of forms(word.word)) targets.add(form);

async function* lines(file) {
  const reader = createInterface({ input: createReadStream(resolve(source, file), 'utf8'), crlfDelay: Infinity });
  for await (const line of reader) yield line.split('\t');
}

const vieText = new Map();
for await (const [id, , text] of lines('vie_sentences.tsv')) if (text) vieText.set(Number(id), text.trim());
const viFor = new Map();
for await (const [eng, vie] of lines('eng-vie_links.tsv')) {
  const engId = Number(eng); const vieId = Number(vie);
  if (vieText.has(vieId) && (!viFor.has(engId) || vieId < viFor.get(engId))) viFor.set(engId, vieId);
}

const index = new Map();
let accepted = 0;
for await (const [id, , raw] of lines('eng_sentences.tsv')) {
  const text = raw?.trim();
  if (!text || !acceptableShape(text)) continue;
  const sentenceTokens = tokens(text);
  const hits = [...new Set(sentenceTokens.filter(token => targets.has(token)))];
  if (!hits.length) continue;
  const viId = viFor.get(Number(id));
  const item = { id: Number(id), text, tokens: sentenceTokens, ...(viId ? { viId, viText: vieText.get(viId) } : {}) };
  for (const hit of hits) { const list = index.get(hit); if (list) list.push(item); else index.set(hit, [item]); }
  accepted += 1;
}
console.log(`Accepted ${accepted} English sentences; ${viFor.size} have a Vietnamese translation.`);

for (const id of levels) {
  const level = data[id];
  let total = 0; let found = 0; let withVi = 0;
  for (const topic of level.topics) for (const set of topic.sets) {
    const used = new Set();
    for (const word of set.words) {
      total += 1;
      if (word.example?.original) { found += 1; withVi += 1; continue; }
      delete word.example;
      const candidates = [...new Set(forms(word.word).flatMap(form => index.get(form) ?? []))];
      const example = pickExample(word.word, candidates, used);
      if (example) { word.example = example; found += 1; if (example.vi) withVi += 1; }
    }
  }
  console.log(`${id}: ${found}/${total} words with an example (${Math.round((found / total) * 100)}%), ${withVi} with Vietnamese`);
  if (!check) await writeFile(new URL(`${id}.json`, dataDir), JSON.stringify(level) + '\n');
}
