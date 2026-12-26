import { randomBytes } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FeedbackRequest } from '@/features/writing/feedback-contract';
import type { AuthConfig } from '@/server/auth/config';
import { csrfTokenFor } from '@/server/auth/csrf';
import { authenticate, type AuthContext } from '@/server/auth/handlers';
import type { OrchestratorResult, RunWritingFeedback } from '@/server/ai/orchestrator/types';
import type { Database } from '@/server/db';
import { problem, ProblemError } from '@/server/problem';
import { handleWritingFeedback, type WritingDeps } from '@/server/writing/handlers';
import { createWritingService } from '@/server/writing/service';
import { LimiterUnavailableError, type Limiter } from '@/server/rate-limit';

vi.mock('@/server/auth/handlers', async importOriginal => ({
  ...await importOriginal<typeof import('@/server/auth/handlers')>(),
  authenticate: vi.fn(),
}));

const ORIGIN = 'http://localhost:3000';
const sessionToken = 'a'.repeat(43);
const csrfKey = randomBytes(32);
const config = { origin: ORIGIN, secureCookies: false, csrfKey } as unknown as AuthConfig;
const db = {} as Database;
const ctx: AuthContext = { config, db, clock: { now: () => new Date('2026-12-27T10:00:00Z') } };
const valid: FeedbackRequest = { text: 'I go to school.', level: 'B1', locale: 'en', goal: 'correct', consent: true };
const success: OrchestratorResult = { ok: true, response: { status: 'no_errors', reviewedText: valid.text, corrections: [], level: null, upgrade: null, vocabulary: [] }, costMicroUsd: 1, calls: 1 };

let userId: string | null;
let aiAvailable: boolean;
let result: OrchestratorResult;
let throwRun: boolean;
let thrownError: Error | null;
let runGate: Promise<void> | null;
let broken: boolean;
let dailyCount: number;
let prepared: number;
let runs: Array<{ input: Omit<FeedbackRequest, 'consent'>; signal: AbortSignal | undefined }>;
let active: Map<string, number>;
let releases: string[];
let buckets: Map<string, number>;
let deps: WritingDeps;

const limiter: Limiter = {
  async consume(scope, id, limit) {
    if (broken) throw new LimiterUnavailableError();
    const key = `${scope}:${id}`;
    const count = buckets.get(key) ?? 0;
    if (count >= limit) return false;
    buckets.set(key, count + 1);
    return true;
  },
  async reserveDaily(_scope, amount, limit) {
    if (broken) throw new LimiterUnavailableError();
    if (dailyCount + amount > limit) return false;
    dailyCount += amount;
    return true;
  },
  async acquireLease(scope, max, ttlMs) {
    if (broken) throw new LimiterUnavailableError();
    expect(ttlMs).toBeGreaterThan(120_000);
    const count = active.get(scope) ?? 0;
    if (count >= max) return null;
    active.set(scope, count + 1);
    return async () => { active.set(scope, (active.get(scope) ?? 1) - 1); releases.push(scope); };
  },
};

const run: RunWritingFeedback = async (runDeps, input) => {
  runs.push({ input, signal: runDeps.signal });
  if (runGate) await runGate;
  if (thrownError) throw thrownError;
  if (throwRun) throw new Error(`private: ${input.text}`);
  return result;
};

beforeEach(() => {
  userId = 'user-A'; aiAvailable = true; result = success; throwRun = false; thrownError = null; runGate = null; broken = false;
  dailyCount = 0; prepared = 0; runs = []; active = new Map(); releases = []; buckets = new Map();
  vi.mocked(authenticate).mockClear();
  vi.mocked(authenticate).mockImplementation(async () => userId ? { principal: { userId }, sessionToken } as Awaited<ReturnType<typeof authenticate>> : null);
  deps = { service: createWritingService({ limiter, run, prepareRun: signal => {
    prepared++;
    return aiAvailable ? { ai: {} as never, model: 'fake', signal } : null;
  }, userLeaseScope: id => `wf-user:${id}` }) };
});

function request(body: unknown = valid, headers: Record<string, string> = {}, method = 'POST'): Request {
  const cookie = userId ? `tenglish-next-session=${sessionToken}` : '';
  const token = csrfTokenFor(csrfKey, userId ? sessionToken : null);
  return new Request(`${ORIGIN}/api/v1/writing/feedback`, {
    method,
    headers: { origin: ORIGIN, 'content-type': 'application/json', 'x-xsrf-token': token, ...(cookie ? { cookie } : {}), ...headers },
    ...(method === 'GET' ? {} : { body: typeof body === 'string' ? body : JSON.stringify(body) }),
  });
}

async function post(body: unknown = valid, headers: Record<string, string> = {}, method = 'POST') {
  return handleWritingFeedback(request(body, headers, method), ctx, deps);
}

describe('POST /api/v1/writing/feedback', () => {
  it('returns a no-store result, strips consent, and passes the request signal through', async () => {
    const incoming = request();
    const response = await handleWritingFeedback(incoming, ctx, deps);
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual(success.response);
    expect(runs).toEqual([{ input: { text: valid.text, level: 'B1', locale: 'en', goal: 'correct' }, signal: incoming.signal }]);
    expect(dailyCount).toBe(1);
    expect([...active.values()]).toEqual([0, 0]);
  });

  it.each([
    ['empty text', { ...valid, text: '  ' }],
    ['long text', { ...valid, text: 'a'.repeat(3001) }],
    ['bad level', { ...valid, level: 'D1' }],
    ['bad locale', { ...valid, locale: 'fr' }],
    ['bad goal', { ...valid, goal: 'rewrite' }],
    ['missing consent', { text: valid.text, level: 'B1', locale: 'en', goal: 'correct' }],
    ['consent false', { ...valid, consent: false }],
    ['auto without request', { ...valid, goal: 'auto' }],
    ['request on correct', { ...valid, request: 'Please help' }],
    ['blank request', { ...valid, goal: 'auto', request: '  ' }],
    ['long request', { ...valid, goal: 'auto', request: 'a'.repeat(201) }],
    ['extra field', { ...valid, userId: 'admin' }],
    ['bad JSON', '{ private learner text'],
  ])('rejects %s before authentication and limits', async (_label, body) => {
    const response = await post(body);
    expect(response.status).toBe(400);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(response.headers.get('content-type')).toContain('application/problem+json');
    expect(JSON.stringify(await response.json())).not.toContain(valid.text);
    expect(authenticate).not.toHaveBeenCalled();
    expect(prepared).toBe(0);
  });

  it('accepts the maximum length with JSON escaping and an auto request', async () => {
    const text = '\u0001'.repeat(3000);
    const response = await post({ ...valid, text, goal: 'auto', request: 'x'.repeat(200) });
    expect(response.status).toBe(200);
    expect(runs[0].input).toMatchObject({ text, goal: 'auto', request: 'x'.repeat(200) });
  });

  it('bounds a streamed body even when content-length is absent or misleading', async () => {
    for (const headers of [{}, { 'content-length': '1' }, { 'content-length': '30000' }] as Record<string, string>[]) {
      const response = await post(JSON.stringify({ ...valid, pad: 'x'.repeat(25_000) }), headers);
      expect(response.status).toBe(400);
    }
    expect(authenticate).not.toHaveBeenCalled();
  });

  it('requires JSON, CSRF and POST before authentication', async () => {
    for (const headers of [{ 'x-xsrf-token': '' }, { 'x-xsrf-token': 'bad' }, { origin: 'https://evil.example' }, { 'sec-fetch-site': 'cross-site' }] as Record<string, string>[]) {
      expect((await post(valid, headers)).status).toBe(403);
    }
    expect((await post(valid, { 'content-type': 'text/plain' })).status).toBe(400);
    const otherMethod = await post(undefined, {}, 'GET');
    expect(otherMethod.status).toBe(405);
    expect(otherMethod.headers.get('allow')).toBe('POST');
    expect(authenticate).not.toHaveBeenCalled();
  });

  it('returns 401 without a session', async () => {
    userId = null;
    const response = await post();
    expect(response.status).toBe(401);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(prepared).toBe(0);
  });

  it('checks AI availability before any limit is spent', async () => {
    aiAvailable = false;
    const response = await post();
    expect(response.status).toBe(503);
    expect(dailyCount).toBe(0);
    expect(buckets.size).toBe(0);
    expect(runs).toEqual([]);
  });

  it('enforces five hourly submissions per user without affecting another user', async () => {
    for (let i = 0; i < 5; i++) expect((await post()).status).toBe(200);
    expect((await post()).status).toBe(429);
    userId = 'user-B';
    expect((await post()).status).toBe(200);
    expect(dailyCount).toBe(6);
  });

  it('enforces the global UTC-day allowance', async () => {
    for (let i = 0; i < 50; i++) { userId = `user-${i}`; expect((await post()).status).toBe(200); }
    userId = 'user-51';
    expect((await post()).status).toBe(429);
    expect(dailyCount).toBe(50);
    expect(runs).toHaveLength(50);
  });

  it('refuses active per-user and global runs without spending the daily allowance', async () => {
    active.set('wf-user:user-A', 1);
    expect((await post()).status).toBe(429);
    expect(dailyCount).toBe(0);
    active.clear();
    active.set('writing-feedback-global', 2);
    expect((await post()).status).toBe(429);
    expect(dailyCount).toBe(0);
    expect(active.get('wf-user:user-A')).toBe(0);
  });

  it('holds one run per user and two globally until concurrent runs finish', async () => {
    let finish: () => void = () => undefined;
    runGate = new Promise<void>(resolve => { finish = resolve; });
    const first = post();
    await vi.waitFor(() => expect(runs).toHaveLength(1));
    userId = 'user-B';
    const second = post();
    await vi.waitFor(() => expect(runs).toHaveLength(2));
    userId = 'user-A';
    expect((await post()).status).toBe(429);
    userId = 'user-C';
    expect((await post()).status).toBe(429);
    expect(dailyCount).toBe(2);
    finish();
    expect((await first).status).toBe(200);
    expect((await second).status).toBe(200);
    expect([...active.values()]).toEqual([0, 0, 0, 0]);
  });

  it('returns only generic 503 details for orchestrator refusal, throw and limiter failure', async () => {
    for (const mode of ['refusal', 'throw', 'problem', 'limiter'] as const) {
      result = { ok: false, reason: 'provider_failed', costMicroUsd: 0, calls: 1 };
      throwRun = mode === 'throw'; broken = mode === 'limiter';
      thrownError = mode === 'problem' ? new ProblemError(problem(503, 'Private provider text', 'private learner text problem')) : null;
      const response = await post({ ...valid, text: `private learner text ${mode}` });
      expect(response.status).toBe(503);
      const body = JSON.stringify(await response.json());
      expect(body).toContain('Writing feedback is unavailable.');
      expect(body).not.toMatch(/private learner text|provider_failed|Private provider text/);
      expect(response.headers.get('cache-control')).toBe('no-store');
      broken = false;
    }
  });

  it('releases both leases after success, refusal and throw', async () => {
    expect((await post()).status).toBe(200);
    result = { ok: false, reason: 'invalid_output', costMicroUsd: 1, calls: 1 };
    expect((await post()).status).toBe(503);
    throwRun = true;
    expect((await post()).status).toBe(503);
    expect(releases).toHaveLength(6);
    expect([...active.values()]).toEqual([0, 0]);
  });
});
