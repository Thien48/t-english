import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { alignReadingExample } from '../src/features/japanese/source-alignment.ts';

// Explicit source refresh only; never run in the application or ordinary tests.
const revision = '0d1d3410bec90bd4098a7c72de820543cb4f707c';
const base = `https://raw.githubusercontent.com/evanclan/OpenJLPT/${revision}/`;
const directory = new URL('../src/features/japanese/data/', import.meta.url);
const groups = JSON.parse(await readFile(new URL('n5-study-groups.json', directory), 'utf8'));
const characters = groups.flatMap(group => group.kanji);
if (characters.length !== 97 || new Set(characters).size !== characters.length) throw new Error('Invalid user-selected catalog');
const paths = [
  ...['n5', 'n4', 'n3', 'n2', 'n1'].map(level => `data/json/kanji/${level}.json`),
  ...['n5', 'n4'].map(level => `data/json/vocab/${level}.json`),
  'data/json/meta.json', 'NOTICE.md', 'LICENSE',
];
const files = await Promise.all(paths.map(async path => {
  const response = await fetch(base + path, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  const text = await response.text();
  return { path, text, sha256: createHash('sha256').update(text).digest('hex') };
}));
const kanji = files.slice(0, 5).flatMap(file => JSON.parse(file.text).map(item => ({ ...item, sourcePath: file.path })));
const words = files.slice(5, 7).flatMap(file => JSON.parse(file.text).map(item => ({ ...item, sourcePath: file.path })));
const records = characters.map(character => {
  const source = kanji.find(item => item.character === character);
  if (!source) throw new Error(`Missing source character ${character}`);
  const examples = [];
  for (const kind of ['On', 'Kun']) {
    for (const reading of kind === 'On' ? source.onyomi : source.kunyomi) {
      let candidate = null;
      for (const word of words.filter(item => item.word.includes(character))) {
        for (const sentence of word.examples ?? []) {
          const alignment = alignReadingExample(character, reading, word, sentence);
          if (alignment) {
            candidate = { kind, reading, word: word.word, wordReading: word.reading, dictionaryId: word.jmdict_id, sentence: sentence.ja, furigana: sentence.furigana, kana: alignment.kana, sentenceEn: sentence.en, sentenceId: sentence.tatoeba_id, sourcePath: word.sourcePath, targetStart: alignment.targetStart, targetEnd: alignment.targetEnd };
            break;
          }
        }
        if (candidate) break;
      }
      if (candidate) examples.push(candidate);
    }
  }
  return { source: { character, onyomi: source.onyomi, kunyomi: source.kunyomi, meanings: source.meanings, level: source.level, sourcePath: source.sourcePath }, groupId: groups.find(group => group.kanji.includes(character)).id, examples };
});

if (process.argv.includes('--inspect')) {
  console.log(JSON.stringify({ characters: records.map(record => ({ character: record.source.character, meanings: record.source.meanings, examples: record.examples.length })), sentences: [...new Map(records.flatMap(record => record.examples).map(example => [example.sentenceId, { id: example.sentenceId, ja: example.sentence, en: example.sentenceEn }])).values()] }, null, 2));
} else {
  const translations = JSON.parse(await readFile(new URL('catalog-translations.json', directory), 'utf8'));
  for (const record of records) {
    const meaningVi = translations.meanings[record.source.character];
    if (!meaningVi?.trim()) throw new Error(`Missing meaning translation ${record.source.character}`);
    record.meaningVi = meaningVi;
    record.review_status = 'ai-generated';
    for (const example of record.examples) {
      const translation = translations.sentences[example.sentenceId];
      if (!translation?.trim()) throw new Error(`Missing sentence translation ${example.sentenceId}`);
      example.translation = translation;
      example.review_status = 'source';
      example.translation_review_status = 'ai-generated';
    }
  }
  const output = { revision, catalogCount: characters.length, membershipSource: 'User-selected 20 groups, 2026-11-14', metadata: JSON.parse(files[7].text), fetchedAt: new Date().toISOString(), files: files.map(({ path, sha256 }) => ({ path, sha256 })), records };
  // Write only after the entire import has passed source and translation checks.
  await writeFile(new URL('catalog-source.json', directory), JSON.stringify(output, null, 2) + '\n');
  await writeFile(new URL('NOTICE.md', directory), files[8].text);
  await writeFile(new URL('LICENSE', directory), files[9].text);
  console.log(`Imported ${records.length} characters with ${records.reduce((n, record) => n + record.examples.length, 0)} aligned examples`);
}
