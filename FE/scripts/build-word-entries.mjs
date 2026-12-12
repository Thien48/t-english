#!/usr/bin/env node
// VOCAB-015: builds the extended word entries (per part of speech) shown in an expanded word-set row.
// Inputs: scripts/word-lists/entries/<level>.txt (meanings, definitions and examples) and entries/<level>-relations.txt
//         (synonyms, antonyms, collocations, word family), both written for this project and awaiting review.
// Output: src/features/word-sets/data/entries/<level>.json, loaded only when a row is expanded.
// Usage: node scripts/build-word-entries.mjs <level> [--check] [--apply-fixes]
//   --apply-fixes  writes a main line's Vietnamese meaning and definition back to topics/<level>.txt and source/ngsl.csv or nawl.csv (tsl.csv for toeic)
//                  (a row whose meaning and definition were different parts of speech) and logs them in entries/pos-fixes.txt.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const lists = path.join(here, 'word-lists');
const dataDir = path.join(here, '../src/features/word-sets/data');
const level = process.argv[2];
const check = process.argv.includes('--check');
const applyFixes = process.argv.includes('--apply-fixes');
if (!/^(a1|a2|b1|b2|c1|c2|toeic)$/.test(level ?? '')) { console.error('usage: build-word-entries.mjs <level> [--check] [--apply-fixes]'); process.exit(2); }

export const POS = ['noun', 'verb', 'adj', 'adv', 'pron', 'det', 'prep', 'conj', 'modal', 'intj', 'num'];
// Forms the regular-inflection check cannot derive.
const IRREGULAR = {
  light: ['lit'], feed: ['fed'], bear: ['bore', 'born'], fly: ['flew', 'flown'], ride: ['rode', 'ridden'], fight: ['fought'],
  dream: ['dreamt'], wind: ['wound'], hold: ['held'], buy: ['bought'], sell: ['sold'], pay: ['paid'], hide: ['hid', 'hidden'],
  spend: ['spent'], tooth: ['teeth'], leave: ['left'], set: ['set'], cut: ['cut'], put: ['put'], hurt: ['hurt'], read: ['read'], win: ['won'],
};

const errors = [];
const readText = file => fs.readFileSync(file, 'utf8');
const levelData = JSON.parse(readText(path.join(dataDir, `${level}.json`)));
const rows = new Map();
for (const topic of levelData.topics) for (const set of topic.sets) for (const w of set.words) rows.set(w.word, w);

function forms(word) {
  const w = word.toLowerCase();
  const stem = w.endsWith('e') ? w.slice(0, -1) : w;
  const set = new Set([w, `${w}s`, `${w}es`, `${w}ed`, `${w}d`, `${w}ing`, `${stem}ing`, `${w}er`, `${w}est`, `${w}r`, `${w}st`, `${w}'s`]);
  if (/[^aeiou]y$/.test(w)) for (const end of ['ies', 'ied', 'ier', 'iest']) set.add(w.slice(0, -1) + end);
  if (/[^aeiou][aeiou][bdgklmnprt]$/.test(w)) for (const end of ['ed', 'ing', 'er', 'est']) set.add(w + w.at(-1) + end);
  if (w.endsWith('f')) set.add(`${w.slice(0, -1)}ves`);
  if (w.endsWith('fe')) set.add(`${w.slice(0, -2)}ves`);
  for (const x of IRREGULAR[w] ?? []) set.add(x);
  return set;
}
const hasForm = (sentence, word) => {
  const tokens = sentence.toLowerCase().replace(/[^a-z' -]/g, ' ').split(/[\s-]+/).map(t => t.replace(/^'+|'+$/g, ''));
  const f = forms(word);
  return tokens.some(t => f.has(t));
};

// entries/<level>.txt
const entryFile = path.join(lists, 'entries', `${level}.txt`);
const lines = readText(entryFile).split(/\r?\n/);
const parsed = new Map();
for (const [index, raw] of lines.entries()) {
  const line = raw.trim();
  if (!line || line.startsWith('#')) continue;
  const at = `${level}.txt:${index + 1}`;
  const cells = line.split('|');
  const [word, posCell] = cells;
  const main = posCell?.startsWith('*');
  const pos = main ? posCell.slice(1) : posCell;
  if (!rows.has(word)) { errors.push(`${at} "${word}" is not a ${level} word`); continue; }
  if (!POS.includes(pos)) { errors.push(`${at} unknown part of speech "${pos}"`); continue; }
  const item = parsed.get(word) ?? { main: null, more: [] };
  parsed.set(word, item);
  if (main) {
    if (item.main) errors.push(`${at} "${word}" has two main lines`);
    if (cells.length > 4) errors.push(`${at} a main line is word|*pos|vi|definition`);
    item.main = { pos, vi: cells[2]?.trim() ?? '', definition: cells[3]?.trim() ?? '' };
    continue;
  }
  if (cells.length !== 6) { errors.push(`${at} needs word|pos|vi|definition|example en|example vi`); continue; }
  const [, , vi, definition, en, exVi] = cells.map(c => c.trim());
  if (!vi || !definition || !en || !exVi) errors.push(`${at} empty field`);
  const words = en.split(/\s+/).length;
  if (words < 2 || words > 16) errors.push(`${at} example has ${words} words (2-16)`);
  if (!hasForm(en, word)) errors.push(`${at} example does not contain "${word}"`);
  item.more.push({ pos, vi: vi.split(/;\s*/).map(s => s.trim()).filter(Boolean), definition, example: { en, vi: exVi } });
}
for (const word of rows.keys()) if (!parsed.get(word)?.main) errors.push(`${word}: no main line`);

// Source fixes: a main line that restates the meaning or the definition corrects the row at its source.
const fixes = [];
for (const [word, item] of parsed) {
  if (!item.main) continue;
  const row = rows.get(word);
  if (item.main.vi && item.main.vi !== row.vi) fixes.push({ word, field: 'vi', from: row.vi, to: item.main.vi });
  if (item.main.definition && item.main.definition !== row.definition) fixes.push({ word, field: 'definition', from: row.definition, to: item.main.definition });
}
if (applyFixes && fixes.length && !errors.length) {
  const topicFile = path.join(lists, 'topics', `${level}.txt`);
  let topics = readText(topicFile);
  // A row's definition comes from the list its level is built from: TOEIC rows from TSL, the other levels from the first
  // of NGSL and NAWL that has the word. Writing a TOEIC fix to NGSL or NAWL would change the A1–C2 rows of that word.
  const csvFiles = (level === 'toeic' ? ['tsl.csv'] : ['ngsl.csv', 'nawl.csv']).map(name => path.join(lists, 'source', name));
  const csvs = csvFiles.map(readText);
  for (const fix of fixes) {
    if (fix.field === 'vi') {
      const re = new RegExp(`(^|;\\s*)${fix.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}=[^;\\r\\n]*`, 'm');
      if (!re.test(topics)) { errors.push(`fix: "${fix.word}" not found in topics/${level}.txt`); continue; }
      topics = topics.replace(re, (_, sep) => `${sep}${fix.word}=${fix.to.replace(/;\s*/g, ', ')}`);
    } else {
      const re = new RegExp(`^(${fix.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')},\\d+,).*$`, 'm');
      const at = csvs.findIndex(text => re.test(text));
      if (at < 0) { errors.push(`fix: "${fix.word}" not found in ${level === 'toeic' ? 'tsl.csv' : 'ngsl.csv or nawl.csv'}`); continue; }
      const cell = /[",]/.test(fix.to) ? `"${fix.to.replace(/"/g, '""')}"` : fix.to;
      csvs[at] = csvs[at].replace(re, (_, head) => head + cell);
    }
  }
  if (!errors.length) {
    fs.writeFileSync(topicFile, topics);
    csvFiles.forEach((file, index) => fs.writeFileSync(file, csvs[index]));
    const log = path.join(lists, 'entries', 'pos-fixes.txt');
    const head = fs.existsSync(log) ? readText(log) : '# VOCAB-015: rows whose Vietnamese meaning and definition were different parts of speech (or the meaning listed two).\n# level|word|field|old|new. Written for this project; awaiting review.\n';
    const known = new Set(head.split(/\r?\n/));
    const add = fixes.map(f => `${level}|${f.word}|${f.field}|${f.from}|${f.to}`).filter(l => !known.has(l));
    fs.writeFileSync(log, head + (add.length ? add.join('\n') + '\n' : ''));
    console.log(`applied ${fixes.length} source fixes; rebuild with build-word-sets.mjs`);
  }
}

// Synonyms, antonyms, collocations and word family: entries/<level>-relations.txt, written for this project.
// (The Wiktionary cache was tried as their source; its relations are not tied to the sense we teach and its phrases are
// rarely learner phrases, so it is kept only as a reference when writing them.)
const relFile = path.join(lists, 'entries', `${level}-relations.txt`);
const rel = new Map(); const fam = new Map();
const splitList = (cell, sep) => (cell ?? '').split(sep).map(s => s.trim()).filter(Boolean);
for (const [index, raw] of (fs.existsSync(relFile) ? readText(relFile).split(/\r?\n/) : []).entries()) {
  const line = raw.trim();
  if (!line || line.startsWith('#')) continue;
  const at = `${level}-relations.txt:${index + 1}`;
  const cells = line.split('|');
  const [word, kind] = cells;
  if (!parsed.has(word)) { errors.push(`${at} "${word}" has no entry`); continue; }
  if (kind === '~') {
    if (cells.length !== 3) { errors.push(`${at} needs word|~|family`); continue; }
    if (fam.has(word)) errors.push(`${at} "${word}" has two family lines`);
    fam.set(word, splitList(cells[2], ','));
    continue;
  }
  const pos = kind?.startsWith('+') ? kind.slice(1) : '';
  const item = parsed.get(word);
  if (!POS.includes(pos) || (item.main?.pos !== pos && !item.more.some(m => m.pos === pos))) { errors.push(`${at} "${word}" has no ${pos || kind} group`); continue; }
  if (cells.length !== 5) { errors.push(`${at} needs word|+pos|synonyms|antonyms|collocations`); continue; }
  const key = `${word}|${pos}`;
  if (rel.has(key)) errors.push(`${at} "${word}" ${pos} listed twice`);
  const value = { synonyms: splitList(cells[2], ','), antonyms: splitList(cells[3], ','), collocations: splitList(cells[4], ';') };
  for (const c of value.collocations) if (!hasForm(c, word)) errors.push(`${at} collocation "${c}" does not contain "${word}"`);
  for (const s of [...value.synonyms, ...value.antonyms]) if (s.toLowerCase() === word) errors.push(`${at} "${word}" lists itself`);
  rel.set(key, value);
}
function relations(word, pos) {
  const r = rel.get(`${word}|${pos}`);
  return r ? Object.fromEntries(Object.entries(r).filter(([, v]) => v.length)) : {};
}

const out = {};
for (const [word, item] of parsed) {
  if (!item.main) continue;
  const groups = [];
  const byPos = new Map();
  const mainRow = rows.get(word);
  const mainVi = (item.main.vi || mainRow.vi).split(/[;,]\s*/).map(s => s.trim()).filter(Boolean);
  const mainGroup = { pos: item.main.pos, main: true, senses: [{ vi: mainVi }], ...relations(word, item.main.pos) };
  groups.push(mainGroup); byPos.set(item.main.pos, mainGroup);
  for (const more of item.more) {
    let group = byPos.get(more.pos);
    if (!group) { group = { pos: more.pos, senses: [], ...relations(word, more.pos) }; groups.push(group); byPos.set(more.pos, group); }
    group.senses.push({ vi: more.vi, definition: more.definition, example: more.example });
  }
  const entry = { groups };
  if (fam.get(word)?.length) entry.family = fam.get(word);
  out[word] = entry;
}

if (errors.length) { console.error(errors.slice(0, 60).join('\n')); console.error(`${errors.length} problem(s)`); process.exit(1); }
const target = path.join(dataDir, 'entries', `${level}.json`);
const json = JSON.stringify(out) + '\n';
if (check) {
  if (fixes.length) { console.error(`${fixes.length} source fix(es) not applied: run with --apply-fixes`); process.exit(1); }
  if (!fs.existsSync(target) || readText(target) !== json) { console.error(`${path.relative(process.cwd(), target)} is out of date`); process.exit(1); }
  console.log(`${level}: ${Object.keys(out).length} entries up to date`);
} else {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, json);
  const senses = Object.values(out).reduce((n, e) => n + e.groups.reduce((m, g) => m + g.senses.length, 0), 0);
  console.log(`${level}: ${Object.keys(out).length} entries, ${senses} senses, ${fixes.length} source fixes pending${applyFixes ? ' (applied)' : ''}`);
}
