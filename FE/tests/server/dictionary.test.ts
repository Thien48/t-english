import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { Pool } from "pg";
import { randomBytes, randomUUID } from "node:crypto";
import type { AuthConfig } from "@/server/auth/config";
import { deriveKey } from "@/server/auth/crypto";
import { dispatchNextBackend } from "@/server/auth/dispatch";
import type { AuthContext } from "@/server/auth/handlers";
import { csrfTokenFor } from "@/server/auth/csrf";
import { issueSession } from "@/server/auth/session-store";
import type { Clock } from "@/server/clock";
import type { DictionaryProvider, ProviderResult } from "@/server/dictionary/provider";
import { createDictionaryService, inflectionBase, WordProblem, type Client } from "@/server/dictionary/service";
import { InvalidWordError } from "@/server/words/word-data";
import type { DictionaryDeps } from "@/server/dictionary/handlers";
import { createLimiter } from "@/server/rate-limit";
import { runTransaction, type Database } from "@/server/db";

if (!/^[0-9a-f]{16}$/.test(process.env.ARCH_TEST_RUN ?? "")) throw new Error("Owned disposable runner required");
const url = new URL(process.env.ARCH_TEST_DATABASE_URL!);
const suffix = process.env.ARCH_TEST_FRESH === "1" ? "_fresh" : "";
if (url.hostname !== "127.0.0.1" || url.pathname !== `/test_${process.env.ARCH_TEST_RUN}${suffix}` || url.username !== "fixture") throw new Error("Invalid isolated database");
const pool = new Pool({ connectionString: url.toString(), max: 10 });
const db: Database = { transaction: async work => runTransaction(await pool.connect(), work), query: ((text: string, values?: unknown[]) => pool.query(text, values)) as Database["query"] };
afterAll(async () => pool.end());

// --- Provider double: no network, records every call ---------------------------------------------------------------
const entry = (word: string, definitions: Array<{ definition: string; example?: string }> = [{ definition: `meaning of ${word}`, example: `A ${word}.` }], extra: object = {}) => ({
  word, phonetic: `/${word}/`, meanings: [{ partOfSpeech: "noun", definitions }],
  license: { name: "CC BY-SA 3.0", url: "https://creativecommons.org/licenses/by-sa/3.0" }, sourceUrls: [`https://en.wiktionary.org/wiki/${word}`], ...extra });
const ok = (body: unknown): ProviderResult => ({ status: 200, body });
class Stub implements DictionaryProvider {
  definitions = new Map<string, ProviderResult>();
  translations = (text: string): ProviderResult => ok({ responseStatus: 200, quotaFinished: false, responseData: { translatedText: `vi:${text}` } });
  calls: string[] = [];
  gate: Promise<void> | null = null;
  async definition(term: string) { this.calls.push(`def:${term}`); await this.gate; return this.definitions.get(term) ?? { status: 404, body: null }; }
  async translate(text: string, locale: string) { this.calls.push(`tr:${locale}:${text}`); await this.gate; return this.translations(text); }
}

let now = Date.parse("2026-03-01T10:00:30Z");
const clock: Clock = { now: () => new Date(now) };
const key = randomBytes(32);
const make = (provider: DictionaryProvider) => createDictionaryService({ limiter: createLimiter(db, key, clock), provider, clock });
const anon = (id: string): Client => ({ scope: "dictionary-anon", id });
const learner = (id: string): Client => ({ scope: "dictionary-user", id });
const problem = async (promise: Promise<unknown>) => { const e = await promise.then(() => null, error => error); expect(e).not.toBeNull(); return e; };

let stub: Stub;
beforeEach(async () => {
  now = Date.parse("2026-03-01T10:00:30Z");
  stub = new Stub();
  stub.definitions.set("book", ok([entry("book")]));
  await pool.query("DELETE FROM next_rate_windows"); await pool.query("DELETE FROM next_provider_leases");
  await pool.query("DELETE FROM next_sessions"); await pool.query("DELETE FROM users");
});

it("returns the Spring DictionaryEntry shape and serves the second request from cache", async () => {
  const service = make(stub);
  const first = await service.lookup(anon("203.0.113.1"), " Book ", "en");
  expect(first).toEqual({ term: "book", ipa: "/book/", meaningEn: "meaning of book", meaningVi: "", meaningEs: "", example: "A book.", sourceTitle: "Dictionary API",
    sourceUrl: "https://en.wiktionary.org/wiki/book", licenseName: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", translationSource: "Dictionary API",
    partial: false, searchedTerm: "book", resolvedTerm: "book", exampleTranslation: "", partOfSpeech: "noun" });
  expect(await service.lookup(anon("203.0.113.1"), "book", "en")).toEqual(first);
  expect(stub.calls).toEqual(["def:book"]);
});

it("counts cache hits against the caller, keeps anonymous and signed-in buckets separate, and resets", async () => {
  const service = make(stub);
  for (let i = 0; i < 20; i++) await service.lookup(anon("192.0.2.10"), "book", "en");
  const limited = await problem(service.lookup(anon("192.0.2.10"), "book", "en"));
  expect(limited).toBeInstanceOf(WordProblem);
  expect(limited.status).toBe(429);
  expect(stub.calls).toEqual(["def:book"]);
  await service.lookup(anon("192.0.2.11"), "book", "en");
  const id = randomUUID();
  await service.lookup(learner(id), "book", "en");
  // The same string as an anonymous id and as a user id are different buckets.
  for (let i = 0; i < 19; i++) await service.lookup(learner(id), "book", "en");
  expect((await problem(service.lookup(learner(id), "book", "en"))).status).toBe(429);
  await service.lookup(anon(id), "book", "en");
  now += 60_000;
  await service.lookup(anon("192.0.2.10"), "book", "en");
});

it("bounds provider work to 60 misses per minute across all clients", async () => {
  const service = make(stub);
  const words = Array.from({ length: 61 }, (_, i) => `word${"abcdefghijklmnopqrstuvwxyz"[i % 26]}${"abcdefghijklmnopqrstuvwxyz"[Math.floor(i / 26)]}`);
  for (const word of words) stub.definitions.set(word, ok([entry(word)]));
  for (let i = 0; i < 60; i++) await service.lookup(anon(`198.51.100.${i}`), words[i], "en");
  expect((await problem(service.lookup(anon("198.51.100.200"), words[60], "en"))).status).toBe(429);
  expect(stub.calls.filter(c => c.startsWith("def:"))).toHaveLength(60);
  await service.lookup(anon("198.51.100.201"), words[0], "en"); // cache hit is not a provider miss
});

it("allows four concurrent provider calls and refuses the fifth, then recovers", async () => {
  const service = make(stub);
  let open!: () => void;
  stub.gate = new Promise<void>(resolve => { open = resolve; });
  const words = ["alpha", "bravo", "charlie", "delta", "echo"];
  for (const w of words) stub.definitions.set(w, ok([entry(w)]));
  const running = words.slice(0, 4).map((w, i) => service.lookup(anon(`192.0.2.${100 + i}`), w, "en"));
  await new Promise(resolve => setTimeout(resolve, 150));
  expect((await problem(service.lookup(anon("192.0.2.150"), "echo", "en"))).status).toBe(429);
  open();
  await Promise.all(running);
  await service.lookup(anon("192.0.2.151"), "echo", "en");
  expect((await pool.query("SELECT count(*)::int c FROM next_provider_leases")).rows[0].c).toBe(0);
});

it("falls back to an inflection base, maps misses and outages, and never leaks provider detail", async () => {
  const service = make(stub);
  expect((await service.lookup(anon("a1"), "books", "en")).resolvedTerm).toBe("book");
  const missing = await problem(service.lookup(anon("a2"), "zzzz", "en"));
  expect([missing.status, missing.message]).toEqual([404, "Word not found."]);
  stub.definitions.set("down", { status: 503, body: null });
  const down = await problem(service.lookup(anon("a3"), "down", "en"));
  expect([down.status, down.message]).toEqual([503, "Word lookup is unavailable."]);
  for (const bad of ["", "two  \u0000", "1234", "a".repeat(81), "a b c d e f", "<script>", null, undefined, 5]) expect(await problem(service.lookup(anon("a4"), bad, "en")), String(bad)).toBeInstanceOf(InvalidWordError);
  expect(await problem(service.lookup(anon("a5"), "book", "fr"))).toBeInstanceOf(InvalidWordError);
});

it("translates for vi/es within the daily budget and degrades to a partial result when it is exhausted", async () => {
  const service = make(stub);
  const vi = await service.lookup(anon("t1"), "book", "vi");
  expect(vi).toMatchObject({ meaningVi: "vi:book", meaningEs: "", exampleTranslation: "vi:A book.", translationSource: "MyMemory", partial: false });
  await pool.query("UPDATE next_rate_windows SET request_count=4499 WHERE scope='translation-chars'");
  stub.definitions.set("table", ok([entry("table")]));
  const partial = await service.lookup(anon("t2"), "table", "es");
  expect(partial).toMatchObject({ meaningEs: "", translationSource: "Dictionary API", partial: true, meaningEn: "meaning of table" });
  expect(stub.calls.filter(c => c.startsWith("tr:") && c.includes("table"))).toEqual([]);
  now += 86_400_000;
  expect((await service.lookup(anon("t3"), "table", "vi")).meaningVi).toBe("vi:table");
});

it("builds deterministic Spring-compatible sense ids and skips the primary sense", async () => {
  stub.definitions.set("run", ok([entry("run", [{ definition: "move fast" }, { definition: "operate" }, { definition: "operate" }])]));
  const service = make(stub);
  const result = await service.senses(learner("u1"), "run", "vi");
  expect(result.term).toBe("run");
  expect(result.senses.map(s => s.definition)).toEqual(["operate"]);
  expect(result.senses[0]).toMatchObject({ partOfSpeech: "noun", translation: "vi:operate", translationSource: "MyMemory", sourceUrl: "https://dictionaryapi.dev/" });
  expect(result.senses[0].id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-3[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  expect((await make(stub).senses(learner("u2"), "run", "vi")).senses[0].id).toBe(result.senses[0].id);
  expect((await make(stub).senses(learner("u3"), "zzzz", "vi").then(() => null, e => e))?.status).toBe(404);
});

// --- HTTP handlers ---------------------------------------------------------------------------------------------------
const ORIGIN = "http://localhost:3000";
let ctx: AuthContext;
beforeAll(() => {
  const master = randomBytes(32);
  const config: AuthConfig = { origin: ORIGIN, secureCookies: false, oauthConfigured: true, csrfKey: deriveKey(master, "csrf"),
    oidc: { issuer: "http://127.0.0.1:1", clientId: "c", clientSecret: "s", redirectUri: `${ORIGIN}/login/oauth2/code/google`, encryptionKey: deriveKey(master, "oidc") },
    identity: { canonicalIssuer: "http://127.0.0.1:1", enrollment: { enabled: false, email: "", subject: "" } } };
  ctx = { config, db, clock };
});
const deps = (trusted: string | null = null, provider: DictionaryProvider = stub): DictionaryDeps => ({ service: make(provider), trustedClientIpHeader: trusted });
async function session(roles: string[] = ["USER"]) {
  const id = randomUUID();
  await pool.query("INSERT INTO users(id) VALUES ($1)", [id]);
  for (const role of roles) await pool.query("INSERT INTO user_roles(user_id,role,granted_at) VALUES ($1,$2,now())", [id, role]);
  const issued = await db.transaction(tx => issueSession(tx, id, clock));
  return { id, token: issued.token, cookie: `tenglish-next-session=${issued.token}` };
}
const call = (path: string, d: DictionaryDeps, init: RequestInit = {}) => dispatchNextBackend(new Request(`${ORIGIN}${path}`, init), path.split("?")[0].split("/").filter(Boolean), ctx, { dictionary: d });

it("serves public lookups, ignores forged client headers, and answers 429 problem+json no-store", async () => {
  const d = deps("x-real-ip");
  const forged = { "x-real-ip": "198.51.100.7", "x-forwarded-for": "203.0.113.9", forwarded: "for=203.0.113.9", "x-user-id": randomUUID() };
  for (let i = 0; i < 20; i++) {
    const response = await call("/api/v1/dictionary?term=book", d, { headers: { ...forged, "x-forwarded-for": `10.0.0.${i}` } });
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
  }
  const limited = await call("/api/v1/dictionary?term=book", d, { headers: { ...forged, "x-forwarded-for": "10.9.9.9" } });
  expect(limited.status).toBe(429);
  expect(limited.headers.get("content-type")).toContain("application/problem+json");
  expect(limited.headers.get("cache-control")).toBe("no-store");
  expect(await limited.json()).toMatchObject({ status: 429, detail: "Word lookup rate limit reached." });
  expect((await call("/api/v1/dictionary?term=book", d, { headers: { "x-real-ip": "198.51.100.8" } })).status).toBe(200);
  // Without a trusted ingress header every anonymous caller shares one bucket, so spoofing cannot buy quota.
  const shared = deps(null);
  for (let i = 0; i < 20; i++) expect((await call("/api/v1/dictionary?term=book", shared, { headers: { "x-forwarded-for": `10.1.1.${i}` } })).status).toBe(200);
  expect((await call("/api/v1/dictionary?term=book", shared, { headers: { "x-forwarded-for": "10.2.2.2" } })).status).toBe(429);
});

it("gives signed-in learners their own bucket and keeps User A and User B independent", async () => {
  const d = deps("x-real-ip");
  const a = await session(), b = await session();
  for (let i = 0; i < 20; i++) expect((await call("/api/v1/dictionary?term=book", d, { headers: { cookie: a.cookie, "x-real-ip": "198.51.100.7" } })).status).toBe(200);
  expect((await call("/api/v1/dictionary?term=book", d, { headers: { cookie: a.cookie, "x-real-ip": "198.51.100.99" } })).status).toBe(429);
  expect((await call("/api/v1/dictionary?term=book", d, { headers: { cookie: b.cookie, "x-real-ip": "198.51.100.7" } })).status).toBe(200);
  expect((await call("/api/v1/dictionary?term=book", d, { headers: { "x-real-ip": "198.51.100.7" } })).status).toBe(200);
});

it("keeps /senses private: 401 anonymous, forged cookie 401, 200 for a learner, USER role is mandatory for every active account", async () => {
  const d = deps();
  stub.definitions.set("run", ok([entry("run", [{ definition: "move fast" }, { definition: "operate" }])]));
  expect((await call("/api/v1/dictionary/senses?term=run", d)).status).toBe(401);
  expect((await call("/api/v1/dictionary/senses?term=run", d, { headers: { cookie: `tenglish-next-session=${"A".repeat(43)}` } })).status).toBe(401);
  const user = await session();
  const response = await call("/api/v1/dictionary/senses?term=run", d, { headers: { cookie: user.cookie } });
  expect(response.status).toBe(200);
  expect((await response.json()).senses).toHaveLength(1);
  const all = await call("/api/v1/dictionary/senses?term=run&primary=include", d, { headers: { cookie: user.cookie } });
  expect((await all.json()).senses).toHaveLength(2);
  expect((await call("/api/v1/dictionary/senses?term=run&primary=yes", d, { headers: { cookie: user.cookie } })).status).toBe(400);
  const adminOnly = await session(["ADMIN"]);
  // Like Spring, an account without a USER row receives the mandatory USER role, so an ADMIN-only row still reaches its own bucket.
  expect((await call("/api/v1/dictionary/senses?term=run", d, { headers: { cookie: adminOnly.cookie } })).status).toBe(200);
  await pool.query("UPDATE users SET status='deleting' WHERE id=$1", [user.id]);
  expect((await call("/api/v1/dictionary/senses?term=run", d, { headers: { cookie: user.cookie } })).status).toBe(401);
});

it("validates parameters, enforces methods and CSRF, and fails closed when the limiter store is down", async () => {
  const d = deps();
  expect((await call("/api/v1/dictionary", d)).status).toBe(400);
  expect((await call("/api/v1/dictionary?term=%3Cscript%3E", d)).status).toBe(400);
  expect((await call("/api/v1/dictionary?term=book&locale=fr", d)).status).toBe(400);
  expect((await call("/api/v1/dictionary?term=book", d, { method: "POST" })).status).toBe(403);
  const user = await session();
  const token = csrfTokenFor(ctx.config.csrfKey, user.token);
  const post = await call("/api/v1/dictionary?term=book", d, { method: "POST", headers: { cookie: user.cookie, "x-xsrf-token": token } });
  expect(post.status).toBe(405);
  expect(post.headers.get("allow")).toBe("GET");
  const broken: Database = { ...db, query: (async (text: string) => { if (/next_rate_windows|next_provider_leases/.test(text)) throw new Error("postgres://secret"); return pool.query(text); }) as Database["query"],
    transaction: async () => { throw new Error("postgres://secret"); } };
  const failing = { service: createDictionaryService({ limiter: createLimiter(broken, key, clock), provider: stub, clock }), trustedClientIpHeader: null };
  stub.calls.length = 0;
  const response = await call("/api/v1/dictionary?term=book", failing);
  expect(response.status).toBe(503);
  expect(JSON.stringify(await response.json())).not.toContain("secret");
  expect(stub.calls).toEqual([]);
});

// --- Remaining DictionaryServiceTests parity ---------------------------------------------------------------------------

it("never invents a missing phonetic or translation and marks the entry partial", async () => {
  stub.definitions.set("plain", ok([{ word: "plain", meanings: [{ partOfSpeech: "adjective", definitions: [{ definition: "simple" }] }] }]));
  stub.translations = () => ({ status: 500, body: null });
  const entry = await make(stub).lookup(anon("p1"), "plain", "vi");
  expect(entry).toMatchObject({ ipa: "", meaningEn: "simple", meaningVi: "", translationSource: "Dictionary API", partial: true, partOfSpeech: "adjective",
    sourceUrl: "https://dictionaryapi.dev/", licenseName: "", licenseUrl: "" });
});

it("translates when the dictionary is unavailable and treats an exhausted provider quota as unavailable", async () => {
  stub.definitions.set("hello", { status: 503, body: null });
  const entry = await make(stub).lookup(anon("q1"), "hello", "vi");
  expect(entry).toMatchObject({ meaningEn: "", meaningVi: "vi:hello", sourceTitle: "MyMemory", sourceUrl: "https://mymemory.translated.net/", partial: true });
  stub.translations = () => ok({ responseStatus: 200, quotaFinished: true, responseData: { translatedText: "x" } });
  const exhausted = await problem(make(stub).lookup(anon("q2"), "hello", "es"));
  expect([exhausted.status, exhausted.message]).toEqual([503, "Word lookup is unavailable."]);
});

it("expires cached entries after fifteen minutes", async () => {
  const service = make(stub);
  await service.lookup(anon("c1"), "book", "en");
  now += 15 * 60_000 - 1000;
  await service.lookup(anon("c1"), "book", "en");
  expect(stub.calls).toEqual(["def:book"]);
  now += 2000;
  await service.lookup(anon("c1"), "book", "en");
  expect(stub.calls).toEqual(["def:book", "def:book"]);
});

it("only rewrites validated plural forms and leaves ambiguous or non-word input alone", () => {
  expect(["books", "boxes", "cities", "heroes", "dogs", "churches"].map(inflectionBase)).toEqual(["book", "box", "city", "hero", "dog", "church"]);
  for (const same of ["glass", "bus", "analysis", "it's", "ice-cream", "two words", "go", "is", "ies", "yes"]) expect(inflectionBase(same), same).toBe(same);
});

it("keeps homograph entries apart, caches sense translations, and keeps the original on translation failure", async () => {
  stub.definitions.set("lead", ok([
    { word: "lead", phonetic: "/liːd/", meanings: [{ partOfSpeech: "verb", definitions: [{ definition: "guide" }, { definition: "be first" }] }] },
    { word: "lead", phonetic: "/lɛd/", meanings: [{ partOfSpeech: "noun", definitions: [{ definition: "a metal" }, { definition: "guide" }] }] },
  ]));
  const service = make(stub);
  const first = await service.senses(learner("h1"), "lead", "vi");
  const ids = first.senses.map(s => s.entryId);
  expect(new Set(ids).size).toBe(2);
  expect(first.senses.map(s => [s.definition, s.homograph, s.ipa])).toEqual([["be first", 1, "/liːd/"], ["a metal", 2, "/lɛd/"], ["guide", 2, "/lɛd/"]]);
  expect(first.senses.filter(s => s.definition === "guide")).toHaveLength(1); // primary "guide" belongs to entry 1 and is skipped there only
  expect(new Set(first.senses.map(s => s.id)).size).toBe(first.senses.length);
  const before = stub.calls.filter(c => c.startsWith("tr:vi:")).length;
  await service.senses(learner("h2"), "lead", "vi");
  expect(stub.calls.filter(c => c.startsWith("tr:vi:")).length).toBe(before);
  stub.definitions.set("fail", ok([entry("fail", [{ definition: "first" }, { definition: "second sense" }])]));
  stub.translations = () => ({ status: 500, body: null });
  const failed = await make(stub).senses(learner("h3"), "fail", "vi");
  expect(failed.senses).toEqual([expect.objectContaining({ definition: "second sense", translation: "", translationSource: "" })]);
});
