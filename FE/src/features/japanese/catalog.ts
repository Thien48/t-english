import snapshot from './data/catalog-source.json';
import n5Groups from './data/n5-study-groups.json';
// JPN-015: JLPT N4 kanji first used in Minna lessons 26–50, grouped by five-lesson range.
import n4Groups from './data/n4-study-groups.json';
import enrichment from './data/example-enrichment.json';
import courseReadingExamples from './data/course-reading-examples.json';
import { alignReadingExample, sentenceKana, toHiragana } from './source-alignment';

export const kanjiLevels = ['N5', 'N4'] as const;
export type KanjiLevel = (typeof kanjiLevels)[number];
/** Study groups of both levels; N5 groups are topical (ids 1–8), N4 groups follow Minna lesson ranges (ids 31–35). */
export const studyGroups: { id: number; topic: string; kanji: string[]; level: KanjiLevel }[] = [
  ...n5Groups.map(group => ({ ...group, level: 'N5' as const })),
  ...n4Groups.map(({ id, topic, kanji }) => ({ id, topic, kanji, level: 'N4' as const })),
];
export { snapshot, sentenceKana, toHiragana };

type ExampleProvenance = { vocabularyLevel: string; annotationProvider: string; annotationNeedsReview: boolean; annotationSource: string };
const exampleProvenance: Record<string, ExampleProvenance> = enrichment.examples;
const courseExampleMap = new Map(courseReadingExamples.examples.map(example => [`${example.kanji}/${example.kind}/${example.reading}`, example]));

export type ReviewStatus = 'source' | 'ai-generated' | 'reviewed';
function reviewStatus(value: string): ReviewStatus {
  if (value !== 'source' && value !== 'ai-generated' && value !== 'reviewed') throw new Error('Invalid Japanese content review status');
  return value;
}

// The study groups define which kanji are taught and in what order; records outside them are not offered.
const groupOf = new Map(studyGroups.flatMap(group => group.kanji.map((character, index) => [character, { id: group.id, order: group.id * 1000 + index }] as const)));

export const catalog = snapshot.records.filter(record => groupOf.has(record.source.character)).sort((a, b) => groupOf.get(a.source.character)!.order - groupOf.get(b.source.character)!.order).map(record => ({
  id: `kanji-${record.source.character.codePointAt(0)?.toString(16)}`,
  character: record.source.character,
  groupId: groupOf.get(record.source.character)!.id,
  meaningVi: record.meaningVi,
  meanings: record.source.meanings,
  sourcePath: record.source.sourcePath,
  readings: [
    ...record.source.onyomi.map(reading => ({ kind: 'On' as const, reading })),
    ...record.source.kunyomi.map(reading => ({ kind: 'Kun' as const, reading })),
  ].map(({ kind, reading }) => {
    const exceptional = reading.includes('-');
    const [stem, okurigana = ''] = reading.replaceAll('-', '').split('.');
    const answer = toHiragana(stem + okurigana);
    const source = record.examples.find(example => example.kind === kind && example.reading === reading);
    const provenance = exampleProvenance[`${record.source.character}/${kind}/${reading}`];
    const courseExamples = source ? undefined : courseExampleMap.get(`${record.source.character}/${kind}/${reading}`);
    return {
      kind, reading, stem, okurigana, exceptional, answer,
      review_status: 'source' as const,
      suggestions: courseExamples?.items ?? [],
      suggestionSource: courseExamples ? { name: courseReadingExamples.source.name, title: courseReadingExamples.source.title, file: courseExamples.sourceFile, page: courseExamples.sourcePage, verified: courseExamples.verified } : null,
      example: source ? {
        word: source.word, reading: source.wordReading,
        sentence: source.sentence, furigana: source.furigana, kana: source.kana,
        translation: source.translation, sentenceEn: source.sentenceEn,
        sentenceId: source.sentenceId, dictionaryId: source.dictionaryId,
        sourcePath: source.sourcePath,
        vocabularyLevel: (provenance?.vocabularyLevel ?? source.sourcePath.match(/vocab\/(n[1-5])/i)?.[1] ?? '').toUpperCase(),
        annotationNeedsReview: provenance?.annotationNeedsReview ?? false,
        review_status: reviewStatus(source.review_status), translation_review_status: reviewStatus(source.translation_review_status),
      } : null,
    };
  }),
  review_status: reviewStatus(record.review_status),
}));

export function validateCatalog(items: typeof catalog): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const item of items) {
    if (ids.has(item.id)) errors.push(`Duplicate ID ${item.id}`);
    ids.add(item.id);
    if (!item.id || !item.character || !item.meaningVi.trim() || !item.meanings.length || !item.sourcePath) errors.push(`Missing fields ${item.id}`);
    const group = studyGroups.find(group => group.id === item.groupId);
    if (!group?.kanji.includes(item.character)) errors.push(`Invalid group ${item.id}`);
    for (const reading of item.readings) {
      const alphabet = reading.kind === 'On' ? /^[ァ-ヶー]+$/ : /^[ぁ-ゖー]+$/;
      if (!alphabet.test(reading.stem) || (reading.okurigana && !/^[ぁ-ゖー]+$/.test(reading.okurigana))) errors.push(`Invalid reading ${item.id}/${reading.reading}`);
      const example = reading.example;
      if (!example) continue;
      const alignment = alignReadingExample(item.character, reading.reading, { word: example.word, reading: example.reading, jmdict_id: example.dictionaryId }, { ja: example.sentence, en: example.sentenceEn, furigana: example.furigana, tatoeba_id: example.sentenceId });
      if (reading.exceptional || !alignment) errors.push(`Reading mismatch ${item.id}/${reading.reading}`);
      if (!example.translation.trim() || !example.kana.trim() || sentenceKana(example.furigana) !== example.kana || /\p{Script=Han}/u.test(example.kana)) errors.push(`Incomplete sentence ${item.id}`);
      if (!example.sentenceId || !example.dictionaryId || !example.sourcePath) errors.push(`Missing provenance ${item.id}`);
    }
  }
  return errors;
}
