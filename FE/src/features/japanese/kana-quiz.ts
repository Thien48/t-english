import { kanaGroupIds, kanaGroups, lookAlikes, type Kana, type KanaGroup } from './kana';
import { romajiToHiragana } from './romaji';

/**
 * JPN-010: kana recognition practice. Pure logic (no React) so it can be tested: building a round, the four options,
 * checking a typed answer and putting the kana missed earlier first.
 */
export type QuizScript = 'hiragana' | 'katakana' | 'mixed';
export type QuizGroup = KanaGroup | 'all';
export type QuizMode = 'choice' | 'type';
/** `optionKana` is the character each wrong romaji belongs to (in the shown script), `lookAlike` when it is the shown kana's look-alike partner ($option-feedback). */
export type OptionKana = { kana: string; lookAlike: boolean } | null;
export type QuizQuestion = { kana: Kana; script: 'hiragana' | 'katakana'; shown: string; options: string[]; answer: number; optionKana: OptionKana[] };
type Random = () => number;

export const ROUND_SIZE = 20;
export const quizGroups: QuizGroup[] = [...kanaGroupIds, 'all'];

export function kanaPool(group: QuizGroup): Kana[] {
  const groups = group === 'all' ? kanaGroupIds : [group];
  return groups.flatMap(id => kanaGroups[id].flatMap(row => row.cells)).filter((kana): kana is Kana => kana !== null);
}

function shuffle<T>(items: readonly T[], random: Random): T[] {
  const copy = items.slice();
  for (let at = copy.length - 1; at > 0; at--) { const swap = Math.floor(random() * (at + 1)); [copy[at], copy[swap]] = [copy[swap], copy[at]]; }
  return copy;
}

// The look-alike partner of each character (シ ↔ ツ, ぬ ↔ め …), read from the pairs the chart shows.
const partnerOf = new Map<string, string>();
for (const list of lookAlikes) for (let at = 0; at + 1 < list.chars.length; at += 2) {
  const [a, b] = [list.chars[at][0], list.chars[at + 1][0]];
  partnerOf.set(a, b); partnerOf.set(b, a);
}
const toHiragana = (text: string) => text.replace(/[ァ-ヶ]/g, char => String.fromCharCode(char.charCodeAt(0) - 0x60));

/** Three wrong romaji: the look-alike partner first, then kana of the same row or vowel, then any other. */
export function distractors(kana: Kana, shown: string, pool: readonly Kana[], random: Random = Math.random): string[] {
  const all = kanaPool('all');
  const picked: string[] = [];
  const add = (romaji: string | undefined) => { if (romaji && romaji !== kana.romaji && !picked.includes(romaji) && picked.length < 3) picked.push(romaji); };
  const partner = partnerOf.get(shown);
  if (partner) add(all.find(item => item.hiragana === toHiragana(partner))?.romaji);
  const vowel = kana.romaji.at(-1), head = kana.romaji.slice(0, -1);
  for (const item of shuffle(pool.filter(other => other.romaji.slice(0, -1) === head || other.romaji.at(-1) === vowel), random)) add(item.romaji);
  for (const item of shuffle(all, random)) add(item.romaji);
  return picked;
}

/** The character a wrong romaji option spells, in the script being practised. */
function optionKanaOf(romaji: string, kana: Kana, script: 'hiragana' | 'katakana', shown: string): OptionKana {
  if (romaji === kana.romaji) return null;
  const owner = kanaPool('all').find(item => item.romaji === romaji);
  if (!owner) return null;
  const char = script === 'katakana' ? owner.katakana : owner.hiragana;
  return { kana: char, lookAlike: partnerOf.get(shown) === char };
}

/**
 * A round of up to `size` kana without repeats; `missed` (hiragana keys) come first, then the rest at random.
 * In mixed mode each question shows hiragana or katakana at random.
 */
export function buildRound(script: QuizScript, group: QuizGroup, missed: readonly string[] = [], size = ROUND_SIZE, random: Random = Math.random): QuizQuestion[] {
  const pool = kanaPool(group);
  const first = pool.filter(kana => missed.includes(kana.hiragana));
  const rest = shuffle(pool.filter(kana => !missed.includes(kana.hiragana)), random);
  return [...shuffle(first, random), ...rest].slice(0, size).map(kana => {
    const which = script === 'mixed' ? (random() < 0.5 ? 'hiragana' : 'katakana') : script;
    const shown = which === 'katakana' ? kana.katakana : kana.hiragana;
    const options = shuffle([kana.romaji, ...distractors(kana, shown, pool, random)], random);
    return { kana, script: which, shown, options, answer: options.indexOf(kana.romaji), optionKana: options.map(option => optionKanaOf(option, kana, which, shown)) };
  });
}

/** A typed answer is right when it spells the kana in any romaji system (shi/si, tsu/tu, ji/zi), ignoring case and spaces. */
export function isTypedCorrect(kana: Kana, typed: string): boolean {
  const text = typed.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
  if (!text) return false;
  if (text === kana.romaji || text === kana.alt) return true;
  return romajiToHiragana(text) === kana.hiragana;
}
