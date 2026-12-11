import { irregularVerbRows, type Cefr } from "./data";

/** How the three forms change: cut–cut–cut, buy–bought–bought, come–came–come, beat–beat–beaten, go–went–gone. */
export type VerbGroup = "aaa" | "abb" | "aba" | "aab" | "abc";
export const verbGroups: readonly VerbGroup[] = ["aaa", "abb", "aba", "aab", "abc"];

export type IrregularVerb = {
  base: string; past: readonly string[]; participle: readonly string[]; cefr: Cefr; group: VerbGroup;
  meaning: { en: string; vi: string; es: string };
};

const variants = (value: string) => value.split("/").map(form => form.trim());

/** The group comes from the usual (first) form of each column, so it can never disagree with the forms. */
export function groupOf(base: string, past: string, participle: string): VerbGroup {
  if (base === past && past === participle) return "aaa";
  if (past === participle) return "abb";
  if (base === participle) return "aba";
  if (base === past) return "aab";
  return "abc";
}

export const irregularVerbs: readonly IrregularVerb[] = irregularVerbRows
  .map(([base, past, participle, cefr, en, vi, es]) => {
    const pastForms = variants(past), participleForms = variants(participle);
    return { base, past: pastForms, participle: participleForms, cefr, group: groupOf(base, pastForms[0], participleForms[0]), meaning: { en, vi, es } };
  })
  .toSorted((a, b) => a.base.localeCompare(b.base));

/** -s and -ing forms, so "goes" and "going" also find go. */
export function thirdPerson(base: string) {
  if (base === "be") return "is";
  if (base === "have") return "has";
  if (/(s|sh|ch|x|z|o)$/.test(base)) return `${base}es`;
  if (/[^aeiou]y$/.test(base)) return `${base.slice(0, -1)}ies`;
  return `${base}s`;
}
export function ingForm(base: string) {
  if (base === "be") return "being";
  if (base.endsWith("ie")) return `${base.slice(0, -2)}ying`;
  if (base.endsWith("e") && !base.endsWith("ee") && base !== "be") return `${base.slice(0, -1)}ing`;
  // One short vowel before one final consonant in a stressed last syllable doubles it: run → running, begin → beginning.
  const doubles = ["begin", "cut", "dig", "forbid", "forget", "get", "hit", "let", "put", "quit", "run", "set", "shut", "sit", "spit", "split", "swim", "upset", "win", "bet", "beget"];
  if (doubles.includes(base)) return `${base}${base.at(-1)}ing`;
  return `${base}ing`;
}

const formsOf = (verb: IrregularVerb) => [verb.base, ...verb.past, ...verb.participle, thirdPerson(verb.base), ingForm(verb.base), ...(verb.base === "be" ? ["am", "are"] : [])];
const byForm = new Map<string, IrregularVerb[]>();
for (const verb of irregularVerbs) for (const form of new Set(formsOf(verb))) byForm.set(form, [...(byForm.get(form) ?? []), verb]);

/** Every listed verb that has this exact form (case and spaces ignored): "went" → go, "lay" → lay and lie. */
export function findIrregularVerbs(term: string): readonly IrregularVerb[] {
  return byForm.get(term.trim().toLowerCase()) ?? [];
}

/** Table search: a verb matches when any of its forms starts with the query, or its meaning in the learner's language contains it. */
export function searchIrregularVerbs(query: string, language: "en" | "vi" | "es"): readonly IrregularVerb[] {
  const q = query.trim().toLowerCase();
  if (!q) return irregularVerbs;
  return irregularVerbs.filter(verb => formsOf(verb).some(form => form.startsWith(q)) || verb.meaning[language].toLowerCase().includes(q));
}

export const formatForms = (forms: readonly string[]) => forms.join(" / ");
