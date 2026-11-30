import type { Localized } from "@/features/course/model";
import type { WordNoteInput } from "@/features/vocabulary/word-notes-api";

/**
 * VOCAB-009: word sets for path units 1–28, built by scripts/build-unit-word-sets.mjs from the authored lists in
 * scripts/word-lists/unit-sets-*.txt and the NGSL 1.2-derived word data (CC BY-SA 4.0; IPA from Britfone, MIT).
 */
export type UnitWord = {
  word: string; pos: string; ipa: string; ipaAi?: boolean; level: "A1" | "A2"; rank: number;
  /** NGSL easy-English definition. */ en: string;
  /** Vietnamese gloss from the word-set data (AI-authored, reviewed with VOCAB-009-V3). */ vi: string;
  es: string; example: string;
};
export type UnitSet = { unit: number; cefr: "A1" | "A2"; title: Localized; words: UnitWord[] };
export type UnitSets = { source: "ngsl"; license: string; summary: { units: number; words: number; byLevel: Record<"A1" | "A2", number> }; units: UnitSet[] };

/** Loaded on demand so the ~200 KB list is its own chunk. */
export async function loadUnitSets(): Promise<UnitSets> {
  return (await import("@/features/word-sets/data/units.json")).default as UnitSets;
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
export const noteFor = (word: UnitWord): WordNoteInput => ({
  term: word.word, ipa: word.ipa, meaningEn: word.en, meaningVi: word.vi, meaningEs: word.es, example: word.example, partOfSpeech: word.pos,
  sourceTitle: "NGSL 1.2 – T-English unit words", sourceUrl: "", licenseName: attribution.license, licenseUrl: attribution.licenseUrl,
  translationSource: "T-English unit words (VOCAB-009)",
});

export const meaningIn = (word: UnitWord, locale: string) => locale === "vi" ? word.vi : locale === "es" ? word.es : word.en;
