import type { Locale } from "./messages";
type Copy = { letters: (count: number) => string; hint: string; moreHint: string; hintFirst: (letter: string) => string; hintEnds: (first: string, last: string) => string; hintsUsed: string; hintNote: string };
export const gapHintCopy: Record<Locale, Copy> = {
  en: { letters: count => `${count} ${count === 1 ? "letter" : "letters"}`, hint: "Show hint", moreHint: "More hint", hintFirst: letter => `Starts with “${letter}”`, hintEnds: (first, last) => `Starts with “${first}” and ends with “${last}”`, hintsUsed: "Hints used", hintNote: "Hints are optional and only for this attempt." },
  vi: { letters: count => `${count} chữ cái`, hint: "Xem gợi ý", moreHint: "Gợi ý thêm", hintFirst: letter => `Bắt đầu bằng “${letter}”`, hintEnds: (first, last) => `Bắt đầu bằng “${first}” và kết thúc bằng “${last}”`, hintsUsed: "Số gợi ý đã dùng", hintNote: "Gợi ý là tùy chọn và chỉ áp dụng cho lượt này." },
  es: { letters: count => `${count} ${count === 1 ? "letra" : "letras"}`, hint: "Ver pista", moreHint: "Más pista", hintFirst: letter => `Empieza con «${letter}»`, hintEnds: (first, last) => `Empieza con «${first}» y termina con «${last}»`, hintsUsed: "Pistas usadas", hintNote: "Las pistas son opcionales y solo valen para este intento." },
  ja: { letters: count => `${count}文字`, hint: "ヒントを見る", moreHint: "さらにヒント", hintFirst: letter => `「${letter}」で始まります`, hintEnds: (first, last) => `「${first}」で始まり「${last}」で終わります`, hintsUsed: "使ったヒント", hintNote: "ヒントは任意で、今回の挑戦だけに適用されます。" },
};
export function answerLetters(answer: string) { return [...answer].filter(char => /\p{L}/u.test(char)); }
// Level 1 reveals the first letter; level 2 also reveals the last. Non-letters stay visible.
export function hintPattern(answer: string, level: 1 | 2) {
  const letters = answerLetters(answer); let seen = 0;
  return [...answer].map(char => {
    if (!/\p{L}/u.test(char)) return char;
    const index = seen++; return index === 0 || (level === 2 && index === letters.length - 1 && letters.length > 1) ? char : "_";
  }).join(" ");
}
