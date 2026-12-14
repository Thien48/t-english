import styles from "./emphasis.module.css";

/** Japanese characters, full-width forms and the 〜 mark; spaces between two Japanese runs stay inside one run. */
const JAPANESE_RUN = /([　-ヿ㐀-鿿＀-￯～〜]+(?:\s+[　-ヿ㐀-鿿＀-￯～〜]+)*)/;
const WORD = String.raw`(?<![\p{L}\p{N}])[A-Za-z][A-Za-z'’]*(?![\p{L}])`;
/**
 * Grammar formulas such as "If +", "will +" or "V + to": a Latin word next to a +. Arrows are not formulas: lists like
 * "they → have" or "go → gone" stay plain unless the text marks a part with **…** (user feedback 2026-12-11).
 */
const FORMULA = new RegExp(String.raw`((?:${WORD}\s*\+\s*)+${WORD}|${WORD}\s*\+|(?<=\+\s*)${WORD})`, "u");
/** A run of English words in a Vietnamese sentence ("do/does + not", "have been + -ing"), joined by spaces, commas, slashes, + and hyphens. */
const ENGLISH_RUN = new RegExp(String.raw`(?!so\s+sánh)((?:(?<![\p{L}\p{N}])-)?${WORD}(?:[\s,/+\-→]+(?:-ing|-ed|-s|-es|-est|-er|${WORD}))*)`, "u");
/** Vietnamese words that are plain ASCII, so they are not mistaken for English on their own. */
const VIETNAMESE_ASCII = new Set("cho sau danh ra trong khi lai hai quy gian nhau ngay qua nay theo suy anh nam quen bao an nghe sung tin xen xong ai me xin rang quan kinh hay hoa ch gia quanh chia thay trang con sai phim phong mang reo sang chung le loi huong chi ca mua em ba xem".split(" "));

const mark = (text: string, key: number) => <strong key={key} className={styles.mark}>{text}</strong>;
const isVietnamese = (word: string) => VIETNAMESE_ASCII.has(word.toLowerCase());
/** Splits a run into leading Vietnamese words, the English core and trailing Vietnamese words; the core is empty when there is no English. */
function trimRun(run: string): [string, string, string] {
  const words = [...run.matchAll(/[A-Za-z][A-Za-z'’]*/g)];
  const first = words.findIndex(word => !isVietnamese(word[0]));
  if (first < 0) return [run, "", ""];
  let last = words.length - 1;
  while (isVietnamese(words[last][0])) last--;
  let start = words[first].index!; if (run[start - 1] === "-") start--;
  const end = words[last].index! + words[last][0].length;
  return [run.slice(0, start), run.slice(start, end), run.slice(end)];
}

type Options = { japanese?: boolean; formula?: boolean; english?: boolean; terms?: readonly string[]; maxTerms?: number };

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const termPatterns = new WeakMap<readonly string[], RegExp>();
/** One pattern per glossary, longest term first so "quá khứ phân từ" wins over "quá khứ". */
function termPattern(terms: readonly string[]) {
  let pattern = termPatterns.get(terms);
  if (!pattern) {
    pattern = new RegExp(`(?<![\\p{L}])(${[...terms].sort((a, b) => b.length - a.length).map(escapeRegex).join("|")})(?![\\p{L}])`, "giu");
    termPatterns.set(terms, pattern);
  }
  return pattern;
}

/**
 * Explanation text with the grammar that matters in bold colour, as on a teacher's slide: **key phrases** written between
 * double asterisks, Japanese in a Vietnamese/English/Spanish sentence, formulas joined by + or arrows and, with `english`,
 * every run of English words in a Vietnamese sentence.
 */
export function Emphasis({ text, japanese = true, formula = true, english = false, terms, maxTerms = 3 }: { text: string } & Options) {
  let termsUsed = 0;
  const words = (run: string, key: number) => {
    if (english) return run.split(ENGLISH_RUN).map((piece, inner) => {
      if (inner % 2 === 0) return piece;
      const [before, core, after] = trimRun(piece);
      return core ? <span key={key * 100 + inner}>{before}{mark(core, 0)}{after}</span> : piece;
    });
    if (!formula) return run;
    return run.split(FORMULA).map((piece, inner) => inner % 2 === 1 ? mark(piece, key * 100 + inner) : piece);
  };
  // Glossary terms (for example "số nhiều") are bold too, a few per text so the page does not turn into one colour.
  const plain = (run: string, key: number) => {
    if (!terms?.length) return words(run, key);
    const pieces = run.split(termPattern(terms));
    return pieces.map((piece, inner) => {
      if (inner % 2 === 0) return words(piece, key * 100 + inner);
      return termsUsed++ < maxTerms ? mark(piece, key * 100 + inner) : piece;
    });
  };
  return <>{text.split(/\*\*(.+?)\*\*/g).map((part, index) => {
    if (index % 2 === 1) return mark(part, index);
    const runs = japanese ? part.split(JAPANESE_RUN) : [part];
    return runs.map((run, at) => japanese && at % 2 === 1 ? mark(run, index * 1000 + at) : plain(run, index * 1000 + at));
  })}</>;
}

/** The same text without the ** markers, for search and plain-text uses. */
export const plainText = (text: string) => text.replace(/\*\*/g, "");
