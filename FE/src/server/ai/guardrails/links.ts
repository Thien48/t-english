// Finds links and markup in text the model wrote (AI-005). This is a filter on known forms, not a guarantee: bare domains and
// forms not listed here pass, so whatever shows these fields must render them as plain text.
import { removeInvisibleCharacters } from "./characters";

// Fold look-alikes (full-width letters and colons, ideographic full stops) and drop invisible characters before matching.
const fold = (value: string): string => removeInvisibleCharacters(value.normalize("NFKC")).replace(/\u3002/g, ".");

const link = /:\/\/|https?:[/\\]|(?<!\p{L})www\.|(?<!\p{L})(?:javascript|data|mailto|vbscript|file|tel|xmpp|sms):(?=\S)|(?<![\p{L}\p{N}:])[/\\]{2,}[\p{L}\p{N}-]+\.|[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+\.\p{L}{2,}|\]\(|\]:/iu;
const markupStart = /<[/!?]?[a-z]|<!/i;

// Words are split on plain spaces and line breaks only, before folding, and compared as written. Splitting after folding, or on
// every kind of space, would let text glued to an allowed link ("https://a.example´@b.test") fall into a separate word.
const linkWords = (value: string): string[] =>
  value.split(/[ \t\r\n]+/).filter(word => link.test(fold(word))).map(word => word.replace(/[.,;:!?]+$/, ""));

export const hasLinkOrMarkup = (value: string): boolean => {
  const folded = fold(value);
  return markupStart.test(folded) || link.test(folded);
};

/**
 * True when a corrected phrase has a link or markup that the quoted phrase does not. A link word must be identical to one in
 * the quote. From the first "<" to the end, the text must appear unchanged in the quote, because where a tag ends depends on
 * quoting that this filter does not parse. Pass both strings with their original spacing.
 */
export const addsLinkOrMarkup = (quote: string, corrected: string): boolean => {
  if (markupStart.test(fold(corrected)) && !quote.includes(corrected.slice(corrected.search(/[<\uFE64\uFF1C]/)))) return true;
  const allowed = new Set(linkWords(quote));
  return linkWords(corrected).some(word => !allowed.has(word));
};
