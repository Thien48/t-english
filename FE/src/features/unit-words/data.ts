import type { WordNoteInput } from "@/features/vocabulary/word-notes-api";

/**
 * VOCAB-009: word sets for path units 1–28, built by scripts/build-unit-word-sets.mjs from the authored lists in
 * scripts/word-lists/unit-sets-*.txt and the NGSL 1.2-derived word data (CC BY-SA 4.0; IPA from Britfone, MIT).
 */
export type UnitWord = {
  word: string; pos: string; ipa: string; ipaAi?: boolean; level: "A1" | "A2" | "B1" | "B2"; rank: number;
  /** A common collocation (VOCAB-010 track sets only). */ collocation?: string;
  /** NGSL easy-English definition. */ en: string;
  /** Vietnamese gloss from the word-set data (AI-authored, reviewed with VOCAB-009-V3). */ vi: string;
  /** Spanish meaning; the IELTS sets added in VOCAB-020 have none and show English. */ es?: string; example: string;
};
/** The three study paths: the Phase 1 units (VOCAB-009) and the Phase 2 TOEIC and IELTS tracks (VOCAB-010). */
export type WordPath = "units" | "toeic" | "ielts";
export const wordPaths: readonly WordPath[] = ["units", "toeic", "ielts"];
/** `key` is the unit number for Phase 1 and "toeic-29" style for the tracks; it is also the `?unit=` deep link. */
export type SetTitle = { en: string; vi: string; es?: string };
export const titleIn = (title: SetTitle, locale: string) => (locale === "vi" ? title.vi : locale === "es" ? title.es ?? title.en : title.en);
export type UnitSet = { unit: number; key: string; path: WordPath; cefr: string; title: SetTitle; words: UnitWord[] };
export type UnitSets = { path: WordPath; license: string; summary: { units: number; words: number; byLevel: Record<string, number> }; units: UnitSet[] };
type RawUnits = { license: string; summary: UnitSets["summary"]; units: { unit: number; cefr: "A1" | "A2"; title: SetTitle; words: UnitWord[] }[] };
type RawTracks = { license: string; summary: Record<"toeic" | "ielts", { sets: number; words: number; byLevel: Record<string, number> }>; tracks: Record<"toeic" | "ielts", { unit: number; title: SetTitle; words: UnitWord[] }[]> };

/** Loaded on demand so each ~200 KB list is its own chunk. */
export async function loadUnitSets(path: WordPath = "units"): Promise<UnitSets> {
  if (path === "units") {
    const raw = (await import("@/features/word-sets/data/units.json")).default as unknown as RawUnits;
    return { path, license: raw.license, summary: raw.summary, units: raw.units.map(unit => ({ ...unit, key: String(unit.unit), path })) };
  }
  const raw = (await import("@/features/word-sets/data/tracks.json")).default as unknown as RawTracks;
  const sets = raw.tracks[path];
  return {
    path, license: raw.license, summary: { units: raw.summary[path].sets, words: raw.summary[path].words, byLevel: raw.summary[path].byLevel },
    units: sets.map(set => {
      // CONTENT-010: words carry their CEFR level, so a track set spans a range; the card shows lowest–highest.
      const levels = [...new Set(set.words.map(word => word.level))].sort();
      return { ...set, key: `${path}-${set.unit}`, path, cefr: levels.length > 1 ? `${levels[0]}–${levels.at(-1)}` : levels[0] };
    }),
  };
}

export const attribution = {
  source: "New General Service List 1.2 (Browne, Culligan and Phillips)",
  sourceUrl: "https://www.newgeneralservicelist.com/",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  ipa: "Britfone 3.0.1 (MIT)",
} as const;

/**
 * The note saved to the existing notebook. The notebook only accepts links to approved hosts, so the NGSL link stays
 * in the source title and the license link points to Creative Commons.
 */
export const noteFor = (word: UnitWord, path: WordPath = "units"): WordNoteInput => ({
  term: word.word, ipa: word.ipa, meaningEn: word.en, meaningVi: word.vi, meaningEs: word.es ?? word.en, example: word.example, partOfSpeech: word.pos,
  sourceTitle: path === "toeic" ? "TSL 1.2 – T-English TOEIC words" : path === "ielts" ? "NGSL 1.2 – T-English IELTS words" : "NGSL 1.2 – T-English unit words",
  sourceUrl: "", licenseName: attribution.license, licenseUrl: attribution.licenseUrl,
  translationSource: path === "units" ? "T-English unit words (VOCAB-009)" : `T-English ${path === "toeic" ? "TOEIC" : "IELTS"} words (VOCAB-010)`,
});

export const meaningIn = (word: UnitWord, locale: string) => locale === "vi" ? word.vi : locale === "es" ? word.es ?? word.en : word.en;
