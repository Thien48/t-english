// Explicit editorial import only. No network calls in runtime or ordinary tests.
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { alignEnrichmentExample, tatoebaFurigana, toHiragana } from '../src/features/japanese/source-alignment.ts';

const dataDir = new URL('../src/features/japanese/data/', import.meta.url);
// KANJI_ENRICHMENT_CACHE keeps the cache outside test-results/, which Playwright clears on every run.
const cacheDir = process.env.KANJI_ENRICHMENT_CACHE ? new URL(`file://${process.env.KANJI_ENRICHMENT_CACHE.replace(/\/?$/, '/')}`) : new URL('../test-results/kanji-enrichment/', import.meta.url);
const digest = text => createHash('sha256').update(text).digest('hex');
// This source transcription reads 三千 as さんせん. Do not publish a known suspect
// numeric-compound reading; the independent 三/さん sentence is available instead.
const excludedSentences = new Set([219631, 74282]); // 74282 has an adult context unsuitable for this introductory set.
const baselineText = await readFile(new URL('catalog-source.json', dataDir), 'utf8');
const baseline = JSON.parse(baselineText);
const keyFor = (character, kind, reading) => `${character}/${kind}/${reading}`;
await mkdir(cacheDir, { recursive: true });

if (process.argv.includes('--apply')) {
  const discovery = JSON.parse(await readFile(new URL('discovery.json', cacheDir), 'utf8'));
  if (discovery.baselineSha256 !== digest(baselineText)) throw Error('Catalog changed since discovery; rediscover before applying');
  const translations = JSON.parse(await readFile(new URL('catalog-translations.json', dataDir), 'utf8'));
  const metadata = await readFile(new URL('example-enrichment.json', dataDir), 'utf8').then(JSON.parse).catch(error => { if (error.code === 'ENOENT') return { sources: [], examples: {} }; throw error; });
  for (const addition of discovery.additions) {
    const record = baseline.records.find(record => record.source.character === addition.character);
    const example = addition.example;
    if (!record || record.examples.some(old => old.kind === example.kind && old.reading === example.reading)) throw Error('Addition would replace existing content');
    const allowed = example.kind === 'On' ? record.source.onyomi : record.source.kunyomi;
    if (!allowed.includes(example.reading) || !alignEnrichmentExample(addition.character, example.reading, { word: example.word, reading: example.wordReading, jmdict_id: example.dictionaryId }, { ja: example.sentence, en: example.sentenceEn, furigana: example.furigana, tatoeba_id: example.sentenceId })) throw Error('Invalid source alignment');
    const translation = translations.sentences[example.sentenceId];
    if (!translation?.trim()) throw Error(`Missing Vietnamese translation: ${example.sentenceId}`);
    record.examples.push({ ...example, translation, review_status: 'source', translation_review_status: 'ai-generated' });
    metadata.examples[keyFor(addition.character, example.kind, example.reading)] = addition.provenance;
  }
  metadata.sources = [...new Map([...metadata.sources, ...discovery.sources].map(source => [source.path, source])).values()];
  metadata.revision = baseline.revision;
  metadata.updatedAt = new Date().toISOString();
  baseline.enrichedAt = metadata.updatedAt;
  await writeFile(new URL('example-enrichment.json', dataDir), JSON.stringify(metadata, null, 2) + '\n');
  await writeFile(new URL('catalog-source.json', dataDir), JSON.stringify(baseline, null, 2) + '\n');
  console.log(`Appended ${discovery.additions.length} verified associations; existing examples preserved.`);
  process.exit(0);
}
if (!process.argv.includes('--discover')) throw Error('Use --discover or --apply');

const sources = [], words = [];
for (const level of ['n5', 'n4', 'n3', 'n2', 'n1']) {
  const path = `data/json/vocab/${level}.json`;
  const file = new URL(`${level}.json`, cacheDir);
  let text;
  try { text = await readFile(file, 'utf8'); } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    if (process.argv.includes('--cache-only')) throw Error(`Missing cached vocabulary file ${level}`);
    const response = await fetch(`https://raw.githubusercontent.com/evanclan/OpenJLPT/${baseline.revision}/${path}`, { signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw Error(`${path}: HTTP ${response.status}`);
    text = await response.text(); await writeFile(file, text);
  }
  sources.push({ path, url: `https://raw.githubusercontent.com/evanclan/OpenJLPT/${baseline.revision}/${path}`, sha256: digest(text), fetchedAt: (await stat(file)).mtime.toISOString(), license: 'CC BY-SA 4.0' });
  words.push(...JSON.parse(text).map(word => ({ ...word, sourcePath: path, level })));
}
const additions = [], unresolved = [], missing = [], errors = [];
const candidateFor = (character, kind, reading, word, sentence, furigana = sentence.furigana) => {
  if (excludedSentences.has(sentence.tatoeba_id)) return null;
  const alignment = alignEnrichmentExample(character, reading, word, { ...sentence, furigana });
  return alignment ? { kind, reading, word: word.word, wordReading: word.reading, dictionaryId: word.jmdict_id, sentence: sentence.ja, furigana, kana: alignment.kana, sentenceEn: sentence.en, sentenceId: sentence.tatoeba_id, sourcePath: word.sourcePath, targetStart: alignment.targetStart, targetEnd: alignment.targetEnd } : null;
};
for (const record of baseline.records) for (const kind of ['On', 'Kun']) for (const reading of kind === 'On' ? record.source.onyomi : record.source.kunyomi) {
  if (reading.includes('-') || record.examples.some(example => example.kind === kind && example.reading === reading)) continue;
  const character = record.source.character;
  const matching = words.filter(word => word.word.includes(character));
  let found;
  for (const word of matching) {
    for (const sentence of word.examples ?? []) {
      const example = candidateFor(character, kind, reading, word, sentence);
      if (example) { found = { character, example, provenance: { vocabularyLevel: word.level, annotationProvider: 'OpenJLPT', annotationNeedsReview: true, annotationSource: `https://github.com/evanclan/OpenJLPT/blob/${baseline.revision}/${word.sourcePath}` } }; break; }
    }
    if (found) break;
  }
  if (found) { additions.push(found); continue; }
  const answer = toHiragana(reading.replace('.', ''));
  const candidates = matching.filter(word => toHiragana(word.reading).includes(answer)).flatMap(word => (word.examples ?? []).filter(sentence => sentence.ja.includes(word.word)).map(sentence => ({ word, sentence })))
    .sort((a, b) => Number(b.word.level.slice(1)) - Number(a.word.level.slice(1)) || a.sentence.ja.length - b.sentence.ja.length);
  // Bound network work per reading, prefer N5 and short sentences. Always revalidate exact alignment.
  const unique = [...new Map(candidates.map(candidate => [candidate.sentence.tatoeba_id, candidate])).values()].slice(0, 3);
  missing.push({ character, kind, reading, candidates: unique });
}
console.log(`Found ${additions.length} additional pinned-source matches; checking ${missing.filter(item => item.candidates.length).length} reading groups against Tatoeba.`);
const requests = new Map();
let downloaded = 0;
async function sentenceSource(id) {
  if (!requests.has(id)) requests.set(id, (async () => {
    const file = new URL(`tatoeba-${id}.json`, cacheDir);
    let text;
    try { text = await readFile(file, 'utf8'); } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      if (process.argv.includes('--cache-only')) return null;
      const response = await fetch(`https://tatoeba.org/en/api_v0/sentence/${id}`, { signal: AbortSignal.timeout(15_000) });
      if (!response.ok) throw Error(`Tatoeba ${id}: HTTP ${response.status}`);
      text = await response.text(); await writeFile(file, text);
      downloaded++; if (downloaded % 10 === 0) console.log(`Fetched ${downloaded} Tatoeba sentence records.`);
    }
    return { record: JSON.parse(text), sha256: digest(text), fetchedAt: (await stat(file)).mtime.toISOString() };
  })().catch(error => { errors.push({ id, message: String(error) }); return null; }));
  return requests.get(id);
}
let cursor = 0;
await Promise.all(Array.from({ length: 3 }, async () => {
  while (cursor < missing.length) {
    const item = missing[cursor++];
    let found;
    for (const { word, sentence } of item.candidates) {
      if (excludedSentences.has(sentence.tatoeba_id)) continue;
      const source = await sentenceSource(sentence.tatoeba_id);
      if (!source || source.record.id !== sentence.tatoeba_id || source.record.lang !== 'jpn' || source.record.correctness < 0 || source.record.text !== sentence.ja || source.record.license !== 'CC BY 2.0 FR') continue;
      const english = source.record.translations?.flat().find(translation => translation.lang === 'eng' && translation.correctness >= 0 && translation.isDirect && translation.text === sentence.en);
      if (!english) continue;
      for (const transcription of source.record.transcriptions ?? []) {
        if (transcription.script !== 'Hrkt') continue;
        const furigana = tatoebaFurigana(sentence.ja, transcription.text);
        if (!furigana) continue;
        const example = candidateFor(item.character, item.kind, item.reading, word, sentence, furigana);
        if (example) {
          found = { character: item.character, example, provenance: { vocabularyLevel: word.level, annotationProvider: 'Tatoeba', annotationNeedsReview: transcription.needsReview !== false, annotationSource: `https://tatoeba.org/en/sentences/show/${sentence.tatoeba_id}`, transcriptionId: transcription.id, transcriptionText: transcription.text, transcriptionModified: transcription.modified, sentenceLicense: source.record.license, translationId: english.id, sourceUrl: `https://tatoeba.org/en/api_v0/sentence/${sentence.tatoeba_id}`, sha256: source.sha256, fetchedAt: source.fetchedAt } };
          break;
        }
      }
      if (found) break;
    }
    if (found) additions.push(found);
    else unresolved.push({ character: item.character, kind: item.kind, reading: item.reading, reason: item.candidates.length ? 'No exact source transcription alignment in bounded candidate search' : 'No matching source vocabulary/sentence candidate' });
  }
}));
additions.sort((a, b) => baseline.records.findIndex(record => record.source.character === a.character) - baseline.records.findIndex(record => record.source.character === b.character) || a.example.kind.localeCompare(b.example.kind) || a.example.reading.localeCompare(b.example.reading));
const discovery = { baselineSha256: digest(baselineText), revision: baseline.revision, discoveredAt: new Date().toISOString(), sources, additions, unresolved, errors };
await writeFile(new URL('discovery.json', cacheDir), JSON.stringify(discovery, null, 2) + '\n');
console.log(JSON.stringify({ additions: additions.length, uniqueSentences: new Set(additions.map(item => item.example.sentenceId)).size, unresolved: unresolved.length, errors: errors.length, three: additions.filter(item => item.character === '三').map(item => ({ reading: item.example.reading, word: item.example.word, sentence: item.example.sentence, sentenceId: item.example.sentenceId })) }));
