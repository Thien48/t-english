import data from './data/kanji-sheets.json';

export type SheetWord = { word: string; reading: string; kanjiReading: string; meaningVi: string; level: string };
export type SheetExample = { sentence: string; furigana: string; translation: string; tatoebaId: number | null; translationReview: string };
export type SheetColumn = { readings: string[]; words: SheetWord[]; example: SheetExample | null };
export type KanjiSheetData = {
  id: string; character: string; hanViet: string; meaningVi: string;
  on: SheetColumn; kun: SheetColumn;
  special: { word: string; reading: string; meaningVi: string }[];
  rare: { kind: string; reading: string }[];
};

// Same id scheme as catalog.ts so selection, search and the typing game stay in sync.
export const kanjiSheets: KanjiSheetData[] = (data.sheets as Omit<KanjiSheetData, 'id'>[]).map(sheet => ({
  ...sheet,
  id: `kanji-${sheet.character.codePointAt(0)?.toString(16)}`,
}));

export const sheetById = new Map(kanjiSheets.map(sheet => [sheet.id, sheet]));

/** Core readings (those with N5/N4 words) per kanji; rare readings stay out of practice. */
export const coreReadings = new Map(kanjiSheets.map(sheet => [sheet.id, new Set([...sheet.on.readings, ...sheet.kun.readings])]));
