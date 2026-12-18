// JPN-018: appends the 14 kanji used by the Riki N5 "Kanji" part that had no catalog record (study group 9).
// Same editorial step as append-japanese-kanji.mjs, but the source files come from a directory of the pinned
// OpenJLPT revision (kanji_n5..n1.json, vocab_n5/n4.json; sha256 checked against the snapshot) and the new
// records are appended after the existing ones (the N4 records stay where they are).
// Usage: node scripts/append-japanese-kanji-riki.mjs <dir> [--inspect]
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { alignReadingExample } from '../src/features/japanese/source-alignment.ts';

const dataDir = new URL('../src/features/japanese/data/', import.meta.url);
const sourceDir = process.argv[2];
if (!sourceDir || sourceDir.startsWith('--')) throw Error('Pass the directory with the pinned OpenJLPT files');
const digest = text => createHash('sha256').update(text).digest('hex');
const snapshot = JSON.parse(await readFile(new URL('catalog-source.json', dataDir), 'utf8'));
const groups = JSON.parse(await readFile(new URL('n5-study-groups.json', dataDir), 'utf8'));
const characters = groups.flatMap(group => group.kanji);
if (new Set(characters).size !== characters.length) throw Error('Duplicate study-group character');
const RIKI_GROUP = 9;
// Tatoeba 122996 (meat with maggots) is not offered to learners; the 肉 sheet uses an authored sentence instead.
const skippedSentences = new Set([122996]);
const existing = new Set(snapshot.records.map(record => record.source.character));
const additions = groups.find(group => group.id === RIKI_GROUP).kanji.filter(character => !existing.has(character));
if (!additions.length) throw Error('Nothing to append');

const pinned = new Map(snapshot.files.map(file => [file.path, file.sha256]));
async function source(path) {
  const text = await readFile(`${sourceDir}/${path.replace('data/json/', '').replaceAll('/', '_')}`, 'utf8');
  // The pinned revision must reproduce the hashes recorded by the original import.
  if (pinned.get(path) !== digest(text)) throw Error(`${path}: hash differs from pinned snapshot`);
  return JSON.parse(text).map(item => ({ ...item, sourcePath: path }));
}
const kanji = (await Promise.all(['n5', 'n4', 'n3', 'n2', 'n1'].map(level => source(`data/json/kanji/${level}.json`)))).flat();
const words = (await Promise.all(['n5', 'n4'].map(level => source(`data/json/vocab/${level}.json`)))).flat();

const records = additions.map(character => {
  const item = kanji.find(entry => entry.character === character);
  if (!item) throw Error(`Missing source character ${character}`);
  const examples = [];
  for (const kind of ['On', 'Kun']) for (const reading of kind === 'On' ? item.onyomi : item.kunyomi) {
    let candidate = null;
    for (const word of words.filter(entry => entry.word.includes(character))) {
      for (const sentence of (word.examples ?? []).filter(item => !skippedSentences.has(item.tatoeba_id))) {
        const alignment = alignReadingExample(character, reading, word, sentence);
        if (alignment) { candidate = { kind, reading, word: word.word, wordReading: word.reading, dictionaryId: word.jmdict_id, sentence: sentence.ja, furigana: sentence.furigana, kana: alignment.kana, sentenceEn: sentence.en, sentenceId: sentence.tatoeba_id, sourcePath: word.sourcePath, targetStart: alignment.targetStart, targetEnd: alignment.targetEnd }; break; }
      }
      if (candidate) break;
    }
    if (candidate) examples.push(candidate);
  }
  return { source: { character, onyomi: item.onyomi, kunyomi: item.kunyomi, meanings: item.meanings, level: item.level, sourcePath: item.sourcePath }, groupId: groups.find(group => group.kanji.includes(character)).id, examples };
});

if (process.argv.includes('--inspect')) {
  console.log(JSON.stringify(records.map(record => ({ ...record.source, examples: record.examples.map(example => ({ kind: example.kind, reading: example.reading, word: example.word, id: example.sentenceId, ja: example.sentence, en: example.sentenceEn })) })), null, 1));
  process.exit(0);
}
const translations = JSON.parse(await readFile(new URL('catalog-translations.json', dataDir), 'utf8'));
for (const record of records) {
  record.meaningVi = translations.meanings[record.source.character];
  if (!record.meaningVi?.trim()) throw Error(`Missing meaning translation ${record.source.character}`);
  record.review_status = 'ai-generated';
  for (const example of record.examples) {
    example.translation = translations.sentences[example.sentenceId];
    if (!example.translation?.trim()) throw Error(`Missing sentence translation ${example.sentenceId}`);
    example.review_status = 'source';
    example.translation_review_status = 'ai-generated';
  }
}
snapshot.records.push(...records);
snapshot.catalogCount = snapshot.records.length;
snapshot.membershipSource = `${snapshot.membershipSource}; group 9 added from the user's Riki N5 kanji lesson sets, 2026-12-18`;
snapshot.appendedAt = new Date().toISOString();
await writeFile(new URL('catalog-source.json', dataDir), JSON.stringify(snapshot, null, 2) + '\n');
console.log(`Appended ${records.length} characters with ${records.reduce((n, record) => n + record.examples.length, 0)} aligned examples`);
