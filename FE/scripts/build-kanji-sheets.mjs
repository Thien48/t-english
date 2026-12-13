// Builds src/features/japanese/data/kanji-sheets.json: per-kanji study sheets with On/Kun columns.
// Inputs: the pinned catalog snapshot, OpenJLPT N5/N4 vocabulary (CC BY-SA 4.0) cached locally,
// and authored Vietnamese copy in data/kanji-sheet-vi.json (AI-generated, needs review).
// Usage: node scripts/build-kanji-sheets.mjs <dir-with-vocab-n5.json-and-vocab-n4.json> [--candidates out.json]
import { readFile, writeFile } from 'node:fs/promises';

const dataDir = new URL('../src/features/japanese/data/', import.meta.url);
const [vocabDir] = process.argv.slice(2).filter(arg => !arg.startsWith('--'));
if (!vocabDir) throw Error('Pass the directory containing vocab-n5.json and vocab-n4.json');
const candidatesFlag = process.argv.indexOf('--candidates');
const read = async url => JSON.parse(await readFile(url, 'utf8'));
const snapshot = await read(new URL('catalog-source.json', dataDir));
const vocab = [...await read(new URL(`file:///${vocabDir.replaceAll('\\', '/')}/vocab-n5.json`)), ...await read(new URL(`file:///${vocabDir.replaceAll('\\', '/')}/vocab-n4.json`))];
let authored = { hanViet: {}, words: {}, sentences: {}, extraWords: {}, excludeWords: {} };
try { authored = { ...authored, ...await read(new URL('kanji-sheet-vi.json', dataDir)) }; } catch { /* first pass: candidates only */ }

const hira = value => value.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const isKanji = c => /\p{Script=Han}|々/u.test(c);
const voiced = { か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご', さ: 'ざ', し: 'じ', す: 'ず', せ: 'ぜ', そ: 'ぞ', た: 'だ', ち: 'ぢ', つ: 'づ', て: 'で', と: 'ど', は: 'ば', ひ: 'び', ふ: 'ぶ', へ: 'べ', ほ: 'ぼ' };
const semi = { は: 'ぱ', ひ: 'ぴ', ふ: 'ぷ', へ: 'ぺ', ほ: 'ぽ' };
const readingsOf = new Map(snapshot.records.map(r => [r.source.character, [
  ...r.source.onyomi.map(reading => ({ kind: 'On', reading })),
  ...r.source.kunyomi.map(reading => ({ kind: 'Kun', reading })),
]]));

// Surface forms a reading can take inside a word: base, rendaku, handakuten and gemination.
function forms(reading) {
  const stem = hira(reading.replaceAll('-', '').split('.')[0]);
  const out = new Set([stem]);
  if (voiced[stem[0]]) out.add(voiced[stem[0]] + stem.slice(1));
  if (semi[stem[0]]) out.add(semi[stem[0]] + stem.slice(1));
  for (const form of [...out]) if (form.length > 1 && /[つちくき]$/.test(form)) out.add(form.slice(0, -1) + 'っ');
  return [...out];
}

// Assign each kanji of the word a slice of its reading. Catalog kanji must use a known reading;
// other kanji may take 1-4 kana. Returns the reading used by `target`, or null when irregular.
function segment(word, reading, target) {
  const kana = hira(reading);
  const solve = (i, j) => {
    if (i === word.length) return j === kana.length ? [] : null;
    const c = word[i];
    if (!isKanji(c)) return hira(c) === kana[j] ? solve(i + 1, j + 1) : null;
    const known = readingsOf.get(c);
    const options = known
      ? [...known.flatMap(r => forms(r.reading).map(f => ({ f, r }))),
        // Last resort: a kun stem with okurigana geminates before another kanji, as 切.る in 切手 (きって).
        ...known.filter(r => r.reading.includes('.') && isKanji(word[i + 1] ?? '')).map(r => ({ f: hira(r.reading.split('.')[0]) + 'っ', r }))]
      : [1, 2, 3, 4].map(n => ({ f: kana.slice(j, j + n), r: null }));
    for (const { f, r } of options) {
      if (!f || kana.slice(j, j + f.length) !== f) continue;
      const rest = solve(i + 1, j + f.length);
      if (rest) return [{ c, r }, ...rest];
    }
    return null;
  };
  const parts = solve(0, 0);
  return parts?.find(part => part.c === target)?.r ?? null;
}

const levelRank = word => (word.level === 'N5' ? 0 : 1);
const sheets = [];
const candidates = {};
for (const record of snapshot.records) {
  const k = record.source.character;
  const assigned = { On: [], Kun: [] };
  const special = [];
  const excluded = new Set(authored.excludeWords[k] ?? []);
  for (const word of vocab.filter(w => w.word.includes(k) && !w.word.includes('〜') && !excluded.has(w.word))) {
    const r = segment(word.word, word.reading, k);
    const entry = { word: word.word, reading: word.reading, level: word.level, en: word.meanings.slice(0, 2).join('; '), examples: word.examples ?? [] };
    if (r) assigned[r.kind].push({ ...entry, kanjiReading: r.reading });
    else if (word.word.length <= 3 && word.level === 'N5') special.push(entry);
  }
  // Authored extras go first so basic words such as 一月 (いちがつ) lead their column.
  for (const extra of (authored.extraWords[k] ?? []).toReversed()) assigned[extra.kind].unshift({ ...extra, level: 'N5', examples: [], authored: true });

  const column = kind => {
    const words = assigned[kind]
      .filter((w, i, all) => all.findIndex(o => o.word === w.word) === i)
      .sort((a, b) => Number(Boolean(b.authored)) - Number(Boolean(a.authored)) || levelRank(a) - levelRank(b) || a.word.length - b.word.length);
    const picked = [];
    const perReading = new Map();
    for (const w of words) {
      if (picked.length >= 4 || (perReading.get(w.kanjiReading) ?? 0) >= 2) continue;
      perReading.set(w.kanjiReading, (perReading.get(w.kanjiReading) ?? 0) + 1);
      picked.push(w);
    }
    const core = [...new Set(words.map(w => w.kanjiReading))];
    return { core, picked };
  };
  const on = column('On'), kun = column('Kun');
  const all = readingsOf.get(k);
  const rare = all.filter(r => !(r.kind === 'On' ? on.core : kun.core).includes(r.reading));
  candidates[k] = { on: on.picked.map(w => `${w.word}(${w.reading})[${w.kanjiReading}]${w.level}: ${w.en}`), kun: kun.picked.map(w => `${w.word}(${w.reading})[${w.kanjiReading}]${w.level}: ${w.en}`), special: special.slice(0, 3).map(w => `${w.word}(${w.reading}): ${w.en}`), rare: rare.map(r => r.reading) };

  // Example sentence per column: prefer the existing translated catalog example for a core reading,
  // then an authored translation for a picked word's Tatoeba sentence.
  const example = (kind, col) => {
    const existing = record.examples.find(e => e.kind === kind && col.core.includes(e.reading) && e.translation);
    if (existing) return { sentence: existing.sentence, furigana: existing.furigana, translation: existing.translation, tatoebaId: existing.sentenceId, translationReview: existing.translation_review_status };
    const original = authored.originalExamples?.[k]?.[kind.toLowerCase()];
    if (original) return { ...original, tatoebaId: null, translationReview: 'ai-generated', authored: true };
    const tatoeba = col.picked.flatMap(w => w.examples).filter(e => e.ja.includes(k) && e.furigana).sort((x, y) => x.ja.length - y.ja.length)[0];
    const translation = tatoeba && authored.sentences[tatoeba.tatoeba_id];
    return translation ? { sentence: tatoeba.ja, furigana: tatoeba.furigana, translation, tatoebaId: tatoeba.tatoeba_id, translationReview: 'ai-generated' } : null;
  };
  const words = col => col.picked.map(w => ({ word: w.word, reading: w.reading, kanjiReading: w.kanjiReading, meaningVi: authored.words[w.word] ?? '', level: w.level }));
  sheets.push({
    character: k,
    hanViet: authored.hanViet[k] ?? '',
    meaningVi: record.meaningVi,
    on: { readings: on.core, words: words(on), example: example('On', on) },
    kun: { readings: kun.core, words: words(kun), example: example('Kun', kun) },
    special: special.slice(0, 3).map(w => ({ word: w.word, reading: w.reading, meaningVi: authored.words[w.word] ?? '' })),
    rare: rare.map(r => ({ kind: r.kind, reading: r.reading })),
  });
}

if (candidatesFlag !== -1) {
  await writeFile(process.argv[candidatesFlag + 1], JSON.stringify(candidates, null, 1) + '\n');
  console.log('Wrote candidates for review');
} else {
  const missing = sheets.flatMap(s => [!s.hanViet && `${s.character}: hanViet`, ...[...s.on.words, ...s.kun.words, ...s.special].filter(w => !w.meaningVi).map(w => `${s.character}: ${w.word}`),
    ...['on', 'kun'].filter(kind => s[kind].words.length && !(s[kind].example?.furigana && s[kind].example?.translation)).map(kind => `${s.character}: ${kind} example`)].filter(Boolean));
  if (missing.length) throw Error(`Missing authored Vietnamese copy:\n${missing.join('\n')}`);
  await writeFile(new URL('kanji-sheets.json', dataDir), JSON.stringify({
    source: { name: 'OpenJLPT', license: 'CC BY-SA 4.0', revision: snapshot.revision, vocabulary: ['data/json/vocab/n5.json', 'data/json/vocab/n4.json'] },
    vietnamese: { review_status: 'ai-generated', note: 'Hán Việt, word meanings and new sentence translations are AI-generated and need human review.' },
    sheets,
  }) + '\n');
  console.log(`Wrote ${sheets.length} sheets`);
}
