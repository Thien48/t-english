// Pure helpers for add-word-examples.mjs (VOCAB-013); unit-tested in tests/unit/word-examples-lib.test.ts.

/** Tatoeba sentences we accept: plain English prose, 4–16 words, ending with . ? or !. */
const SHAPE = /^[A-Z][A-Za-z0-9 ,.'’?!;:-]*[.?!]$/;
const TOKEN = /[a-z]+(?:['’][a-z]+)*/g;
// Content a learner app should not show as a model sentence. A target word that is itself listed stays allowed.
const BLOCKED = ['kill', 'killed', 'kills', 'murder', 'murdered', 'suicide', 'rape', 'sex', 'sexy', 'fuck', 'fucking', 'shit', 'damn', 'bitch', 'hell', 'drunk', 'naked', 'gun', 'guns', 'shoot', 'shot', 'dead', 'die', 'died', 'stupid', 'idiot', 'hate', 'hates', 'beer', 'whisky', 'whiskey', 'vodka', 'cigarette', 'cigarettes', 'drug', 'drugs', 'god', 'jesus', 'bomb', 'blood', 'ugly', 'fat'];

export function tokens(sentence) { return sentence.toLowerCase().match(TOKEN) ?? []; }

export function acceptableShape(sentence) {
  if (sentence.length > 110 || !SHAPE.test(sentence)) return false;
  const count = sentence.split(/\s+/).length;
  return count >= 4 && count <= 16;
}

/** Exact form first, then regular inflections (plural/3rd person, past, -ing, y→ies/ied, final consonant doubling). */
export function forms(word) {
  const w = word.toLowerCase();
  if (!/^[a-z]+$/.test(w)) return [w];
  const out = [w, `${w}s`, `${w}es`, `${w}ed`, `${w}d`, `${w}ing`];
  if (w.endsWith('e')) out.push(`${w.slice(0, -1)}ing`);
  if (/[^aeiou]y$/.test(w)) out.push(`${w.slice(0, -1)}ies`, `${w.slice(0, -1)}ied`);
  if (/[^aeiou][aeiou][bdgklmnprt]$/.test(w) && w.length <= 6) out.push(`${w}${w.at(-1)}ed`, `${w}${w.at(-1)}ing`);
  return [...new Set(out)];
}

export function blocked(sentenceTokens, word) {
  const own = new Set(forms(word));
  return sentenceTokens.some(token => BLOCKED.includes(token) && !own.has(token));
}

/** Higher is better: a linked Vietnamese translation, the exact form, about 6–12 words, a statement. Ties go to the lower id. */
export function score({ text, hasVi, exact }) {
  const count = text.split(/\s+/).length;
  return (hasVi ? 100 : 0) + (exact ? 30 : 0) + (text.endsWith('.') ? 5 : 0) - Math.max(0, 6 - count) * 4 - Math.max(0, count - 12) * 3;
}

/**
 * Picks one example per word. `candidates(word)` yields { id, text, tokens, viId?, viText? } that contain a form of
 * the word; `used` holds sentence ids already chosen in the same set so a set never repeats a sentence.
 */
export function pickExample(word, candidateList, used) {
  const exactForm = word.toLowerCase();
  let best = null; let bestScore = -Infinity;
  for (const item of candidateList) {
    if (used.has(item.id) || blocked(item.tokens, word)) continue;
    const value = score({ text: item.text, hasVi: Boolean(item.viText), exact: item.tokens.includes(exactForm) });
    if (value > bestScore || (value === bestScore && item.id < best.id)) { best = item; bestScore = value; }
  }
  if (!best) return null;
  used.add(best.id);
  return best.viText ? { en: best.text, id: best.id, vi: best.viText, viId: best.viId } : { en: best.text, id: best.id };
}

/** VOCAB-014: problems with one line of scripts/word-lists/example-replacements.txt, or an empty list. */
export function lineProblems({ word, reason, en, vi }) {
  const problems = [];
  if (!/^[SVT]+$/.test(reason)) problems.push(`reason "${reason}" is not S, V or T`);
  if (!acceptableShape(en)) problems.push('sentence is not 4-16 words of plain prose ending with . ? or !');
  const own = forms(word);
  if (!tokens(en).some(token => own.includes(token))) problems.push(`sentence does not contain "${word}" or a regular inflection`);
  if (blocked(tokens(en), word)) problems.push('sentence uses a blocked word');
  if (!vi || vi.length < 4) problems.push('missing Vietnamese translation');
  return problems;
}
