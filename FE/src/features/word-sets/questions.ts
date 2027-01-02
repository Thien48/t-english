import { sharesSense } from '@/lib/meaning-senses';
import type { SetWord, WordEntries } from './data-types';
import { normalizeAnswer, shuffle, type PracticeMode, type Question, type QuestionKind } from './practice';

/**
 * VOCAB-019 question sets (pure). Easy has 20 questions and Hard 30, whatever the size of the set: every word is asked
 * before any word is asked again, and a repeated word comes back as another kind of question.
 *
 * Trick questions are spread through the run and grow harder along it:
 *  1. options of the same kind of word from the same set;
 *  2. one option that looks like the answer (quite / quiet) or means the opposite;
 *  3. several of those, or another form of the word inside a sentence (safe / safely).
 * A trick never makes a question unfair: words that mean the same (shared gloss sense, synonyms, same word family) are
 * kept out, and a sentence always comes with its translation or the meaning of the missing word (Hard shows only the
 * English definition until the answer is given).
 */
export const QUESTION_COUNT: Record<PracticeMode, number> = { easy: 20, hard: 30 };
const PLAN: Record<PracticeMode, Partial<Record<QuestionKind, number>>> = {
  easy: { meaning: 5, word: 4, gap: 5, check: 3, fill: 3 },
  hard: { meaning: 4, word: 4, definition: 4, gap: 9, gapFill: 4, fill: 3, check: 2 },
};
/** How many questions of each trick level a run asks for. */
const TRICKS: Record<PracticeMode, Record<1 | 2 | 3, number>> = { easy: { 1: 3, 2: 2, 3: 1 }, hard: { 1: 4, 2: 6, 3: 5 } };

const key = (word: SetWord) => word.word.toLocaleLowerCase('en');
export const wordPattern = /[\p{L}]+(?:['’-][\p{L}]+)*/gu;

/** A definition used as a clue must not spell out the answer ("campus: … a university campus"). */
export function maskWord({ word, definition }: SetWord) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Endings only from three letters on: "I" + "s" is not a form of "I".
  const ending = word.length > 2 ? '(?:s|es|d|ed|r|ing|ly)?' : '';
  return definition.replace(new RegExp(`(?<![\\p{L}])${escaped}${ending}(?![\\p{L}])`, 'giu'), '___');
}

/** The example with the word taken out, when the word stands in it exactly once and in this very form. */
export function gapOf(word: SetWord): { before: string; after: string } | null {
  const text = word.example?.en;
  if (!text) return null;
  const escaped = word.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const found = [...text.matchAll(new RegExp(`(?<![\\p{L}'’-])${escaped}(?![\\p{L}'’-])`, 'giu'))];
  return found.length === 1 ? { before: text.slice(0, found[0].index), after: text.slice(found[0].index + found[0][0].length) } : null;
}

/** Edit distance where swapping two neighbours counts once (form / from), given up above `limit`. */
function distance(a: string, b: string, limit: number) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let older: number[] = []; let last = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], older[j - 2] + 1);
    }
    older = last; last = row;
  }
  return last[b.length];
}
// Which letters a word has, as bits: words that differ in many letters need no edit distance.
const letters = new Map<string, number>();
function lettersOf(word: string) {
  let bits = letters.get(word);
  if (bits === undefined) { bits = 0; for (let i = 0; i < word.length; i++) bits |= 1 << (word.charCodeAt(i) % 32); letters.set(word, bits); }
  return bits;
}
export function looksLike(a: string, b: string) {
  const short = Math.min(a.length, b.length);
  if (short < 3 || a === b) return false;
  const limit = short >= 6 ? 2 : 1;
  if (Math.abs(a.length - b.length) > limit) return false;
  let apart = 0; for (let bits = lettersOf(a) ^ lettersOf(b); bits; bits &= bits - 1) if (++apart > limit * 2) return false;
  return distance(a, b, limit) <= limit;
}

/** How two words relate, from the glosses and (when they could be loaded) the extended entries. */
export function relations(entries: WordEntries | null) {
  const list = (word: SetWord, field: 'synonyms' | 'antonyms') => new Set((entries?.[word.word]?.groups ?? []).flatMap(group => group[field] ?? []).map(value => value.toLocaleLowerCase('en')));
  const cache = new Map<string, { synonyms: Set<string>; antonyms: Set<string>; family: Set<string> }>();
  const of = (word: SetWord) => {
    let known = cache.get(word.word);
    if (!known) cache.set(word.word, known = { synonyms: list(word, 'synonyms'), antonyms: list(word, 'antonyms'), family: new Set((entries?.[word.word]?.family ?? []).map(value => value.toLocaleLowerCase('en'))) });
    return known;
  };
  const sameFamily = (a: SetWord, b: SetWord) => {
    const [x, y] = [key(a), key(b)];
    if (of(a).family.has(y) || of(b).family.has(x)) return true;
    const short = Math.min(x.length, y.length); let shared = 0;
    while (shared < short && x[shared] === y[shared]) shared++;
    return shared >= Math.max(3, short - 2) && shared >= 4 || (short >= 3 && shared === short);
  };
  /** Could both be right? Then one may never be offered against the other. */
  const sameMeaning = (a: SetWord, b: SetWord) => {
    if (sharesSense(a.vi, b.vi) || normalizeAnswer(a.definition) === normalizeAnswer(b.definition)) return true;
    const [x, y] = [of(a), of(b)];
    if (x.synonyms.has(key(b)) || y.synonyms.has(key(a))) return true;
    for (const value of x.synonyms) if (y.synonyms.has(value)) return true;
    return false;
  };
  const opposite = (a: SetWord, b: SetWord) => of(a).antonyms.has(key(b)) || of(b).antonyms.has(key(a));
  return { sameFamily, sameMeaning, opposite };
}

// Forms that can never stand in each other's place: "She drives ___" takes safely, not safe.
const otherForm = (a?: string, b?: string) => [a, b].sort().join() === 'noun,verb' || (a === 'verb' && b === 'adv') || (a === 'adv' && b === 'verb') || (a === 'noun' && b === 'adv') || (a === 'adv' && b === 'noun');

export type RunInput = { mode: PracticeMode; words: SetWord[]; pool: SetWord[]; entries: WordEntries | null; useVietnamese: boolean; /** Words of other levels, only used as look-alikes and opposites. */ extra?: Iterable<SetWord> };

export function buildRun({ mode, words, pool, entries, useVietnamese, extra = [] }: RunInput, random: () => number = Math.random): Question[] {
  const count = QUESTION_COUNT[mode];
  const { sameFamily, sameMeaning, opposite } = relations(entries);
  const meaningOf = (word: SetWord) => useVietnamese ? word.vi : word.definition;

  // 1. Which word gets which kind.
  const plan = { ...PLAN[mode] };
  // Without Vietnamese the meaning already is the English definition.
  if (!useVietnamese) { plan.word = (plan.word ?? 0) + (plan.definition ?? 0); delete plan.definition; }
  const slots = shuffle(Object.entries(plan).flatMap(([kind, n]) => Array<QuestionKind>(n!).fill(kind as QuestionKind)), random);
  const kinds = (['meaning', 'word', 'definition', 'gap', 'gapFill', 'fill', 'check'] as const).filter(kind => useVietnamese || kind !== 'definition');
  const asked = new Map<string, QuestionKind[]>(words.map(word => [word.word, []]));
  const chosen: { word: SetWord; kind: QuestionKind; again: number }[] = [];
  let turn: SetWord[] = [];
  while (chosen.length < count) {
    if (!turn.length) turn = shuffle(words, random);
    const word = turn.shift()!; const used = asked.get(word.word)!; const gap = gapOf(word);
    const open = (kind: QuestionKind) => !used.includes(kind) && (gap !== null || (kind !== 'gap' && kind !== 'gapFill'));
    const at = slots.findIndex(open);
    // A very small set runs out of kinds: then a kind returns with other options.
    const kind = at >= 0 ? slots.splice(at, 1)[0] : shuffle(kinds.filter(open), random)[0] ?? shuffle(['meaning', 'word', 'check'] as const, random)[0];
    chosen.push({ word, kind, again: used.filter(value => value === kind).length });
    used.push(kind);
  }

  // 2. The options, with a trick where one is planned.
  const inSet = new Set(words.map(word => word.word));
  const others = [...words, ...pool.filter(word => !inSet.has(word.word))];
  const known = new Set(others.map(word => word.word));
  const wide = [...others, ...[...extra].filter(word => !known.has(word.word))];
  const tricky = (word: SetWord, kind: QuestionKind) => wide.filter(other => {
    if (other.word === word.word) return false;
    const near = sameFamily(word, other) ? kind === 'gap' && otherForm(word.pos, other.pos) : opposite(word, other) || looksLike(key(word), key(other));
    return near && !sameMeaning(word, other);
  });
  const choice = shuffle(chosen.filter(item => item.kind !== 'fill' && item.kind !== 'gapFill'), random).map(item => ({ item, near: shuffle(tricky(item.word, item.kind), random) }));
  const level = new Map<object, { level: 1 | 2 | 3; near: SetWord[] }>();
  const wanted = { ...TRICKS[mode] };
  for (const { item, near } of [...choice].sort((a, b) => b.near.length - a.near.length)) {
    const strong = near.length >= 2 || (item.kind === 'gap' && near.some(other => sameFamily(item.word, other)));
    const pick = item.kind === 'check' ? (near.length && wanted[2] ? 2 : null) : strong && wanted[3] ? 3 : near.length && wanted[2] ? 2 : near.length ? null : wanted[1] ? 1 : null;
    if (pick) { wanted[pick]--; level.set(item, { level: pick, near }); }
  }
  // Words without a look-alike or an opposite leave room for the simplest trick, so a run keeps its share of them.
  let left = wanted[1] + wanted[2] + wanted[3];
  for (const { item, near } of choice) if (left > 0 && item.kind !== 'check' && !level.has(item)) { level.set(item, { level: 1, near }); left--; }

  const built = chosen.map((item): Question => {
    const { word, kind, again } = item;
    const trick = level.get(item); const base = { id: `${kind}:${word.word}${again ? `#${again + 1}` : ''}`, kind, word, trick: trick?.level ?? 0 as const };
    const gap = kind === 'gap' || kind === 'gapFill' ? gapOf(word)! : undefined;
    if (kind === 'fill' || kind === 'gapFill') return { ...base, gap, options: [], answer: word.word };
    const fits = (other: SetWord) => other.word !== word.word && !sameFamily(word, other) && !sameMeaning(word, other);
    const samePos = (other: SetWord) => other.pos === word.pos;
    const set = shuffle(words, random); const rest = shuffle(others.slice(words.length), random);
    const plain = kind === 'gap' || trick ? [...set.filter(samePos), ...rest.filter(samePos), ...set, ...rest] : [...set, ...rest];
    if (kind === 'check') {
      // The claim is wrong in a trick, otherwise it is a coin toss.
      const claimed = trick ? trick.near[0] : random() < .5 ? plain.find(fits) : word;
      return { ...base, claim: meaningOf(claimed ?? word), options: ['true', 'false'], answer: claimed && claimed !== word ? 'false' : 'true', ...(claimed && claimed !== word ? { claimWord: claimed } : {}) };
    }
    const pick = (other: SetWord) => kind === 'meaning' ? meaningOf(other) : other.word;
    const answer = pick(word); const seen = new Set([normalizeAnswer(answer)]); const wrong: SetWord[] = [];
    const near = trick && trick.level > 1 ? trick.near.slice(0, trick.level === 2 ? 1 : 3) : [];
    for (const other of [...near, ...plain]) {
      if (wrong.length === 3) break;
      if (!near.includes(other) && !fits(other)) continue;
      const value = normalizeAnswer(pick(other));
      // Two wrong options that mean the same would give each other away.
      if (seen.has(value) || (kind === 'meaning' && wrong.some(taken => sharesSense(taken.vi, other.vi)))) continue;
      seen.add(value); wrong.push(other);
    }
    const options = shuffle([answer, ...wrong.map(pick)], random);
    const owners = new Map(wrong.map(other => [pick(other), other]));
    return { ...base, gap, answer, options, optionWords: options.map(option => option === answer ? null : owners.get(option) ?? null) };
  });
  return arrange(built, random);
}

/** Tricks evenly spread and growing harder; a word never follows itself when that can be avoided. */
function arrange(questions: Question[], random: () => number): Question[] {
  const tricks = shuffle(questions.filter(question => question.trick), random).sort((a, b) => a.trick - b.trick);
  const plain = shuffle(questions.filter(question => !question.trick), random);
  const result: Question[] = [];
  for (let i = 0, placed = 0; i < questions.length; i++) {
    // The run opens with an ordinary question.
    const due = Math.floor((i + .5) * tricks.length / questions.length) > placed - (plain.length ? 0 : 1);
    const source = (due && tricks.length > placed) || !plain.length ? tricks : plain;
    const from = source === tricks ? placed : 0;
    const at = source.findIndex((question, index) => index >= from && question.word.word !== result[i - 1]?.word.word && (source === plain || question.trick === tricks[placed].trick));
    const index = at < 0 ? from : at;
    if (source === tricks) { [tricks[placed], tricks[index]] = [tricks[index], tricks[placed]]; result.push(tricks[placed++]); }
    else result.push(plain.splice(index, 1)[0]);
  }
  // Move a word that still follows itself to another place of the same trick level.
  const clash = (at: number) => [at, at + 1].some(i => i > 0 && i < result.length && result[i].word.word === result[i - 1].word.word);
  for (let i = 1; i < result.length; i++) if (result[i].word.word === result[i - 1].word.word)
    for (let j = 0; j < result.length; j++) {
      if (result[j].trick !== result[i].trick || j === i) continue;
      [result[i], result[j]] = [result[j], result[i]];
      if (!clash(i) && !clash(j)) break;
      [result[i], result[j]] = [result[j], result[i]];
    }
  return result;
}
