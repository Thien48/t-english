type SourceExample = { ja: string; en: string; furigana?: string; tatoeba_id: number };
type SourceWord = { word: string; reading: string; jmdict_id?: number; examples?: SourceExample[] };

export function toHiragana(value: string): string {
  return value.replace(/[ァ-ヶ]/g, character => String.fromCharCode(character.charCodeAt(0) - 0x60));
}

export function sentenceKana(value: string): string {
  return value.replace(/\{[^|{}]+\|([^{}]+)\}/g, '$1');
}

/** Require an explicit single-character annotation inside the source vocabulary span. */
export function alignReadingExample(character: string, reading: string, word: SourceWord, example: SourceExample) {
  if (reading.includes('-') || !example.furigana || !word.jmdict_id || !example.tatoeba_id) return null;
  const [stem, okurigana = ''] = reading.split('.');
  const target = toHiragana(stem);
  const nodes: { surface: string; kana: string; start: number; end: number; annotated: boolean }[] = [];
  let surface = '';
  for (const part of example.furigana.split(/(\{[^{}]+\})/g)) {
    if (!part) continue;
    const annotation = /^\{([^|{}]+)\|([^{}]+)\}$/.exec(part);
    const text = annotation?.[1] ?? part;
    nodes.push({ surface: text, kana: annotation?.[2] ?? part, start: surface.length, end: surface.length + text.length, annotated: Boolean(annotation) });
    surface += text;
  }
  const kana = sentenceKana(example.furigana);
  if (surface !== example.ja || /[{}\p{Script=Han}]/u.test(kana) || !example.en.trim()) return null;
  let start = surface.indexOf(word.word);
  while (start !== -1) {
    const end = start + word.word.length;
    const overlaps = nodes.filter(node => node.start < end && node.end > start);
    // Plain kana nodes can straddle word boundaries; annotated Kanji chunks cannot.
    if (overlaps.every(node => !node.annotated || (node.start >= start && node.end <= end))) {
      const wordKana = overlaps.map(node => node.annotated ? node.kana : node.surface.slice(Math.max(0, start - node.start), Math.min(node.surface.length, end - node.start))).join('');
      const matched = overlaps.find(node => node.annotated && node.surface === character && toHiragana(node.kana) === target && surface.slice(node.end, node.end + okurigana.length) === okurigana && node.end + okurigana.length <= end);
      if (matched && toHiragana(wordKana) === toHiragana(word.reading)) return { kana, targetStart: matched.start, targetEnd: matched.end + okurigana.length };
    }
    start = surface.indexOf(word.word, start + 1);
  }
  return null;
}
