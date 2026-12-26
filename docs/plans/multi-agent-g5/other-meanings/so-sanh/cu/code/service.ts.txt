import "server-only";
import { createHash } from "node:crypto";
import type { Clock } from "../clock";
import { LimiterUnavailableError, type Limiter } from "../rate-limit";
import { InvalidWordError, normalized, partOfSpeech, safeSource } from "../words/word-data";
import { isProviderNotice, type DictionaryProvider, type ProviderResult } from "./provider";

// Port of com.tenglish.dictionary.DictionaryService. Caches stay per-process (as in Spring); request limits,
// the provider bound, concurrency leases and the daily translation budget are shared through PostgreSQL.
export type Locale = "en" | "vi" | "es";
const LOCALES = new Set<string>(["en", "vi", "es"]);

export type DictionaryEntry = Readonly<{
  term: string; ipa: string; meaningEn: string; meaningVi: string; meaningEs: string; example: string; sourceTitle: string; sourceUrl: string;
  licenseName: string; licenseUrl: string; translationSource: string; partial: boolean; searchedTerm: string; resolvedTerm: string;
  exampleTranslation: string; partOfSpeech: string;
}>;
export type Sense = Readonly<{ id: string; entryId: string; partOfSpeech: string; definition: string; example: string; sourceUrl: string;
  licenseName: string; licenseUrl: string; translation: string; translationSource: string }>;
export type Senses = Readonly<{ term: string; senses: readonly Sense[]; sourceUrl: string; licenseName: string; licenseUrl: string }>;

/** Spring WordProblem: an HTTP status plus a client-safe message. */
export class WordProblem extends Error { constructor(readonly status: number, message: string) { super(message); this.name = "WordProblem"; } }
export type Client = Readonly<{ scope: "dictionary-anon" | "dictionary-user"; id: string }>;

const limited = () => new WordProblem(429, "Word lookup rate limit reached.");
const CLIENT_LIMIT = 20, GLOBAL_LIMIT = 60, WINDOW_MS = 60_000, CONCURRENT = 4, LEASE_TTL_MS = 30_000;
/** MyMemory's anonymous daily quota, shared with the JPN-007 translator (same "translation-chars" budget and provider lease). */
export const DAILY_CHARACTERS = 4500, PROVIDER_LEASE = { scope: "dictionary-provider", max: CONCURRENT, ttlMs: LEASE_TTL_MS } as const;
const ENTRY_TTL_MS = 15 * 60_000, SENSE_TTL_MS = 30 * 60_000, ENTRY_CACHE = 512, SENSE_CACHE = 512;

type Json = unknown;
const record = (value: Json): Record<string, Json> | null => (typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, Json> : null);
const list = (value: Json): Json[] => (Array.isArray(value) ? value : []);
function field(node: Json, key: string, max: number): string {
  const value = record(node)?.[key];
  if (typeof value !== "string") return "";
  const text = value.trim().replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "");
  return text.slice(0, max);
}
/** First transcription across all provider entries: each entry's `phonetic`, then its `phonetics[].text`. */
export function ipaFrom(entries: readonly Json[]): string {
  for (const entry of entries) {
    const direct = field(entry, "phonetic", 160);
    if (direct) return direct;
    for (const phonetic of list(record(entry)?.phonetics)) { const text = field(phonetic, "text", 160); if (text) return text; }
  }
  return "";
}
const providerPart = (meaning: Json): string => { try { return partOfSpeech(field(meaning, "partOfSpeech", 80)); } catch { return ""; } };

// java.util.UUID.nameUUIDFromBytes: MD5 with version 3 and IETF variant, so ids match Spring's.
function nameUuid(value: string): string {
  const bytes = createHash("md5").update(value, "utf8").digest();
  bytes[6] = (bytes[6] & 0x0f) | 0x30;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function inflectionBase(term: string): string {
  if (/[ '-]/.test(term)) return term;
  if (term.length > 4 && term.endsWith("ies")) return `${term.slice(0, -3)}y`;
  if (term.length > 4 && /(ches|shes|sses|xes|zes|oes)$/.test(term)) return term.slice(0, -2);
  if (term.length > 3 && term.endsWith("s") && !term.endsWith("ss") && !term.endsWith("us") && !term.endsWith("is")) return term.slice(0, -1);
  return term;
}

function remember<V>(cache: Map<string, V>, key: string, value: V, max: number) {
  cache.delete(key);
  cache.set(key, value);
  if (cache.size > max) cache.delete(cache.keys().next().value as string);
}

export type DictionaryService = ReturnType<typeof createDictionaryService>;

export function createDictionaryService(deps: { limiter: Limiter; provider: DictionaryProvider; clock: Clock }) {
  const { limiter, provider, clock } = deps;
  const entries = new Map<string, { entry: DictionaryEntry; until: number }>();
  const senseTranslations = new Map<string, { text: string; until: number }>();
  const now = () => clock.now().getTime();
  const reserveTranslation = (count: number) => limiter.reserveDaily("translation-chars", count, DAILY_CHARACTERS);

  async function withLease<T>(work: () => Promise<T>): Promise<T> {
    const release = await limiter.acquireLease(PROVIDER_LEASE.scope, PROVIDER_LEASE.max, PROVIDER_LEASE.ttlMs);
    if (!release) throw limited();
    try { return await work(); } finally { await release(); }
  }

  /** A provider notice (quota used up, text too long) arrives as a normal translation; it must never be shown as a meaning. */
  function translationFrom(response: ProviderResult, max: number): string {
    const data = record(response.body);
    if (response.status !== 200 || !data || data.responseStatus !== 200 || data.quotaFinished === true) return "";
    const text = field(data.responseData, "translatedText", max);
    return isProviderNotice(text) ? "" : text;
  }

  async function translated(text: string, locale: string, max: number): Promise<string> {
    return translationFrom(await provider.translate(text, locale), max);
  }

  async function lookup(client: Client, raw: unknown, locale: string): Promise<DictionaryEntry> {
    const term = normalized(raw);
    if (!LOCALES.has(locale)) throw new InvalidWordError("Unsupported locale.");
    const key = `${locale}:${term}`;
    // Every request counts against the caller, including cache hits.
    if (!await limiter.consume(client.scope, client.id, CLIENT_LIMIT, WINDOW_MS)) throw limited();
    const hit = entries.get(key);
    if (hit && hit.until > now()) return hit.entry;
    if (!await limiter.consume("dictionary-global", "global", GLOBAL_LIMIT, WINDOW_MS)) throw limited();
    return withLease(async () => {
      let resolved = term;
      let definition: ProviderResult = await provider.definition(term);
      if (definition.status === 404) {
        const base = inflectionBase(term);
        if (base !== term) {
          const baseDefinition = await provider.definition(base);
          if (baseDefinition.status === 200) { definition = baseDefinition; resolved = base; }
        }
      }
      const body = list(definition.body);
      const entry = definition.status === 200 && body.length > 0 ? body[0] : null;
      let ipa = entry ? ipaFrom(body) : "", meaningEn = "", example = "", part = "", licenseName = "", licenseUrl = "";
      // Fallback: borrow the base form's transcription, labelled with that form so it is never mistaken for the
      // inflected pronunciation (the label is also kept if the learner saves the word).
      if (!ipa && entry) {
        const base = inflectionBase(resolved);
        if (base !== resolved) {
          const baseDefinition = await provider.definition(base);
          const baseIpa = baseDefinition.status === 200 ? ipaFrom(list(baseDefinition.body)) : "";
          const labelled = baseIpa ? `${baseIpa} (${base})` : "";
          if (labelled.length <= 160) ipa = labelled;
        }
      }
      if (entry) {
        outer: for (const meaning of list(record(entry)?.meanings)) for (const item of list(record(meaning)?.definitions)) {
          meaningEn = field(item, "definition", 2000); example = field(item, "example", 600);
          if (meaningEn) { part = providerPart(meaning); break outer; }
        }
        const license = record(entry)?.license;
        licenseName = field(license, "name", 120);
        licenseUrl = safeSource(field(license, "url", 500));
      }
      let translation = "";
      if (locale !== "en" && await reserveTranslation(resolved.length)) translation = await translated(resolved, locale, 2000);
      let exampleTranslation = "";
      if (locale !== "en" && example.trim() && await reserveTranslation(example.length)) exampleTranslation = await translated(example, locale, 600);
      if (!meaningEn.trim() && !translation.trim()) {
        if (definition.status === 404 && locale === "en") throw new WordProblem(404, "Word not found.");
        throw new WordProblem(503, "Word lookup is unavailable.");
      }
      let source = entry ? "https://dictionaryapi.dev/" : "https://mymemory.translated.net/";
      if (entry) for (const url of list(record(entry)?.sourceUrls)) {
        const allowed = typeof url === "string" ? safeSource(url) : "";
        if (allowed) { source = allowed; break; }
      }
      const result: DictionaryEntry = {
        term: resolved, ipa, meaningEn, meaningVi: locale === "vi" ? translation : "", meaningEs: locale === "es" ? translation : "", example,
        sourceTitle: entry ? "Dictionary API" : "MyMemory", sourceUrl: source, licenseName, licenseUrl,
        translationSource: translation.trim() ? "MyMemory" : "Dictionary API",
        partial: !meaningEn.trim() || !ipa.trim() || (locale !== "en" && !translation.trim()),
        searchedTerm: term, resolvedTerm: resolved, exampleTranslation, partOfSpeech: part,
      };
      remember(entries, key, { entry: result, until: now() + ENTRY_TTL_MS }, ENTRY_CACHE);
      return result;
    });
  }

  async function translateSense(definition: string, deadline: number): Promise<string> {
    const cached = senseTranslations.get(definition);
    if (cached && cached.until > now()) return cached.text;
    if (definition.length > 500 || Date.now() >= deadline || !await reserveTranslation(definition.length)) return "";
    const text = translationFrom(await provider.translate(definition, "vi"), 2000);
    if (!text.trim() || text.toLowerCase() === definition.toLowerCase()) return "";
    remember(senseTranslations, definition, { text, until: now() + SENSE_TTL_MS }, SENSE_CACHE);
    return text;
  }

  async function senses(client: Client, raw: unknown, locale: string): Promise<Senses> {
    if (!LOCALES.has(locale)) throw new InvalidWordError("Unsupported locale.");
    const primary = await lookup(client, raw, "en");
    // The definition is fetched again below even when the lookup came from the cache, so it counts against the shared bound.
    if (!await limiter.consume("dictionary-global", "global", GLOBAL_LIMIT, WINDOW_MS)) throw limited();
    return withLease(async () => {
      const response = await provider.definition(primary.resolvedTerm);
      if (response.status === 404) return { term: primary.term, senses: [], sourceUrl: primary.sourceUrl, licenseName: primary.licenseName, licenseUrl: primary.licenseUrl };
      if (response.status !== 200 || !Array.isArray(response.body)) throw new WordProblem(503, "Dictionary unavailable.");
      const found = new Map<string, Sense>();
      let primaryEntryId: string | null = null;
      for (const entry of response.body) {
        const signatures = new Set<string>();
        for (const meaning of list(record(entry)?.meanings)) for (const definition of list(record(meaning)?.definitions)) {
          signatures.add(`${field(meaning, "partOfSpeech", 100)}\n${field(definition, "definition", 2000)}`);
        }
        const identity = `${primary.resolvedTerm}\n${field(entry, "phonetic", 160)}\n[${[...signatures].sort().join(", ")}]`;
        const entryId = nameUuid(identity);
        for (const meaning of list(record(entry)?.meanings)) for (const definition of list(record(meaning)?.definitions)) {
          const text = field(definition, "definition", 2000);
          const part = field(meaning, "partOfSpeech", 100);
          if (!text.trim()) continue;
          if (text === primary.meaningEn) {
            primaryEntryId ??= entryId;
            if (primaryEntryId === entryId) continue;
          }
          const senseIdentity = `${entryId}\n${part}\n${text}`;
          if (!found.has(senseIdentity)) {
            const license = record(entry)?.license;
            found.set(senseIdentity, { id: nameUuid(senseIdentity), entryId, partOfSpeech: part, definition: text, example: field(definition, "example", 600),
              sourceUrl: "https://dictionaryapi.dev/", licenseName: field(license, "name", 120), licenseUrl: safeSource(field(license, "url", 500)),
              translation: "", translationSource: "" });
          }
        }
      }
      const deadline = Date.now() + 8_000;
      const result: Sense[] = [];
      for (const sense of found.values()) {
        const vietnamese = await translateSense(sense.definition, deadline);
        result.push({ ...sense, translation: vietnamese, translationSource: vietnamese ? "MyMemory" : "" });
      }
      return { term: primary.term, senses: result, sourceUrl: primary.sourceUrl, licenseName: primary.licenseName, licenseUrl: primary.licenseUrl };
    });
  }

  const normalizeDefinition = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();

  /**
   * Enrichment for a saved word note: the part of speech when exactly one provider sense equals the saved definition,
   * otherwise "". Applies the same per-owner and global provider bounds as a lookup.
   */
  async function matchPartOfSpeech(owner: string, term: string, savedDefinition: string): Promise<string> {
    if (!savedDefinition.trim()) return "";
    const primary = await lookup({ scope: "dictionary-user", id: owner }, term, "en");
    if (!await limiter.consume("dictionary-global", "global", GLOBAL_LIMIT, WINDOW_MS)) throw limited();
    return withLease(async () => {
      const response = await provider.definition(primary.resolvedTerm);
      if (response.status === 404) return "";
      if (response.status !== 200 || !Array.isArray(response.body)) throw new WordProblem(503, "Dictionary unavailable.");
      const matches = new Set<string>();
      for (const entry of response.body) for (const meaning of list(record(entry)?.meanings)) for (const definition of list(record(meaning)?.definitions)) {
        if (normalizeDefinition(field(definition, "definition", 2000)) === normalizeDefinition(savedDefinition)) matches.add(providerPart(meaning));
      }
      return matches.size === 1 ? [...matches][0] : "";
    });
  }

  return Object.freeze({ lookup, senses, matchPartOfSpeech });
}

export { LimiterUnavailableError };
