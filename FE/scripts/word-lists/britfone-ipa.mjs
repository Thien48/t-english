// British IPA: Britfone (MIT) writes the stress mark before the stressed vowel ("ə b ˈaʊ t"); dictionaries put it
// before the syllable ("əˈbaʊt"), so the mark moves in front of the longest legal onset before that vowel.
const VOWEL = /[aeiouæɑɒɔəɛɜɪʊʌɐ]/;
// Britfone symbols → the symbols the IPA Lab teaches (/r/, /ʌ/, /e/, /eə/).
const SYMBOLS = { 'ɹ': 'r', 'ɐ': 'ʌ', 'ɛ': 'e', 'ɛə': 'eə' };
const ONSET2 = new Set(['pl', 'pr', 'pj', 'bl', 'br', 'bj', 'tr', 'tj', 'tw', 'dr', 'dj', 'dw', 'kl', 'kr', 'kj', 'kw', 'gl', 'gr', 'gj', 'gw', 'fl', 'fr', 'fj', 'θr', 'θw', 'ʃr', 'sp', 'st', 'sk', 'sm', 'sn', 'sl', 'sw', 'sj', 'sf', 'mj', 'nj', 'hj', 'vj', 'lj', 'zj']);
const ONSET3 = new Set(['spl', 'spr', 'spj', 'str', 'stj', 'skr', 'skw', 'skj', 'skl']);
export function britfoneToIpa(raw) {
  const tokens = raw.trim().split(/\s+/);
  const plain = tokens.map(token => { const bare = token.replace(/[ˈˌ]/g, ''); return SYMBOLS[bare] ?? bare; });
  // One-syllable words carry no stress mark in dictionaries.
  if (plain.filter(part => VOWEL.test(part)).length <= 1) return plain.join('');
  const marks = new Map(); let lastVowel = -1;
  tokens.forEach((token, index) => {
    const mark = token.match(/[ˈˌ]/)?.[0];
    if (mark) {
      const consonants = plain.slice(lastVowel + 1, index);
      let take = 0;
      if (lastVowel === -1) take = consonants.length;
      else for (let n = Math.min(3, consonants.length); n >= 1; n--) {
        const seq = consonants.slice(consonants.length - n).join('');
        if (n === 1 ? seq !== 'ŋ' : (n === 2 ? ONSET2 : ONSET3).has(seq)) { take = n; break; }
      }
      marks.set(index - take, mark);
    }
    if (VOWEL.test(plain[index])) lastVowel = index;
  });
  return plain.map((part, index) => (marks.get(index) ?? '') + part).join('');
}
