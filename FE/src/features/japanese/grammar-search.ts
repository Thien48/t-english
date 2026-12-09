import { matchesRomaji } from './romaji';
// JPN-006: search across every Minna grammar pattern, filtered by JLPT level and grammar type (section).
import { grammarSections, type GrammarItem, type GrammarSection } from './minna-content';

export const jlptLevels = ['N5', 'N4', 'N3'] as const;
export type JlptLevel = (typeof jlptLevels)[number];

/**
 * Level by Minna no Nihongo lesson: book I (lessons 1–25) is usually taught as N5 and book II (26–50) as N4. This is a
 * common teaching convention, not an official JLPT list. N3 has no Minna lesson range, so only content tagged later fills it.
 */
export function levelOfLesson(lesson: number): JlptLevel | null {
  if (lesson >= 1 && lesson <= 25) return 'N5';
  if (lesson >= 26 && lesson <= 50) return 'N4';
  return null;
}

export type GrammarEntry = { key: string; section: GrammarSection; item: GrammarItem; level: JlptLevel | null; text: string };
export type GrammarFilter = { query: string; level: JlptLevel | 'all'; sectionId: string | 'all' };

/**
 * Folds the differences a learner should not have to type exactly: full/half width (NFKC), case, Vietnamese diacritics
 * and đ, katakana vs hiragana, spaces, the 〜/～ placeholder mark and pattern punctuation.
 */
export function normalizeSearch(value: string): string {
  return value.normalize('NFKC').toLocaleLowerCase()
    .replace(/[ァ-ヶ]/g, char => String.fromCharCode(char.charCodeAt(0) - 0x60))
    // Only Latin combining accents (U+0300–U+036F): kana voicing marks (U+3099/309A) must survive, or が would match か.
    .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd')
    .normalize('NFC')
    .replace(/[\s〜~・、。,.!?！？()（）「」『』\-–—/／+＋]/g, '');
}

export function grammarEntries(sections: readonly GrammarSection[] = grammarSections): GrammarEntry[] {
  return sections.flatMap(section => section.items.map((item, index) => ({
    key: `${section.id}:${index}`, section, item, level: levelOfLesson(item.lesson),
    text: normalizeSearch([item.pattern, item.meaning.replace(/\*\*/g, ''), (item.note ?? '').replace(/\*\*/g, ''), section.title, section.japanese,
      ...item.examples.flatMap(example => [example.japanese, example.vietnamese])].join(' ')),
  })));
}

/** "14", "bài 14", "lesson 14", "第14課" and "lección 14" all mean lesson 14. */
function lessonQuery(query: string): number | null {
  const match = query.normalize('NFKC').trim().match(/^(?:bai|bài|lesson|leccion|lección|第)?\s*(\d{1,2})\s*課?$/i);
  return match ? Number(match[1]) : null;
}

export const isFiltering = (filter: GrammarFilter) => filter.query.trim() !== '' || filter.level !== 'all' || filter.sectionId !== 'all';

export function searchGrammar(entries: readonly GrammarEntry[], filter: GrammarFilter): GrammarEntry[] {
  const lesson = lessonQuery(filter.query), term = normalizeSearch(filter.query);
  return entries.filter(entry => (filter.level === 'all' || entry.level === filter.level)
    && (filter.sectionId === 'all' || entry.section.id === filter.sectionId)
    && (!term || (lesson !== null ? entry.item.lesson === lesson : entry.text.includes(term) || matchesRomaji(entry.text, filter.query))));
}
