// JPN-018: add {漢字|よみ} furigana to the Riki N5 grammar data (patterns, notes, examples) with kuromoji.
// Usage: node scripts/add-riki-furigana.mjs [--apply]   (dry run prints every kanji/reading pair for review)
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const kuromoji = require('kuromoji');
const file = fileURLToPath(new URL('../src/features/japanese/data/riki-n5-grammar.json', import.meta.url));
const dicPath = fileURLToPath(new URL('../node_modules/kuromoji/dict', import.meta.url));
const HAN = /[一-鿿々]/;
const hira = text => text.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
// Readings kuromoji gets wrong in this course's sentences; applied to the surface before alignment.
const OVERRIDES = { '何で': 'なんで', '一人': 'ひとり', '二人': 'ふたり', '三人': 'さんにん', '何人': 'なんにん', '今日': 'きょう', '明日': 'あした', '昨日': 'きのう', '今朝': 'けさ', '今年': 'ことし', '大人': 'おとな', '一日': 'いちにち', '二十歳': 'はたち', '上手': 'じょうず', '下手': 'へた', '時計': 'とけい', '眼鏡': 'めがね', '果物': 'くだもの', '部屋': 'へや', '一番': 'いちばん' };

/** Split one token into plain kana and {kanji|reading} parts by matching its kana skeleton against the reading. */
function annotate(surface, reading, pairs) {
  if (!HAN.test(surface) || !reading) return surface;
  const parts = surface.match(/[一-鿿々]+|[^一-鿿々]+/g);
  const pattern = new RegExp('^' + parts.map(part => HAN.test(part) ? '(.+?)' : `(${hira(part).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`).join('') + '$');
  const match = pattern.exec(hira(reading));
  if (!match) { const out = `{${surface}|${hira(reading)}}`; pairs.push([surface, hira(reading), 'whole']); return out; }
  return parts.map((part, index) => { if (!HAN.test(part)) return part; pairs.push([part, match[index + 1]]); return `{${part}|${match[index + 1]}}`; }).join('');
}

function furigana(tokenizer, text, pairs) {
  if (text.includes('{') || !HAN.test(text)) return text;
  // Only Japanese runs are tokenized, so Vietnamese notes keep their text.
  return text.replace(/[぀-ヿ一-鿿々ー〜～]+/g, run => {
    if (!HAN.test(run)) return run;
    let out = '';
    const tokens = tokenizer.tokenize(run);
    for (let i = 0; i < tokens.length; i++) {
      const pair = tokens[i].surface_form + (tokens[i + 1]?.surface_form ?? '');
      if (OVERRIDES[pair]) { out += `{${pair}|${OVERRIDES[pair]}}`; pairs.push([pair, OVERRIDES[pair], 'override']); i++; continue; }
      const token = tokens[i];
      const reading = OVERRIDES[token.surface_form] ?? (token.reading === '*' ? undefined : token.reading);
      out += annotate(token.surface_form, reading, pairs);
    }
    return out;
  });
}

kuromoji.builder({ dicPath }).build((error, tokenizer) => {
  if (error) throw error;
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const pairs = [];
  for (const lesson of data.lessons) for (const point of lesson.points) {
    point.pattern = furigana(tokenizer, point.pattern, pairs);
    point.notes = point.notes.map(note => furigana(tokenizer, note, pairs));
    for (const example of point.examples) example.japanese = furigana(tokenizer, example.japanese, pairs);
  }
  const unique = [...new Map(pairs.map(pair => [pair.slice(0, 2).join('|'), pair])).values()].sort((a, b) => a[0].localeCompare(b[0], 'ja'));
  console.log(unique.map(pair => pair.join(' ')).join('\n'));
  console.error(`${unique.length} distinct pairs`);
  if (process.argv.includes('--apply')) writeFileSync(file, JSON.stringify(data, null, 1) + '\n');
});
