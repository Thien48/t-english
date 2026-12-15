import { loadLevel, type LevelId, type SetWord } from './data-types';
import { wordPattern } from './questions';

/**
 * VOCAB-019: meanings for the words of a practice sentence, from the word sets already on the site (no request, works
 * for guests). The everyday levels plus the level being studied; each is its own chunk and is kept once loaded.
 */
const EVERYDAY: LevelId[] = ['a1', 'a2', 'b1'];
export type SentenceWords = ReadonlyMap<string, SetWord>;

export async function loadSentenceWords(level: LevelId | undefined): Promise<SentenceWords> {
  const ids = [...new Set([...EVERYDAY, ...(level ? [level] : [])])];
  const words = new Map<string, SetWord>();
  // A level that fails to load only leaves its words without a translation.
  for (const result of await Promise.allSettled(ids.map(loadLevel))) if (result.status === 'fulfilled')
    for (const topic of result.value.topics) for (const set of topic.sets) for (const word of set.words) {
      const key = word.word.toLocaleLowerCase('en');
      if (!words.has(key)) words.set(key, word);
    }
  return words;
}

const irregular: Record<string, string> = Object.fromEntries(Object.entries({
  be: 'am is are was were been being', have: 'has had', do: 'does did done', go: 'went gone goes', get: 'got gotten', make: 'made', take: 'took taken', come: 'came', see: 'saw seen', know: 'knew known',
  think: 'thought', give: 'gave given', find: 'found', tell: 'told', say: 'said', leave: 'left', feel: 'felt', keep: 'kept', begin: 'began begun', bring: 'brought', buy: 'bought', catch: 'caught', teach: 'taught',
  write: 'wrote written', speak: 'spoke spoken', break: 'broke broken', choose: 'chose chosen', drive: 'drove driven', eat: 'ate eaten', fall: 'fell fallen', fly: 'flew flown', forget: 'forgot forgotten', grow: 'grew grown',
  hear: 'heard', hold: 'held', lose: 'lost', meet: 'met', pay: 'paid', run: 'ran', sell: 'sold', send: 'sent', sit: 'sat', sleep: 'slept', spend: 'spent', stand: 'stood', swim: 'swam swum', understand: 'understood',
  wear: 'wore worn', win: 'won', build: 'built', lend: 'lent', lead: 'led', mean: 'meant', ride: 'rode ridden', rise: 'rose risen', sing: 'sang sung', throw: 'threw thrown', wake: 'woke woken', draw: 'drew drawn',
  child: 'children', man: 'men', woman: 'women', person: 'people', foot: 'feet', tooth: 'teeth', mouse: 'mice', good: 'better best', bad: 'worse worst', die: 'dying', lie: 'lying',
}).flatMap(([base, forms]) => forms.split(' ').map(form => [form, base])));

function baseForms(word: string): string[] {
  const bases: string[] = [];
  const add = (ending: string, ...replacements: string[]) => {
    if (!word.endsWith(ending) || word.length - ending.length < 3) return;
    const stem = word.slice(0, -ending.length);
    for (const value of replacements) bases.push(stem + value);
    // stopped, running, bigger: the doubled letter goes.
    if (ending !== 's' && ending !== 'es' && /([^aeiou])\1$/.test(stem)) bases.push(stem.slice(0, -1));
  };
  add('ies', 'y'); add('ied', 'y'); add('ier', 'y'); add('iest', 'y');
  add('s', ''); add('es', ''); add('ed', '', 'e'); add('ing', '', 'e'); add('er', '', 'e'); add('est', '', 'e');
  return bases;
}

/** The entries for a word as it stands in a sentence: an irregular form first (found: find), then the exact word, then its base form. */
export function entriesFor(token: string, words: SentenceWords, atStart = false): SetWord[] {
  const text = token.replace(/’/g, "'").replace(/'s$/i, ''); const key = text.toLocaleLowerCase('en');
  // A capital inside a sentence is a name, unless the word is always written that way (Monday, I).
  const name = !atStart && /^\p{Lu}/u.test(text);
  const allowed = (word: SetWord | undefined): word is SetWord => Boolean(word) && (!name || /^\p{Lu}/u.test(word!.word));
  const found = [Object.hasOwn(irregular, key) ? words.get(irregular[key]) : undefined, words.get(key)].filter(allowed);
  if (found.length) return [...new Set(found)];
  for (const base of baseForms(key)) { const word = words.get(base); if (allowed(word)) return [word]; }
  return [];
}

export type SentencePart = { text: string; entries: SetWord[] };
/** Splits a sentence into words with a known meaning and everything else. `startsSentence` is false after a blank. */
export function splitWords(text: string, words: SentenceWords | null, startsSentence = true): SentencePart[] {
  const parts: SentencePart[] = []; let at = 0;
  const plain = (value: string) => { if (!value) return; const last = parts[parts.length - 1]; if (last && !last.entries.length) last.text += value; else parts.push({ text: value, entries: [] }); };
  for (const match of text.matchAll(wordPattern)) {
    const lead = text.slice(0, match.index);
    const entries = words ? entriesFor(match[0], words, /[.!?]["'”’)]*\s+["'“‘(]*$/.test(lead) || (startsSentence && !/[\p{L}\p{N}]/u.test(lead))) : [];
    plain(text.slice(at, match.index));
    if (entries.length) parts.push({ text: match[0], entries }); else plain(match[0]);
    at = match.index + match[0].length;
  }
  plain(text.slice(at));
  return parts;
}
