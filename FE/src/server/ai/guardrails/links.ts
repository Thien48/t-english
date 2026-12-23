// Finds links and markup in text the model wrote (AI-005). This is a filter on known forms, not a guarantee: bare domains and
// forms not listed here pass, so whatever shows these fields must render them as plain text.
import { removeInvisibleCharacters } from "./characters";

// Fold look-alikes (full-width letters and colons, ideographic full stops) and drop invisible characters before matching.
const fold = (value: string): string => removeInvisibleCharacters(value.normalize("NFKC")).replace(/\u3002/g, ".");

const link = /:\/\/|https?:[/\\]|www\.|(?:javascript|data|mailto|vbscript|file|tel):(?=\S)|(?<![\p{L}\p{N}:/])\/\/[\p{L}\p{N}-]+\.|\]\(|\]:/iu;
const markupStart = /<[/!?]?[a-z]|<!/i;

// Whole space-separated words, so nothing glued to a link ("https://a.example'@b.test") can ride along with an allowed one.
const linkWords = (value: string): string[] => value.split(/\s+/).filter(word => link.test(word)).map(word => word.replace(/[.,;:!?]+$/, ""));

export const hasLinkOrMarkup = (value: string): boolean => {
  const folded = fold(value);
  return markupStart.test(folded) || link.test(folded);
};

/**
 * True when a corrected phrase has a link or markup that the quoted phrase does not. A link word must be identical to one in
 * the quote. From the first tag to the end, the text must appear unchanged in the quote, because where a tag ends depends on
 * quoting that this filter does not parse.
 */
export const addsLinkOrMarkup = (quote: string, corrected: string): boolean => {
  const before = fold(quote);
  const after = fold(corrected);
  const tag = markupStart.exec(after);
  if (tag && !before.includes(after.slice(tag.index))) return true;
  const allowed = new Set(linkWords(before));
  return linkWords(after).some(word => !allowed.has(word));
};
