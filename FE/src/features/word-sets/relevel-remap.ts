// CONTENT-010: the word sets were regrouped by CEFR level, so set ids now hold other words. Browser data written before
// the change (no `version`, or below 2) is remapped once: each learned word moves to the set that now holds it, and
// easy/hard pass marks survive only for sets whose word list did not change (none did in this release).
// Plan: docs/migrations/0022-content-010-cefr-relevel.md. Signed-in learners' learned words are moved by V24 instead.

export const WORD_SETS_VERSION = 2;

/** Shape of data/set-moves.json: moved words per list, and the set ids whose words are unchanged. */
export type SetMoves = { version: number; moves: Record<'general' | 'toeic', Record<string, string>>; unchanged: string[] };

type Versioned = { version?: number; progress: Record<string, unknown>; learned: Record<string, string[]> };

export const listOfSet = (setId: string): 'general' | 'toeic' => (setId.startsWith('toeic-') ? 'toeic' : 'general');

export function needsRemap(stored: { version?: number } | null | undefined): boolean {
  return Boolean(stored) && (stored!.version ?? 1) < WORD_SETS_VERSION;
}

export function remapWordSets<T extends Versioned>(stored: T, map: SetMoves): T & { version: number } {
  const learned: Record<string, string[]> = {};
  for (const [setId, words] of Object.entries(stored.learned)) {
    const moves = map.moves[listOfSet(setId)];
    for (const word of words) {
      const target = moves[word] ?? setId;
      const list = learned[target] ?? (learned[target] = []);
      if (!list.includes(word)) list.push(word);
    }
  }
  const keep = new Set(map.unchanged);
  const progress = Object.fromEntries(Object.entries(stored.progress).filter(([setId]) => keep.has(setId)));
  return { ...stored, learned, progress, version: WORD_SETS_VERSION };
}

/** TOEIC path: "done" marks of word-set tasks (`w<week>-set-<id>`) referred to the old sets and are dropped. */
export const TOEIC_PATH_VERSION = 2;
export function remapToeicPathDone(done: Record<string, boolean>): Record<string, boolean> {
  return Object.fromEntries(Object.entries(done).filter(([task]) => !/^w\d+-set-/.test(task)));
}
