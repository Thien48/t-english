#!/usr/bin/env node
// VOCAB-018: writes the Vietnamese glosses of word-lists/gloss-fixes.txt into topics/<level>.txt and, when a word's main
// line in entries/<level>.txt restates the meaning, into that line too (so build-word-entries.mjs sees no pending fix).
// Usage: node scripts/apply-gloss-fixes.mjs [--check]   (--check fails if any gloss is not applied yet)
// Rebuild afterwards: build-word-sets.mjs, build-word-entries.mjs <level> for each level, build-unit-word-sets.mjs,
// build-track-word-sets.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const lists = path.join(path.dirname(fileURLToPath(import.meta.url)), 'word-lists');
const check = process.argv.includes('--check');
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const errors = [];
const fixes = [];
for (const [index, raw] of fs.readFileSync(path.join(lists, 'gloss-fixes.txt'), 'utf8').split(/\r?\n/).entries()) {
  const line = raw.trim();
  if (!line || line.startsWith('#')) continue;
  const [level, word, vi, reason, ...rest] = line.split('|').map(cell => cell.trim());
  if (!/^(a1|a2|b1|b2|c1|c2|toeic)$/.test(level) || !word || !vi || !/^[BSA]+$/.test(reason ?? '') || rest.length || /[;|=]/.test(vi)) {
    errors.push(`gloss-fixes.txt:${index + 1} expected level|word|gloss|reason`); continue;
  }
  if (fixes.some(fix => fix.level === level && fix.word === word)) errors.push(`gloss-fixes.txt:${index + 1} "${word}" repeats`);
  fixes.push({ level, word, vi });
}

let pending = 0;
for (const level of [...new Set(fixes.map(fix => fix.level))]) {
  const topicFile = path.join(lists, 'topics', `${level}.txt`);
  const entryFile = path.join(lists, 'entries', `${level}.txt`);
  let topics = fs.readFileSync(topicFile, 'utf8');
  let entries = fs.readFileSync(entryFile, 'utf8');
  for (const { word, vi } of fixes.filter(fix => fix.level === level)) {
    const inTopics = new RegExp(`(^|;\\s*)${escape(word)}=([^;\\r\\n]*)`, 'gm');
    const found = [...topics.matchAll(inTopics)];
    if (found.length !== 1) { errors.push(`${level}: "${word}" found ${found.length} times in topics/${level}.txt`); continue; }
    if (found[0][2].trim() !== vi) { pending++; topics = topics.replace(inTopics, (_, sep) => `${sep}${word}=${vi}`); }
    // word|*pos|vi[|definition]: an empty vi keeps the row's meaning, a filled one must equal it.
    const main = new RegExp(`^(${escape(word)}\\|\\*[a-z]+\\|)([^|\\r\\n]*)`, 'm');
    const line = entries.match(main);
    if (!line) { errors.push(`${level}: "${word}" has no main line in entries/${level}.txt`); continue; }
    if (line[2].trim() && line[2].trim() !== vi) { pending++; entries = entries.replace(main, (_, head) => head + vi); }
  }
  if (!check && !errors.length) { fs.writeFileSync(topicFile, topics); fs.writeFileSync(entryFile, entries); }
}

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
if (check) {
  if (pending) { console.error(`${pending} gloss fix(es) not applied: run scripts/apply-gloss-fixes.mjs`); process.exit(1); }
  console.log(`${fixes.length} gloss fixes applied`);
} else console.log(`${fixes.length} gloss fixes, ${pending} change(s) written; rebuild the word sets and entries`);
