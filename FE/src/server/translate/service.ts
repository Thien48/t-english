import "server-only";
import type { Clock } from "../clock";
import { problem, ProblemError } from "../problem";
import type { Limiter } from "../rate-limit";
import { DAILY_CHARACTERS, PROVIDER_LEASE } from "../dictionary/service";
import type { TranslationProvider } from "../dictionary/provider";

// JPN-007: Japanese <-> Vietnamese machine translation through MyMemory. The typed text goes only to the fixed
// provider host; it is never logged or stored. Limits are shared through PostgreSQL like the dictionary's.
export const DIRECTIONS = ["ja-vi", "vi-ja"] as const;
export type Direction = (typeof DIRECTIONS)[number];
/** Characters accepted per request. MyMemory accepts at most 500 bytes of UTF-8, and Japanese uses 3 bytes a character. */
export const MAX_TRANSLATE_CHARS = 150;
export const MAX_TRANSLATE_BYTES = 500;
export const TRANSLATION_SOURCE = Object.freeze({ name: "MyMemory", url: "https://mymemory.translated.net/" });

export type TranslateClient = Readonly<{ scope: "translate-anon" | "translate-user"; id: string }>;
/** reading: romaji of the Japanese side (the source for ja-vi, the translation for vi-ja), null when unavailable. */
export type Translation = Readonly<{ direction: Direction; text: string; translation: string; reading: string | null; source: string; sourceUrl: string }>;

/** Romaji is computed in-process (no provider), so it gets its own, larger per-client bucket for typing. */
const READING_LIMIT = 120;
const CLIENT_LIMIT = 10, GLOBAL_LIMIT = 30, WINDOW_MS = 60_000, CACHE_TTL_MS = 30 * 60_000, CACHE_SIZE = 256, MAX_RESULT = 2000;

const limited = () => new ProblemError(problem(429, "Too Many Requests", "Translation rate limit reached."));
const unavailable = () => new ProblemError(problem(503, "Service Unavailable", "Translation is unavailable."));

const record = (value: unknown): Record<string, unknown> | null => (typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null);
const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": "\"", "&#39;": "'", "&#039;": "'" };

/** Reads translatedText from a MyMemory body; quota warnings and error payloads count as unavailable. */
export function translatedText(status: number, body: unknown): string | null {
  const data = record(body);
  if (status !== 200 || !data || Number(data.responseStatus) !== 200 || data.quotaFinished === true) return null;
  const value = record(data.responseData)?.translatedText;
  if (typeof value !== "string") return null;
  const text = value.replace(/&(?:amp|lt|gt|quot|#0?39);/g, entity => ENTITIES[entity] ?? entity).trim();
  if (!text || /^MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(text)) return null;
  return text.slice(0, MAX_RESULT);
}

export type TranslateService = ReturnType<typeof createTranslateService>;

export function createTranslateService(deps: { limiter: Limiter; provider: TranslationProvider; clock: Clock; reader?: (japanese: string) => Promise<string | null> }) {
  const { limiter, provider, clock, reader } = deps;
  const cache = new Map<string, { translation: string; until: number }>();
  const now = () => clock.now().getTime();

  async function translate(client: TranslateClient, text: string, direction: Direction): Promise<Translation> {
    const result = async (translation: string): Promise<Translation> => ({
      direction, text, translation, reading: reader ? await reader(direction === "vi-ja" ? translation : text) : null,
      source: TRANSLATION_SOURCE.name, sourceUrl: TRANSLATION_SOURCE.url,
    });
    // Every request counts against the caller, including cache hits.
    if (!await limiter.consume(client.scope, client.id, CLIENT_LIMIT, WINDOW_MS)) throw limited();
    const key = `${direction}\u0000${text}`;
    const hit = cache.get(key);
    if (hit && hit.until > now()) return result(hit.translation);
    if (!await limiter.consume("translate-global", "global", GLOBAL_LIMIT, WINDOW_MS)) throw limited();
    if (!await limiter.reserveDaily("translation-chars", text.length, DAILY_CHARACTERS)) throw limited();
    const release = await limiter.acquireLease(PROVIDER_LEASE.scope, PROVIDER_LEASE.max, PROVIDER_LEASE.ttlMs);
    if (!release) throw limited();
    let translation: string | null;
    try {
      const [from, to] = direction.split("-") as [string, string];
      const response = await provider.translate(text, from, to);
      translation = translatedText(response.status, response.body);
    } finally { await release(); }
    if (translation === null) throw unavailable();
    cache.delete(key);
    cache.set(key, { translation, until: now() + CACHE_TTL_MS });
    if (cache.size > CACHE_SIZE) cache.delete(cache.keys().next().value as string);
    return result(translation);
  }

  /** JPN-008 follow-up: live romaji of typed Japanese. Never calls the provider and never spends its daily budget. */
  async function romanize(client: TranslateClient, text: string): Promise<{ reading: string | null }> {
    const scope = client.scope === "translate-user" ? "reading-user" : "reading-anon";
    if (!await limiter.consume(scope, client.id, READING_LIMIT, WINDOW_MS)) throw limited();
    return { reading: reader ? await reader(text) : null };
  }

  return Object.freeze({ translate, romanize });
}
