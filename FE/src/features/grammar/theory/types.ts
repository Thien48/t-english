// CONTENT-015: step-by-step grammar theory a child can follow. English and Vietnamese only (the user dropped Spanish for
// this section); Spanish and Japanese learners see the English text. Loaded per level when a lesson opens.

/** Text in English and Vietnamese. `**…**` is shown in bold; lines after the first (split on "\n") are a bullet list. */
export type Bi = { en: string; vi: string };

/** An English example with its Vietnamese translation. With `wrong`, it is shown as a wrong sentence and its correction. */
export type TheoryExample = { en: string; vi: string; wrong?: string };

export type TheoryStep = { title: Bi; text: Bi; examples: TheoryExample[] };

/** The idea first, then one small step at a time, then a memory tip. */
export type GrammarTheory = { idea: Bi; steps: TheoryStep[]; tip: Bi };

export const bi = (en: string, vi: string): Bi => ({ en, vi });
export const ex = (en: string, vi: string): TheoryExample => ({ en, vi });
export const fix = (wrong: string, en: string, vi: string): TheoryExample => ({ wrong, en, vi });
export const step = (title: Bi, text: Bi, ...examples: TheoryExample[]): TheoryStep => ({ title, text, examples });
