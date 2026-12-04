// VOCAB-014: replace word-set examples that do not use the word in the sense of its definition.
//
// Usage (from FE/): node scripts/apply-word-example-replacements.mjs [--check]
//
// Reads scripts/word-lists/example-replacements.txt (one line per word: `level|word|reason|old Tatoeba id|en|vi`) and
// writes each sentence into the level file as { en, vi, original: true }. Reasons: S the old sentence used another
// sense or an idiom, V its linked Vietnamese translation was wrong, T it was unsuitable for learners. The replacement
// sentences are original, written for this project and approved by the
// project owner on 2026-12-04 (VOCAB-014-V2). Run it after add-word-examples.mjs, which
// writes Tatoeba sentences only. --check validates the list and the level files without writing.
import { readFile, writeFile } from 'node:fs/promises';
import { lineProblems } from './word-examples-lib.mjs';

const check = process.argv.includes('--check');
const dataDir = new URL('../src/features/word-sets/data/', import.meta.url);
const listFile = new URL('./word-lists/example-replacements.txt', import.meta.url);
const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2', 'toeic'];

const lines = (await readFile(listFile, 'utf8')).split(/\r?\n/).filter(line => line && !line.startsWith('#'));
const byLevel = new Map(LEVELS.map(id => [id, new Map()]));
const errors = [];
for (const [index, line] of lines.entries()) {
  const [level, word, reason, oldId, en, vi, ...rest] = line.split('|');
  const where = `line ${index + 1} (${level} ${word})`;
  if (rest.length || vi === undefined) { errors.push(`${where}: expected 6 fields`); continue; }
  if (!byLevel.has(level)) { errors.push(`${where}: unknown level`); continue; }
  if (byLevel.get(level).has(word)) { errors.push(`${where}: word listed twice`); continue; }
  for (const problem of lineProblems({ word, reason, en, vi })) errors.push(`${where}: ${problem}`);
  byLevel.get(level).set(word, { oldId, en, vi });
}

for (const id of LEVELS) {
  const file = new URL(`${id}.json`, dataDir);
  const level = JSON.parse(await readFile(file, 'utf8'));
  const wanted = byLevel.get(id);
  const seen = new Set();
  let replaced = 0, total = 0;
  for (const topic of level.topics) for (const set of topic.sets) {
    const sentences = new Set();
    for (const word of set.words) {
      total += 1;
      const fix = wanted.get(word.word);
      if (fix) {
        seen.add(word.word);
        if (fix.oldId !== '-' && word.example && !word.example.original && String(word.example.id) !== fix.oldId) errors.push(`${id} ${word.word}: the level file has Tatoeba #${word.example.id}, the list replaces #${fix.oldId}`);
        word.example = { en: fix.en, vi: fix.vi, original: true };
        replaced += 1;
      }
      if (word.example) {
        if (sentences.has(word.example.en)) errors.push(`${id} ${set.id}: "${word.example.en}" is used twice in one set`);
        sentences.add(word.example.en);
      }
    }
  }
  for (const word of wanted.keys()) if (!seen.has(word)) errors.push(`${id} ${word}: not in the level file`);
  console.log(`${id}: ${replaced}/${total} examples replaced with original sentences`);
  if (!check) await writeFile(file, JSON.stringify(level) + '\n');
}

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
