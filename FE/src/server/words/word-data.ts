import "server-only";

// Port of com.tenglish.vocabulary.notes.WordData (term, part of speech and source-URL rules shared by lookup and notes).
export class InvalidWordError extends Error { constructor(message = "Invalid word request.") { super(message); this.name = "InvalidWordError"; } }

const TERM = /^[A-Za-z]+(?:['-][A-Za-z]+)*(?: [A-Za-z]+(?:['-][A-Za-z]+)*){0,4}$/;
const PARTS_OF_SPEECH = new Set(["", "noun", "proper noun", "verb", "auxiliary verb", "adjective", "adverb", "pronoun", "preposition", "conjunction",
  "interjection", "determiner", "article", "numeral", "particle", "phrase", "expression", "prefix", "suffix", "abbreviation"]);
const SOURCE_HOSTS = new Set(["dictionaryapi.dev", "api.dictionaryapi.dev", "en.wiktionary.org", "creativecommons.org", "mymemory.translated.net"]);

export function term(raw: unknown): string {
  if (typeof raw !== "string") throw new InvalidWordError("English term is required.");
  const value = raw.trim().replace(/’/g, "'").replace(/\s+/g, " ");
  if (value.length > 80 || !TERM.test(value)) throw new InvalidWordError("Use one to five English words, up to 80 characters.");
  return value;
}

export const normalized = (value: unknown) => term(value).toLowerCase();

export function partOfSpeech(raw: unknown): string {
  const value = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (!PARTS_OF_SPEECH.has(value)) throw new InvalidWordError("Unsupported part of speech.");
  return value;
}

/** Accepts only HTTPS links to the approved reference hosts; throws otherwise. Empty stays empty. */
export function source(value: string): string {
  if (value === "") return "";
  let url: URL;
  try { url = new URL(value); } catch { throw new InvalidWordError("Unsupported source URL."); }
  if (url.protocol !== "https:" || url.username || url.password || (url.port !== "" && url.port !== "443") || !SOURCE_HOSTS.has(url.hostname)
    || url.href.length > 500) throw new InvalidWordError("Unsupported source URL.");
  // Java returns the input unchanged when it is already ASCII; only non-ASCII input is percent-encoded.
  return /^[\x21-\x7e]+$/.test(value) ? value : url.href;
}

/** Display-only provider URLs: invalid values are dropped rather than failing the lookup. */
export function safeSource(value: string): string {
  try { return source(value); } catch { return ""; }
}
