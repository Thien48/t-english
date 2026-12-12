// VOCAB-015/017: a unit or track word teaches one part of speech of a word, which is not always the word-set row's own
// sense ("light" in a unit is the noun, the A1 row is the adjective). When the word has an extended entry, the Vietnamese
// meaning and English definition come from that part of speech; an optional last cell picks its nth sense (default 1).
import { readFile } from 'node:fs/promises';

export async function loadEntries(dataDir, ids) {
  const entries = {};
  for (const id of ids) {
    try { Object.assign(entries, JSON.parse(await readFile(new URL(`entries/${id}.json`, dataDir), 'utf8'))); } catch { /* level not extended yet */ }
  }
  return entries;
}

// Unit and track lines call modal verbs "verb" and answer words such as "yes" "adverb".
const ENTRY_POS = { noun: ['noun'], verb: ['verb', 'modal'], adjective: ['adj'], adverb: ['adv', 'intj'], preposition: ['prep'], pronoun: ['pron'], determiner: ['det'], conjunction: ['conj'], number: ['num'] };

export function senseOf(entries, fail, word, source, pos, number, where) {
  const entry = entries[word];
  if (!entry) return { en: source.definition, vi: source.vi };
  const group = entry.groups.find(item => ENTRY_POS[pos]?.includes(item.pos));
  if (!group) { fail(`${where}: "${word}" has no ${pos} use in its extended entry`); return { en: source.definition, vi: source.vi }; }
  const senses = group.senses.map((sense, index) => group.main && index === 0 ? { en: source.definition, vi: source.vi } : { en: sense.definition, vi: sense.vi.join(', ') });
  if (!Number.isInteger(number) || number < 1 || number > senses.length) { fail(`${where}: "${word}" ${pos} has no sense ${number}`); return senses[0]; }
  return senses[number - 1];
}
