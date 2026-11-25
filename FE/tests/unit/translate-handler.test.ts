import { beforeEach, describe, expect, it } from 'vitest';
import { randomBytes } from 'node:crypto';
import type { AuthConfig } from '@/server/auth/config';
import { csrfTokenFor } from '@/server/auth/csrf';
import { dispatchNextBackend } from '@/server/auth/dispatch';
import type { AuthContext } from '@/server/auth/handlers';
import type { Database } from '@/server/db';
import { createTranslationProvider, type ProviderResult, type TranslationProvider } from '@/server/dictionary/provider';
import { LimiterUnavailableError, type Limiter } from '@/server/rate-limit';
import type { TranslateDeps } from '@/server/translate/handlers';
import { createTranslateService, translatedText } from '@/server/translate/service';

// JPN-007: the translate endpoint with an in-memory limiter and a provider double (no database, no network).
const ORIGIN = 'http://localhost:3000';
const csrfKey = randomBytes(32);
const config = { origin: ORIGIN, secureCookies: false, csrfKey } as unknown as AuthConfig;
const db = { query: async () => { throw new Error('no database in unit tests'); }, transaction: async () => { throw new Error('no database in unit tests'); } } as unknown as Database;
const clock = { now: () => new Date('2026-11-24T10:00:00Z') };
const ctx: AuthContext = { config, db, clock };
const token = csrfTokenFor(csrfKey, null);

const mymemory = (translatedText: string, extra: object = {}): ProviderResult => ({ status: 200, body: { responseStatus: 200, quotaFinished: false, responseData: { translatedText }, ...extra } });
let calls: Array<[string, string, string]>;
let reply: ProviderResult;
let limits: { consume: boolean; daily: boolean; lease: boolean; broken: boolean };
let consumed: string[];
const provider: TranslationProvider = { async translate(text, from, to) { calls.push([text, from, to]); return reply; } };
const limiter: Limiter = {
  async consume(scope, id) { if (limits.broken) throw new LimiterUnavailableError(); consumed.push(`${scope}:${id}`); return limits.consume; },
  async reserveDaily() { return limits.daily; },
  async acquireLease() { return limits.lease ? async () => {} : null; },
};
let deps: TranslateDeps;
beforeEach(() => {
  calls = []; consumed = []; reply = mymemory('xin chào');
  limits = { consume: true, daily: true, lease: true, broken: false };
  deps = { service: createTranslateService({ limiter, provider, clock }), trustedClientIpHeader: 'x-real-ip' };
});

function post(body: unknown, headers: Record<string, string> = {}, method = 'POST') {
  const init: RequestInit = { method, headers: { 'content-type': 'application/json', origin: ORIGIN, 'x-xsrf-token': token, ...headers } };
  if (method !== 'GET') init.body = typeof body === 'string' ? body : JSON.stringify(body);
  return dispatchNextBackend(new Request(`${ORIGIN}/api/v1/translate`, init), ['api', 'v1', 'translate'], ctx, { translate: deps });
}

describe('POST /api/v1/translate', () => {
  it('translates Japanese to Vietnamese and back for a guest, no-store, through the fixed provider languages', async () => {
    const response = await post({ text: ' こんにちは ', direction: 'ja-vi' }, { 'x-real-ip': '198.51.100.7' });
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({ direction: 'ja-vi', text: 'こんにちは', translation: 'xin chào', reading: null, source: 'MyMemory', sourceUrl: 'https://mymemory.translated.net/' });
    reply = mymemory('こんにちは');
    expect((await post({ text: 'xin chào', direction: 'vi-ja' })).status).toBe(200);
    expect(calls).toEqual([['こんにちは', 'ja', 'vi'], ['xin chào', 'vi', 'ja']]);
    expect(consumed[0]).toBe('translate-anon:198.51.100.7');
  });

  it('serves a repeated request from the cache but still counts it against the caller', async () => {
    await post({ text: '本', direction: 'ja-vi' });
    await post({ text: '本', direction: 'ja-vi' });
    expect(calls).toHaveLength(1);
    expect(consumed.filter(entry => entry.startsWith('translate-anon'))).toHaveLength(2);
  });

  it('refuses missing or wrong CSRF tokens and cross-site requests before calling the provider', async () => {
    const attempts: Array<Record<string, string>> = [{ 'x-xsrf-token': '' }, { 'x-xsrf-token': 'forged' }, { origin: 'https://evil.example' }, { 'sec-fetch-site': 'cross-site' }];
    for (const headers of attempts) {
      const response = await post({ text: '本', direction: 'ja-vi' }, headers);
      expect(response.status, JSON.stringify(headers)).toBe(403);
    }
    expect(calls).toEqual([]);
  });

  it('answers 405 for other methods', async () => {
    const response = await post(undefined, {}, 'GET');
    expect(response.status).toBe(405);
    expect(response.headers.get('allow')).toBe('POST');
  });

  it.each([
    ['empty text', { text: '   ', direction: 'ja-vi' }],
    ['too many characters', { text: 'あ'.repeat(151), direction: 'ja-vi' }],
    ['unknown direction', { text: '本', direction: 'ja-en' }],
    ['extra fields', { text: '本', direction: 'ja-vi', locale: 'en' }],
    ['not JSON', '{text'],
    ['oversized body', JSON.stringify({ text: '本', direction: 'ja-vi', pad: 'x'.repeat(3000) })],
  ])('rejects %s with 400 and no provider call', async (_name, body) => {
    const response = await post(body);
    expect(response.status).toBe(400);
    expect(response.headers.get('content-type')).toContain('application/problem+json');
    expect(JSON.stringify(await response.json())).not.toContain('あああ');
    expect(calls).toEqual([]);
  });

  it('requires a JSON content type', async () => {
    expect((await post({ text: '本', direction: 'ja-vi' }, { 'content-type': 'text/plain' })).status).toBe(400);
  });

  it('answers 429 when the caller, global, daily or concurrency budget is exhausted', async () => {
    for (const key of ['consume', 'daily', 'lease'] as const) {
      limits = { consume: true, daily: true, lease: true, broken: false, [key]: false };
      const response = await post({ text: `本${key}`, direction: 'ja-vi' });
      expect(response.status, key).toBe(429);
      expect(await response.json()).toMatchObject({ status: 429, detail: 'Translation rate limit reached.' });
    }
    expect(calls).toEqual([]);
  });

  it('answers 503 without provider detail when the provider or the limiter fails', async () => {
    for (const failure of [{ status: 503, body: null }, mymemory('MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY'), mymemory('x', { quotaFinished: true }), { status: 200, body: { responseStatus: 403, responseData: { translatedText: 'QUERY LENGTH LIMIT EXCEEDED' } } }]) {
      reply = failure as ProviderResult;
      const response = await post({ text: `本${calls.length}`, direction: 'ja-vi' });
      expect(response.status).toBe(503);
      expect(await response.json()).toMatchObject({ status: 503, detail: 'Translation is unavailable.' });
    }
    limits.broken = true;
    expect((await post({ text: '机', direction: 'ja-vi' })).status).toBe(503);
  });
});

describe('POST /api/v1/translate/reading', () => {
  const read = (body: unknown, headers: Record<string, string> = {}) => dispatchNextBackend(new Request(`${ORIGIN}/api/v1/translate/reading`, {
    method: 'POST', headers: { 'content-type': 'application/json', origin: ORIGIN, 'x-xsrf-token': token, ...headers }, body: JSON.stringify(body),
  }), ['api', 'v1', 'translate', 'reading'], ctx, { translate: deps });

  it('returns romaji from the local reader without calling the provider or its daily budget', async () => {
    const reader = async (text: string) => `romaji:${text}`;
    let daily = 0;
    deps = { ...deps, service: createTranslateService({ limiter: { ...limiter, async reserveDaily() { daily++; return true; } }, provider, clock, reader }) };
    const response = await read({ text: ' 食べます ' }, { 'x-real-ip': '198.51.100.7' });
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({ reading: 'romaji:食べます' });
    expect(calls).toEqual([]);
    expect(daily).toBe(0);
    expect(consumed).toEqual(['reading-anon:198.51.100.7']);
  });

  it('validates the body, requires CSRF and answers 429 when the reading bucket is full', async () => {
    expect((await read({ text: '' })).status).toBe(400);
    expect((await read({ text: 'あ'.repeat(151) })).status).toBe(400);
    expect((await read({ text: 'あ', direction: 'ja-vi' })).status).toBe(400);
    expect((await read({ text: 'あ' }, { 'x-xsrf-token': 'wrong' })).status).toBe(403);
    expect(consumed).toEqual([]);
    limits.consume = false;
    expect((await read({ text: 'あ' })).status).toBe(429);
  });
});

describe('translation provider', () => {
  it('reads translatedText, decodes basic entities and rejects warnings', () => {
    expect(translatedText(200, { responseStatus: 200, responseData: { translatedText: ' it&#39;s &amp; ok ' } })).toBe("it's & ok");
    expect(translatedText(200, { responseStatus: '200', responseData: { translatedText: 'ok' } })).toBe('ok');
    expect(translatedText(200, { responseStatus: 200, responseData: {} })).toBeNull();
    expect(translatedText(500, null)).toBeNull();
  });

  it('calls the fixed host with the language pair, no cookies, no redirects and a timeout', async () => {
    const seen: Array<{ url: string; init: RequestInit }> = [];
    const fetcher = (async (url: string, init: RequestInit) => { seen.push({ url, init }); return new Response(JSON.stringify({ responseStatus: 200, responseData: { translatedText: 'ok' } }), { status: 200 }); }) as unknown as typeof fetch;
    const result = await createTranslationProvider('https://api.mymemory.translated.net/get', fetcher).translate('本 です', 'ja', 'vi');
    expect(result.status).toBe(200);
    expect(seen[0].url).toBe('https://api.mymemory.translated.net/get?q=%E6%9C%AC%20%E3%81%A7%E3%81%99&langpair=ja%7Cvi');
    expect(seen[0].init).toMatchObject({ method: 'GET', redirect: 'manual', credentials: 'omit', cache: 'no-store' });
    expect(seen[0].init.signal).toBeInstanceOf(AbortSignal);
    expect(new Headers(seen[0].init.headers).get('cookie')).toBeNull();
  });
});
