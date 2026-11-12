import snapshot from './data/sample-source.json';

export const toHiragana = (value: string) => value.replace(/[ァ-ヶ]/g, character => String.fromCharCode(character.charCodeAt(0) - 0x60));
export const sentenceKana = (value: string) => value.replace(/\{[^|{}]+\|([^{}]+)\}/g, '$1');

export const catalog = snapshot.records.map(record => ({
  id: `kanji-${record.source.character.codePointAt(0)?.toString(16)}`,
  character: record.source.character,
  meaningVi: record.meaningVi,
  meanings: record.source.meanings,
  readings: [
    ...record.source.onyomi.map(reading => ({ kind: 'On' as const, reading })),
    ...record.source.kunyomi.map(reading => ({ kind: 'Kun' as const, reading })),
  ].map(({ kind, reading }) => {
    const exceptional = reading.includes('-');
    const [stem, okurigana = ''] = reading.replaceAll('-', '').split('.');
    const answer = toHiragana(stem + okurigana);
    const hasExample = !exceptional && answer === record.word.reading && record.example.furigana.includes(`{${record.source.character}|${answer}}`);
    return {
      kind, reading, stem, okurigana, exceptional, answer,
      review_status: 'source' as const,
      example: hasExample ? {
        word: record.word.word, reading: record.word.reading,
        sentence: record.example.ja, furigana: record.example.furigana,
        kana: sentenceKana(record.example.furigana), translation: record.sentenceVi,
        sentenceId: record.example.tatoeba_id, dictionaryId: record.word.jmdict_id,
        review_status: 'source' as const, translation_review_status: record.review_status,
      } : null,
    };
  }),
  review_status: record.review_status,
}));
export { snapshot };

export function validateCatalog(items: typeof catalog): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const item of items) {
    if (ids.has(item.id)) errors.push(`Duplicate ID ${item.id}`);
    ids.add(item.id);
    if (!item.id || !item.character || !item.meaningVi.trim()) errors.push(`Missing fields ${item.id}`);
    for (const reading of item.readings) {
      const alphabet = reading.kind === 'On' ? /^[ァ-ヶー]+$/ : /^[ぁ-ゖー]+$/;
      if (!alphabet.test(reading.stem) || (reading.okurigana && !/^[ぁ-ゖー]+$/.test(reading.okurigana))) errors.push(`Invalid reading ${item.id}/${reading.reading}`);
      const example = reading.example;
      if (!example) continue;
      if (reading.exceptional || !example.word.includes(item.character) || example.reading !== reading.answer || !example.furigana.includes(`{${item.character}|${reading.answer}}`)) errors.push(`Reading mismatch ${item.id}/${reading.reading}`);
      if (!example.translation.trim() || !example.kana.trim() || /\p{Script=Han}/u.test(example.kana)) errors.push(`Incomplete sentence ${item.id}`);
      if (!example.sentenceId || !example.dictionaryId) errors.push(`Missing provenance ${item.id}`);
    }
  }
  return errors;
}
