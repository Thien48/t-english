/**
 * Romaji search for the Japanese screens (vocabulary, kanji, grammar). A Latin query that is readable as romaji is turned
 * into hiragana (Hepburn and Kunrei spellings: shi/si, chi/ti, tsu/tu, fu/hu, ji/zi, sha/sya…; double consonants → っ;
 * n, nn and n' → ん; "-" → ー), and text is compared in a kana key where katakana is hiragana and ー is the vowel it
 * lengthens (コーヒー → こおひい, so "koohii" finds it). The Latin query is still matched as typed (meanings), so romaji
 * only adds results.
 */
const syllables: Record<string, string> = {
  a: "あ", i: "い", u: "う", e: "え", o: "お",
  ka: "か", ki: "き", ku: "く", ke: "け", ko: "こ", ga: "が", gi: "ぎ", gu: "ぐ", ge: "げ", go: "ご",
  sa: "さ", shi: "し", si: "し", su: "す", se: "せ", so: "そ", za: "ざ", ji: "じ", zi: "じ", zu: "ず", ze: "ぜ", zo: "ぞ",
  ta: "た", chi: "ち", ti: "ち", tsu: "つ", tu: "つ", te: "て", to: "と", da: "だ", di: "ぢ", du: "づ", de: "で", do: "ど",
  na: "な", ni: "に", nu: "ぬ", ne: "ね", no: "の",
  ha: "は", hi: "ひ", fu: "ふ", hu: "ふ", he: "へ", ho: "ほ", ba: "ば", bi: "び", bu: "ぶ", be: "べ", bo: "ぼ", pa: "ぱ", pi: "ぴ", pu: "ぷ", pe: "ぺ", po: "ぽ",
  ma: "ま", mi: "み", mu: "む", me: "め", mo: "も", ya: "や", yu: "ゆ", yo: "よ",
  ra: "ら", ri: "り", ru: "る", re: "れ", ro: "ろ", wa: "わ", wo: "を",
  fa: "ふぁ", fi: "ふぃ", fe: "ふぇ", fo: "ふぉ", ti_: "てぃ", di_: "でぃ", she: "しぇ", je: "じぇ", che: "ちぇ", ve: "ゔぇ", vu: "ゔ",
};
// Contracted sounds: kya, sha/sya, cha/tya/cya, ja/zya/jya …
const rows: [string[], string][] = [[["ky"], "き"], [["gy"], "ぎ"], [["sh", "sy"], "し"], [["j", "zy", "jy"], "じ"], [["ch", "ty", "cy"], "ち"], [["dy"], "ぢ"], [["ny"], "に"], [["hy"], "ひ"], [["by"], "び"], [["py"], "ぴ"], [["my"], "み"], [["ry"], "り"]];
for (const [heads, kana] of rows) for (const head of heads) for (const [vowel, small] of [["a", "ゃ"], ["u", "ゅ"], ["o", "ょ"]]) syllables[head + vowel] ??= kana + small;
const keys = Object.keys(syllables).filter(key => !key.endsWith("_")).sort((a, b) => b.length - a.length);

/** Hiragana for a romaji query, or null when the text is not romaji (other letters, digits, kana). */
export function romajiToHiragana(input: string): string | null {
  const text = input.normalize("NFKC").toLowerCase().replace(/[āâ]/g, "aa").replace(/[īî]/g, "ii").replace(/[ūû]/g, "uu").replace(/[ēê]/g, "ee").replace(/[ōô]/g, "ou").replace(/\s+/g, "");
  // A query needs a vowel to be romaji, except ん alone ("n", "nn").
  if (!/^[a-z'\-]+$/.test(text) || !(/[aeiou]/.test(text) || /^n+'?$/.test(text))) return null;
  let out = "", at = 0;
  while (at < text.length) {
    const rest = text.slice(at), char = rest[0];
    if (char === "-") { out += "ー"; at++; continue; }
    if (char === "'") { at++; continue; }
    // Double consonant (kk, tt, tch) → っ; "nn" is ん.
    if (char !== "n" && /[bcdfghjkmprstvwz]/.test(char) && (rest[1] === char || (char === "t" && rest.startsWith("tch")))) { out += "っ"; at++; continue; }
    if (char === "n" && (rest[1] === "n" || rest[1] === "'" || rest.length === 1 || !/[aeiouy]/.test(rest[1]))) { out += "ん"; at += rest[1] === "n" || rest[1] === "'" ? 2 : 1; continue; }
    if (char === "m" && /[bmp]/.test(rest[1] ?? "")) { out += "ん"; at++; continue; }
    const key = keys.find(candidate => rest.startsWith(candidate));
    if (!key) return null;
    out += syllables[key]; at += key.length;
  }
  return out;
}

const vowelOf = new Map<string, string>();
for (const [romaji, kana] of Object.entries(syllables)) vowelOf.set(kana.at(-1)!, { a: "あ", i: "い", u: "う", e: "え", o: "お" }[romaji.replace("_", "").at(-1)!] ?? "");
for (const [small, vowel] of [["ゃ", "あ"], ["ゅ", "う"], ["ょ", "お"], ["ぁ", "あ"], ["ぃ", "い"], ["ぅ", "う"], ["ぇ", "え"], ["ぉ", "お"]]) vowelOf.set(small, vowel);

/** Katakana → hiragana, ー → the vowel it lengthens, and spaces removed: the form romaji queries are compared in. */
export function kanaKey(text: string): string {
  const hiragana = text.normalize("NFKC").replace(/[ァ-ヶ]/g, char => String.fromCharCode(char.charCodeAt(0) - 0x60)).replace(/\s+/g, "");
  let out = "";
  for (const char of hiragana) out += char === "ー" ? vowelOf.get(out.at(-1) ?? "") ?? "ー" : char;
  return out;
}

/** True when `query` is romaji and its kana appears in `kanaText`. */
export function matchesRomaji(kanaText: string, query: string): boolean {
  const kana = romajiToHiragana(query);
  return Boolean(kana) && kanaKey(kanaText).includes(kanaKey(kana!));
}
