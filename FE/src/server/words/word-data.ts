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

export type WordInput = Readonly<{
  term: string; ipa: string; meaningEn: string; meaningVi: string; meaningEs: string; example: string; sourceTitle: string; sourceUrl: string;
  licenseName: string; licenseUrl: string; translationSource: string; partOfSpeech: string;
}>;
const WORD_FIELDS = new Set(["term", "ipa", "meaningEn", "meaningVi", "meaningEs", "example", "sourceTitle", "sourceUrl", "licenseName", "licenseUrl", "translationSource", "partOfSpeech"]);

/** Exact-field word note body (WordData.parse): unknown or non-text fields, oversize values and control characters are rejected. */
export function parseWord(body: unknown): WordInput {
  if (typeof body !== "object" || body === null || Array.isArray(body) || Object.keys(body).some(key => !WORD_FIELDS.has(key))) throw new InvalidWordError("Unsupported word fields.");
  const record = body as Record<string, unknown>;
  const text = (key: string, limit: number): string => {
    const value = record[key];
    if (value === undefined) return "";
    if (typeof value !== "string") throw new InvalidWordError("Word fields must be text.");
    const result = value.trim();
    if (result.length > limit || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(result)) throw new InvalidWordError("Invalid word field length or characters.");
    return result;
  };
  const input: WordInput = {
    term: term(text("term", 80)), ipa: text("ipa", 160), meaningEn: text("meaningEn", 2000), meaningVi: text("meaningVi", 2000), meaningEs: text("meaningEs", 2000),
    example: text("example", 600), sourceTitle: text("sourceTitle", 200), sourceUrl: source(text("sourceUrl", 500)), licenseName: text("licenseName", 120),
    licenseUrl: source(text("licenseUrl", 500)), translationSource: text("translationSource", 80), partOfSpeech: partOfSpeech(text("partOfSpeech", 80)),
  };
  if (!input.meaningEn && !input.meaningVi && !input.meaningEs) throw new InvalidWordError("A meaning is required.");
  return input;
}

/** Display-only provider URLs: invalid values are dropped rather than failing the lookup. */
export function safeSource(value: string): string {
  try { return source(value); } catch { return ""; }
}
