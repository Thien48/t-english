/**
 * JPN-009: the kana chart. Rows follow the traditional order (a i u e o); null is an empty cell (や row, わ row).
 * Katakana is derived from hiragana (the code points are exactly 0x60 apart), so every pair is an exact counterpart.
 * Romaji is Hepburn; `alt` is the spelling typed on a keyboard where it differs (ぢ "di", づ "du").
 */
export type Kana = { hiragana: string; katakana: string; romaji: string; alt?: string };
export type KanaRow = { id: string; cells: (Kana | null)[] };
export type KanaGroup = "basic" | "voiced" | "combo";

export const toKatakana = (hiragana: string) => hiragana.replace(/[ぁ-ゖ]/g, char => String.fromCharCode(char.charCodeAt(0) + 0x60));
const k = (hiragana: string, romaji: string, alt?: string): Kana => ({ hiragana, katakana: toKatakana(hiragana), romaji, ...(alt ? { alt } : {}) });
const row = (id: string, ...cells: (Kana | null)[]): KanaRow => ({ id, cells });

export const kanaGroups: Record<KanaGroup, KanaRow[]> = {
  basic: [
    row("a", k("あ", "a"), k("い", "i"), k("う", "u"), k("え", "e"), k("お", "o")),
    row("ka", k("か", "ka"), k("き", "ki"), k("く", "ku"), k("け", "ke"), k("こ", "ko")),
    row("sa", k("さ", "sa"), k("し", "shi"), k("す", "su"), k("せ", "se"), k("そ", "so")),
    row("ta", k("た", "ta"), k("ち", "chi"), k("つ", "tsu"), k("て", "te"), k("と", "to")),
    row("na", k("な", "na"), k("に", "ni"), k("ぬ", "nu"), k("ね", "ne"), k("の", "no")),
    row("ha", k("は", "ha"), k("ひ", "hi"), k("ふ", "fu"), k("へ", "he"), k("ほ", "ho")),
    row("ma", k("ま", "ma"), k("み", "mi"), k("む", "mu"), k("め", "me"), k("も", "mo")),
    row("ya", k("や", "ya"), null, k("ゆ", "yu"), null, k("よ", "yo")),
    row("ra", k("ら", "ra"), k("り", "ri"), k("る", "ru"), k("れ", "re"), k("ろ", "ro")),
    row("wa", k("わ", "wa"), null, null, null, k("を", "wo")),
    row("n", k("ん", "n"), null, null, null, null),
  ],
  voiced: [
    row("ga", k("が", "ga"), k("ぎ", "gi"), k("ぐ", "gu"), k("げ", "ge"), k("ご", "go")),
    row("za", k("ざ", "za"), k("じ", "ji"), k("ず", "zu"), k("ぜ", "ze"), k("ぞ", "zo")),
    row("da", k("だ", "da"), k("ぢ", "ji", "di"), k("づ", "zu", "du"), k("で", "de"), k("ど", "do")),
    row("ba", k("ば", "ba"), k("び", "bi"), k("ぶ", "bu"), k("べ", "be"), k("ぼ", "bo")),
    row("pa", k("ぱ", "pa"), k("ぴ", "pi"), k("ぷ", "pu"), k("ぺ", "pe"), k("ぽ", "po")),
  ],
  combo: [
    ["kya", "き", "ky"], ["sha", "し", "sh"], ["cha", "ち", "ch"], ["nya", "に", "ny"], ["hya", "ひ", "hy"], ["mya", "み", "my"],
    ["rya", "り", "ry"], ["gya", "ぎ", "gy"], ["ja", "じ", "j"], ["bya", "び", "by"], ["pya", "ぴ", "py"],
  ].map(([id, base, head]) => row(id, k(`${base}ゃ`, `${head}a`), k(`${base}ゅ`, `${head}u`), k(`${base}ょ`, `${head}o`))),
};
export const kanaGroupIds = ["basic", "voiced", "combo"] as const;
export const kanaCount = (group: KanaGroup) => kanaGroups[group].flatMap(item => item.cells).filter(Boolean).length;

/** Pairs learners mix up, with the romaji that tells them apart. */
export const lookAlikes: { script: "katakana" | "hiragana"; chars: [string, string][] }[] = [
  { script: "katakana", chars: [["シ", "shi"], ["ツ", "tsu"], ["ソ", "so"], ["ン", "n"], ["ク", "ku"], ["ケ", "ke"], ["ウ", "u"], ["ワ", "wa"], ["ス", "su"], ["ヌ", "nu"]] },
  { script: "hiragana", chars: [["ぬ", "nu"], ["め", "me"], ["ね", "ne"], ["れ", "re"], ["は", "ha"], ["ほ", "ho"], ["る", "ru"], ["ろ", "ro"], ["い", "i"], ["り", "ri"]] },
];
