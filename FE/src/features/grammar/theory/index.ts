import type { GrammarTheory } from "./types";

// CONTENT-015: one chunk per level, fetched when a lesson opens so the grammar list does not carry the theory text.
const loaders: Partial<Record<string, () => Promise<Record<string, GrammarTheory>>>> = {
  A1: () => import("./a1").then(module => module.theoryA1),
  A2: () => import("./a2").then(module => module.theoryA2),
  B1: () => import("./b1").then(module => module.theoryB1),
  B2: () => import("./b2").then(module => module.theoryB2),
};

/** The step-by-step theory for a grammar point, or null when it has none (a level or point without theory keeps the old layout). */
export async function loadTheory(cefr: string, id: string): Promise<GrammarTheory | null> {
  const load = loaders[cefr];
  return load ? (await load())[id] ?? null : null;
}
