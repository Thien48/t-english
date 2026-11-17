// Appends user-selected characters that are missing from catalog-source.json without rebuilding
// existing records (a full re-import would drop the example enrichment). Explicit editorial step only.
// Usage: node scripts/append-japanese-kanji.mjs [--inspect]
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { alignReadingExample } from '../src/features/japanese/source-alignment.ts';

const dataDir = new URL('../src/features/japanese/data/', import.meta.url);
const cacheDir = new URL('../test-results/kanji-append/', import.meta.url);
const digest = text => createHash('sha256').update(text).digest('hex');
const snapshot = JSON.parse(await readFile(new URL('catalog-source.json', dataDir), 'utf8'));
const groups = JSON.parse(await readFile(new URL('n5-study-groups.json', dataDir), 'utf8'));
const characters = groups.flatMap(group => group.kanji);
if (new Set(characters).size !== characters.length) throw Error('Duplicate study-group character');
const existing = new Set(snapshot.records.map(record => record.source.character));
const additions = characters.filter(character => !existing.has(character));
if (snapshot.records.some((record, index) => record.source.character !== characters[index])) throw Error('Existing record order must stay a prefix of the study groups');

await mkdir(cacheDir, { recursive: true });
const pinned = new Map(snapshot.files.map(file => [file.path, file.sha256]));
async function source(path) {
  const file = new URL(path.replaceAll('/', '_'), cacheDir);
  let text;
  try { text = await readFile(file, 'utf8'); } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const response = await fetch(`https://raw.githubusercontent.com/evanclan/OpenJLPT/${snapshot.revision}/${path}`, { signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw Error(`${path}: HTTP ${response.status}`);
    text = await response.text(); await writeFile(file, text);
  }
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
      for (const sentence of word.examples ?? []) {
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
snapshot.catalogCount = characters.length;
snapshot.membershipSource = `${snapshot.membershipSource}; group 21 added from the user's Minna no Nihongo lesson material, 2026-11-17`;
snapshot.appendedAt = new Date().toISOString();
await writeFile(new URL('catalog-source.json', dataDir), JSON.stringify(snapshot, null, 2) + '\n');
console.log(`Appended ${records.length} characters with ${records.reduce((n, record) => n + record.examples.length, 0)} aligned examples`);
