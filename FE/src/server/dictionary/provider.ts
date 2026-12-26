import "server-only";

// Port of HttpDictionaryProvider. Hosts are fixed code constants (never configuration or caller input); no cookies,
// identity or passage text is sent; redirects are never followed; bounded time and size. Failures are 503 results
// with no provider detail: callers must not log URLs, terms or payloads.
export type ProviderResult = Readonly<{ status: number; body: unknown }>;
export type DictionaryProvider = Readonly<{
  definition(term: string): Promise<ProviderResult>;
  translate(text: string, locale: string): Promise<ProviderResult>;
}>;

/** MyMemory reports a used-up quota or an over-long text inside `translatedText`, with status 200. */
export const isProviderNotice = (text: string): boolean => /^\s*MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(text);

export const MAX_PROVIDER_BYTES = 128 * 1024;
const TIMEOUT_MS = 4_000;
const encode = (value: string) => encodeURIComponent(value);
const UNAVAILABLE: ProviderResult = Object.freeze({ status: 503, body: null });

async function readLimited(response: Response): Promise<Uint8Array | null> {
  const reader = response.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_PROVIDER_BYTES) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

const MYMEMORY_BASE = "https://api.mymemory.translated.net/get";

function boundedGetter(fetcher: typeof fetch) {
  return async function get(url: string): Promise<ProviderResult> {
    try {
      const response = await fetcher(url, {
        method: "GET", redirect: "manual", cache: "no-store", credentials: "omit", signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { Accept: "application/json", "User-Agent": "T-English/1.0 Dictionary Lookup" },
      });
      if (response.status !== 200) return { status: response.status, body: null };
      const bytes = await readLimited(response);
      if (!bytes) return UNAVAILABLE;
      return { status: 200, body: JSON.parse(Buffer.from(bytes).toString("utf8")) as unknown };
    } catch {
      return UNAVAILABLE;
    }
  };
}

/** JPN-007: MyMemory between two fixed languages. Same rules as the dictionary provider (fixed host, no identity). */
export type TranslationProvider = Readonly<{ translate(text: string, from: string, to: string): Promise<ProviderResult> }>;

export function createTranslationProvider(translationBase = MYMEMORY_BASE, fetcher: typeof fetch = fetch): TranslationProvider {
  const get = boundedGetter(fetcher);
  return Object.freeze({
    translate: (text: string, from: string, to: string) => get(`${translationBase}?q=${encode(text)}&langpair=${encode(`${from}|${to}`)}`),
  });
}

export function createHttpProvider(dictionaryBase = "https://api.dictionaryapi.dev/api/v2/entries/en/",
  translationBase = MYMEMORY_BASE, fetcher: typeof fetch = fetch): DictionaryProvider {
  const get = boundedGetter(fetcher);
  return Object.freeze({
    definition: (term: string) => get(`${dictionaryBase}${encode(term)}`),
    translate: (text: string, locale: string) => get(`${translationBase}?q=${encode(text)}&langpair=${encode(`en|${locale}`)}`),
  });
}
