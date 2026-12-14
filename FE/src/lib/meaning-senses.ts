/**
 * VOCAB-018: a short gloss lists its senses separated by commas, semicolons or slashes ("nào, cái nào (hỏi để chọn)",
 * "vợ/chồng"). A hint in parentheses only narrows a sense, so it is not a sense of its own. Two glosses that share a
 * sense mean the same thing to a learner ("nhiều (đếm được)" and "nhiều, dư dả"): a choice question must never offer one
 * as a wrong answer for the other, or the question has two right answers.
 */
const clean = (text: string) => text.normalize('NFC').toLocaleLowerCase().replace(/[\p{P}\s]+/gu, ' ').trim();

// Distractor pickers compare every candidate with the answer, often pairwise over a whole level: split each gloss once.
const cache = new Map<string, ReadonlySet<string>>();
const CACHE_LIMIT = 20_000;

export function meaningSenses(gloss: string): ReadonlySet<string> {
  const known = cache.get(gloss);
  if (known) return known;
  const parts = gloss.replace(/\([^)]*\)/g, ' ').split(/[,;/]/).map(clean).filter(Boolean);
  // A gloss that is only a hint, such as "(mạo từ)", is its own single sense.
  const senses = new Set(parts.length ? parts : [clean(gloss)].filter(Boolean));
  if (cache.size >= CACHE_LIMIT) cache.clear();
  cache.set(gloss, senses);
  return senses;
}

export function sharesSense(a: string, b: string): boolean {
  if (a === b) return true;
  const senses = meaningSenses(a);
  for (const sense of meaningSenses(b)) if (senses.has(sense)) return true;
  return false;
}
