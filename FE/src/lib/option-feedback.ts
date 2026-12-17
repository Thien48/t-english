/**
 * Per-option answer feedback ($option-feedback): a wrong pick shows why that option is wrong, then why the key is right.
 * `optionNotes` is aligned with the options and holds `null` at the key. Items without a note fall back to the explanation.
 */
export type OptionFeedbackItem<T> = { answer: number; explanation?: T | null; optionNotes?: readonly (T | null | undefined)[] | null };
export type OptionFeedback<T> = { correct: boolean; note?: T; explanation?: T };

export function optionFeedback<T>(item: OptionFeedbackItem<T>, chosen: number): OptionFeedback<T> {
  const correct = chosen === item.answer;
  const note = correct ? undefined : item.optionNotes?.[chosen] ?? undefined;
  return { correct, note, explanation: item.explanation ?? undefined };
}

/** True when every wrong option has a non-empty note and the key's slot is empty; used by the content tests. */
export function hasOptionNotes(item: { options: readonly unknown[]; answer: number; optionNotes?: readonly unknown[] | null }, filled: (note: unknown) => boolean = note => typeof note === 'string' ? note.trim().length > 0 : note != null) {
  const notes = item.optionNotes;
  if (!notes || notes.length !== item.options.length) return false;
  return notes.every((note, index) => index === item.answer ? note == null : filled(note));
}

/** The item with its options (and notes) in a new order; `order[i]` is the old index shown at position i. */
export function reorderOptions<O, T, I extends { options: readonly O[]; answer: number; optionNotes?: readonly (T | null | undefined)[] | null }>(item: I, order: readonly number[]): I {
  const notes = item.optionNotes;
  return { ...item, options: order.map(at => item.options[at]), answer: order.indexOf(item.answer), ...(notes ? { optionNotes: order.map(at => notes[at] ?? null) } : {}) };
}
