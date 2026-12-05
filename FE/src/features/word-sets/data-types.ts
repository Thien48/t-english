import levels from './data/levels.json';

/** `ipa` is British (RP) IPA from Britfone; `ipaAi` marks the few transcriptions written for this project. */
/** `example` is a Tatoeba sentence (CC BY 2.0 FR) with its id, plus a linked Vietnamese translation when one exists (VOCAB-013), */
/** or a sentence written for this project where the Tatoeba one used another sense of the word (VOCAB-014). */
export type TatoebaExample = { en: string; id: number; vi?: string; viId?: number };
export type OwnExample = { en: string; vi: string; original: true };
export type WordExample = TatoebaExample | OwnExample;
/** `cefr` (CONTENT-010) is the word's CEFR-J/Octanove level; `cefrBand` marks a frequency-band estimate for words those lists lack. */
export type SetWord = { word: string; ipa?: string; ipaAi?: boolean; vi: string; definition: string; rank: number; cefr?: string; cefrBand?: boolean; example?: WordExample };
export type WordSet = { id: string; words: SetWord[] };
export type Topic = { id: string; titleVi: string; titleEn: string; sets: WordSet[] };
export type LevelId = 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2' | 'toeic';
/** `general`: NGSL + NAWL words placed by CEFR level (A1–C2); `tsl`: the TOEIC Service List. */
export type SourceList = 'general' | 'tsl';
export type Level = { id: LevelId; cefr: string; list: SourceList; topics: Topic[] };
export type LevelSummary = Omit<Level, 'topics'> & { words: number; topics: number; sets: number };

export const levelSummaries = levels as LevelSummary[];

// Each level is its own chunk, so opening the page downloads one level, not all ~5,000 words.
const loaders: Record<LevelId, () => Promise<{ default: unknown }>> = {
  a1: () => import('./data/a1.json'),
  a2: () => import('./data/a2.json'),
  b1: () => import('./data/b1.json'),
  b2: () => import('./data/b2.json'),
  c1: () => import('./data/c1.json'),
  c2: () => import('./data/c2.json'),
  toeic: () => import('./data/toeic.json'),
};

export async function loadLevel(id: LevelId): Promise<Level> {
  return (await loaders[id]()).default as Level;
}
