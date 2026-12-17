/**
 * Stored wrong-option notes for English banks ($option-feedback). Vietnamese comes first; `en`/`es` are added later.
 * A note file is `{ "<item key>": { "<option text>": "<why it is wrong>" } }`, so reordering options cannot misalign notes.
 */
/** `by: "ai"`: the note was written by AI, so the UI labels it. */
export type LocalizedNote = { vi: string; en?: string; es?: string; by?: "ai" };
export type NoteTable = Record<string, Record<string, string>>;

/** Every stored table is AI-written. Notes aligned with `options`: `null` at the key and for an option without a stored note. `undefined` when the item has none. */
export function notesFor(table: NoteTable, key: string, options: readonly string[], answer: number): (LocalizedNote | null)[] | undefined {
  const stored = table[key];
  if (!stored) return undefined;
  return options.map((option, index) => index !== answer && stored[option] ? { vi: stored[option], by: "ai" as const } : null);
}
