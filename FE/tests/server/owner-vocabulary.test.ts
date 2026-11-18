import { afterAll, beforeEach, expect, it } from "vitest";
import { randomBytes, randomUUID } from "node:crypto";
import type { DictionaryProvider, ProviderResult } from "@/server/dictionary/provider";
import { createDictionaryService } from "@/server/dictionary/service";
import { createLimiter } from "@/server/rate-limit";
import { account, at, call, clock, idle, pool, rawDb, resetOwners, vocab, type Account } from "./owner-harness";

afterAll(async () => pool.end());
beforeEach(resetOwners);

const count = async (sql: string, ...values: unknown[]) => (await pool.query(sql, values)).rows[0].n as number;

// --- Saved vocabulary -------------------------------------------------------------------------------------------------
const putSaved = (who: Account | null, id: string) => call(`/api/v1/me/saved-vocabulary/${id}`, who, { method: "PUT" });
const delSaved = (who: Account | null, id: string) => call(`/api/v1/me/saved-vocabulary/${id}`, who, { method: "DELETE" });

it("saves, lists and removes idempotently with translations, fallbacks and pagination", async () => {
  const a = await account();
  const one = await vocab("sv.one", "PUBLISHED", { en: { definition: "one en", examples: "ex en" }, vi: { definition: "mot vi", examples: "vd" } }, "One");
  const two = await vocab("sv.two", "ARCHIVED", { en: { definition: "two en" } }, "Two");
  const three = await vocab("sv.three", "PUBLISHED", {}, "Three");
  const created = await putSaved(a, one);
  expect([created.status, created.headers.get("cache-control")]).toEqual([201, "no-store"]);
  expect((await putSaved(a, one)).status).toBe(204);
  await pool.query("UPDATE saved_vocabulary SET created_at='2026-03-10T08:00:00Z'");
  expect((await putSaved(a, two)).status).toBe(201);
  await pool.query("UPDATE saved_vocabulary SET created_at='2026-03-10T08:30:00Z' WHERE vocabulary_id=$1", [two]);
  expect((await putSaved(a, three)).status).toBe(201);
  expect(await count("SELECT count(*)::int n FROM saved_vocabulary")).toBe(3);
  const vi = await (await call("/api/v1/me/saved-vocabulary?locale=vi&size=2", a)).json();
  expect(vi).toMatchObject({ page: 0, size: 2, hasMore: true });
  expect(Object.keys(vi.items[0]).sort()).toEqual(["contentKey", "createdAt", "definition", "examples", "headword", "id", "version", "vocabularyId"]);
  expect(vi.items.map((i: { headword: string; definition: string }) => [i.headword, i.definition])).toEqual([["Three", "Three"], ["Two", "two en"]]); // newest first; headword when no translation, en fallback when no vi
  const next = await (await call("/api/v1/me/saved-vocabulary?locale=vi&size=2&page=1", a)).json();
  expect(next.items.map((i: { definition: string; examples: string; createdAt: string }) => [i.definition, i.examples, i.createdAt])).toEqual([["mot vi", "vd", "2026-03-10T08:00:00Z"]]);
  expect((await delSaved(a, one)).status).toBe(204);
  expect((await delSaved(a, one)).status).toBe(204);
  expect(await count("SELECT count(*)::int n FROM saved_vocabulary")).toBe(2);
});

it("enforces authentication, ownership, CSRF and input bounds for saved vocabulary", async () => {
  const a = await account(), b = await account(), id = await vocab("sv.guard"), draft = await vocab("sv.draft", "DRAFT");
  expect((await call("/api/v1/me/saved-vocabulary", null)).status).toBe(401);
  expect((await call(`/api/v1/me/saved-vocabulary/${id}`, a, { method: "PUT", csrf: false })).status).toBe(403);
  expect((await call(`/api/v1/me/saved-vocabulary/${id}`, a, { method: "DELETE", headers: { origin: "https://evil.example" } })).status).toBe(403);
  expect((await putSaved(a, "not-a-uuid")).status).toBe(400);
  expect((await putSaved(a, randomUUID())).status).toBe(404);
  expect((await putSaved(a, draft)).status).toBe(404);
  expect(await (await putSaved(a, draft)).json()).toMatchObject({ title: "Vocabulary not found", detail: "Vocabulary was not found." });
  for (const query of ["locale=fr", "size=0", "size=101", "page=-1"]) expect((await call(`/api/v1/me/saved-vocabulary?${query}`, a)).status, query).toBe(400);
  expect((await call("/api/v1/me/saved-vocabulary?size=abc", a)).status).toBe(400);
  expect((await call("/api/v1/me/saved-vocabulary", a, { method: "POST", body: {} })).status).toBe(405);
  expect((await call(`/api/v1/me/saved-vocabulary/${id}`, a)).status).toBe(405);
  await putSaved(a, id);
  expect((await (await call("/api/v1/me/saved-vocabulary", b)).json()).items).toEqual([]);
  expect((await delSaved(b, id)).status).toBe(204);
  expect((await (await call("/api/v1/me/saved-vocabulary", a)).json()).items).toHaveLength(1);
  await pool.query("UPDATE users SET status='deleting' WHERE id=$1", [a.id]);
  expect((await call("/api/v1/me/saved-vocabulary", a)).status).toBe(401);
  expect((await putSaved(a, id)).status).toBe(401);
});

it("concurrent saves create exactly one owner/vocabulary pair", async () => {
  const a = await account(), id = await vocab("sv.race");
  const results = await Promise.all(Array.from({ length: 12 }, () => putSaved(a, id)));
  expect(results.map(r => r.status).sort()).toEqual([201, ...Array(11).fill(204)].sort());
  expect(await count("SELECT count(*)::int n FROM saved_vocabulary")).toBe(1);
});

// --- Word notes -------------------------------------------------------------------------------------------------------
const note = (overrides: object = {}) => ({ term: "book", ipa: "/bʊk/", meaningEn: "written pages", meaningVi: "", meaningEs: "", example: "A book.", sourceTitle: "Dictionary API",
  sourceUrl: "https://dictionaryapi.dev/", licenseName: "CC", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", translationSource: "Dictionary API", ...overrides });
const postNote = (who: Account | null, body: unknown) => call("/api/v1/me/word-notes", who, { method: "POST", body });
const listNotes = async (who: Account, query = "") => (await call(`/api/v1/me/word-notes${query}`, who)).json();

it("persists notes per owner, keeps the first save, and lets only the owner delete", async () => {
  const a = await account(), b = await account();
  const first = await postNote(a, note());
  expect([first.status, first.headers.get("cache-control")]).toEqual([201, "no-store"]);
  const saved = await first.json();
  expect(Object.keys(saved).sort()).toEqual(["createdAt", "example", "id", "ipa", "licenseName", "licenseUrl", "meaningEn", "meaningEs", "meaningVi", "partOfSpeech", "reviewDueOn", "reviewIntervalDays", "reviewRepetitions", "sourceTitle", "sourceUrl", "term", "translationSource"]);
  expect(saved).toMatchObject({ reviewDueOn: "2026-03-10", reviewIntervalDays: 0, reviewRepetitions: 0 }); // VOCAB-008: a new word is due today
  expect(saved).toMatchObject({ term: "book", partOfSpeech: "", createdAt: "2026-03-10T09:00:00Z" });
  const repeat = await postNote(a, note({ term: "  BOOK ", meaningEn: "different later meaning" }));
  expect(repeat.status).toBe(200);
  expect(await repeat.json()).toEqual(saved);
  expect((await postNote(a, note({ term: "o’clock" }))).status).toBe(201);
  expect((await postNote(a, note({ term: "o'clock" }))).status).toBe(200); // curly and straight apostrophes are one term
  expect((await postNote(b, note())).status).toBe(201);
  expect((await call(`/api/v1/me/word-notes/${saved.id}`, b, { method: "DELETE" })).status).toBe(204);
  expect((await listNotes(a)).items).toHaveLength(2);
  expect((await listNotes(b)).items).toHaveLength(1);
  expect((await call(`/api/v1/me/word-notes/${saved.id}`, a, { method: "DELETE" })).status).toBe(204);
  expect((await call(`/api/v1/me/word-notes/${saved.id}`, a, { method: "DELETE" })).status).toBe(204);
  expect((await listNotes(a)).items.map((n: { term: string }) => n.term)).toEqual(["o'clock"]); // the stored term is the normalized form (curly apostrophe becomes straight)
  expect((await call("/api/v1/me/word-notes/not-a-uuid", a, { method: "DELETE" })).status).toBe(400);
});

it("rejects anonymous callers, missing CSRF, forged or unknown fields, bad values and oversize bodies", async () => {
  const a = await account();
  expect((await postNote(null, note())).status).toBe(403);
  expect((await call("/api/v1/me/word-notes", null)).status).toBe(401);
  expect((await call("/api/v1/me/word-notes", a, { method: "POST", body: note(), csrf: false })).status).toBe(403);
  const bad: Array<[string, object]> = [
    ["owner field", { userId: randomUUID() }], ["unknown field", { id: randomUUID() }], ["non-text", { ipa: 5 }], ["null field", { example: null }],
    ["control char", { example: "bad\u0007" }], ["too long ipa", { ipa: "x".repeat(161) }], ["too long meaning", { meaningEn: "x".repeat(2001) }],
    ["html term", { term: "<script>" }], ["digits", { term: "abc123" }], ["six words", { term: "a b c d e f" }], ["empty term", { term: "  " }],
    ["no meaning", { meaningEn: "", meaningVi: "", meaningEs: "" }], ["foreign source", { sourceUrl: "https://evil.example/x" }], ["http source", { sourceUrl: "http://dictionaryapi.dev/" }],
    ["userinfo source", { licenseUrl: "https://user@creativecommons.org/x" }], ["bad part", { partOfSpeech: "wizard" }], ["long term", { term: "a".repeat(81) }],
  ];
  for (const [label, extra] of bad) expect((await postNote(a, { ...note(), ...extra })).status, label).toBe(400);
  expect(await (await postNote(a, [])).json()).toMatchObject({ status: 400, detail: "Invalid word request." });
  for (const body of ["", "{", "[1]", "null"]) expect((await call("/api/v1/me/word-notes", a, { method: "POST", raw: body, headers: { "content-type": "application/json" } })).status, body).toBe(400);
  const big = JSON.stringify({ ...note(), example: "x".repeat(70_000) });
  const declared = await call("/api/v1/me/word-notes", a, { method: "POST", raw: big, headers: { "content-type": "application/json", "content-length": String(big.length) } });
  expect([declared.status, declared.headers.get("cache-control"), await declared.json()]).toEqual([413, "no-store", { title: "Word request exceeds limit", status: 413 }]);
  expect((await call("/api/v1/me/word-notes", a, { method: "POST", raw: big, headers: { "content-type": "application/json" } })).status).toBe(400); // undeclared stream that outgrows the bound
  expect((await call("/api/v1/me/word-notes", a, { method: "POST", raw: "x", headers: { "content-type": "text/plain" } })).status).toBe(415);
  expect((await call("/api/v1/me/word-notes", a, { method: "PUT", body: note() })).status).toBe(405);
  expect((await call("/api/v1/me/word-notes", a, { method: "POST", body: note({ partOfSpeech: "Noun" }) })).status).toBe(201);
  expect(await count("SELECT count(*)::int n FROM word_notes")).toBe(1);
});

it("rejects stale sessions, and a save racing deletion waits for the owner lock and cannot recreate data", async () => {
  const a = await account(), b = await account();
  await pool.query("UPDATE users SET status='deleting' WHERE id=$1", [b.id]);
  for (const response of [await call("/api/v1/me/word-notes", b), await postNote(b, note())]) expect(response.status).toBe(401);
  const deleting = await pool.connect();
  try {
    await deleting.query("BEGIN");
    await deleting.query("SELECT 1 FROM users WHERE id=$1 FOR UPDATE", [a.id]);
    await deleting.query("UPDATE users SET status='deleting' WHERE id=$1", [a.id]);
    const racing = postNote(a, note());
    await idle(300);
    await deleting.query("COMMIT");
    expect((await racing).status).toBe(401);
  } finally { deleting.release(); }
  expect(await count("SELECT count(*)::int n FROM word_notes")).toBe(0);
});

it("concurrent saves keep one note and database constraints protect other owners", async () => {
  const a = await account(), b = await account();
  const burst = await Promise.all(Array.from({ length: 10 }, () => postNote(a, note())));
  expect(burst.map(r => r.status).sort()).toEqual([200, 200, 200, 200, 200, 200, 200, 200, 200, 201]);
  expect(await count("SELECT count(*)::int n FROM word_notes WHERE user_id=$1", a.id)).toBe(1);
  await postNote(b, note());
  await expect(pool.query("INSERT INTO word_notes(id,user_id,normalized_term,term,meaning_en) VALUES ($1,$2,'book','book','x')", [randomUUID(), a.id])).rejects.toThrow();
  await expect(pool.query("INSERT INTO word_notes(id,user_id,normalized_term,term) VALUES ($1,$2,'other','other')", [randomUUID(), a.id])).rejects.toThrow();
  await pool.query("DELETE FROM users WHERE id=$1", [a.id]);
  expect((await pool.query("SELECT user_id FROM word_notes")).rows).toEqual([{ user_id: b.id }]);
});

it("applies bounded pagination and an exact normalized term filter", async () => {
  const a = await account();
  for (const [index, term] of ["alpha", "bravo", "charlie", "Delta Force", "echo"].entries()) {
    await postNote(a, note({ term }));
    await pool.query("UPDATE word_notes SET created_at=$1 WHERE normalized_term=$2", [`2026-03-10T09:0${index}:00Z`, term.toLowerCase()]);
  }
  const first = await listNotes(a, "?size=2");
  expect(first).toMatchObject({ page: 0, size: 2, hasMore: true });
  expect(first.items.map((n: { term: string }) => n.term)).toEqual(["echo", "Delta Force"]);
  expect((await listNotes(a, "?size=2&page=2")).items.map((n: { term: string }) => n.term)).toEqual(["alpha"]);
  expect((await listNotes(a, "?term=%20DELTA%20%20force")).items.map((n: { term: string }) => n.term)).toEqual(["Delta Force"]);
  expect((await listNotes(a, "?term=delta")).items).toEqual([]);
  for (const query of ["size=0", "size=101", "page=-1", "page=100001", "term=%3Cscript%3E", "size=abc"]) expect((await call(`/api/v1/me/word-notes?${query}`, a)).status, query).toBe(400);
});

// --- Part-of-speech enrichment ---------------------------------------------------------------------------------------
class Provider implements DictionaryProvider {
  definitions = new Map<string, ProviderResult>();
  calls: string[] = [];
  gate: Promise<void> | null = null;
  async definition(term: string) { this.calls.push(term); await this.gate; return this.definitions.get(term) ?? { status: 404, body: null }; }
  async translate() { return { status: 503, body: null } as ProviderResult; }
}
const deps = (provider: Provider) => ({ service: createDictionaryService({ limiter: createLimiter(rawDb, randomBytes(32), clock), provider, clock }), trustedClientIpHeader: null });
const entryWith = (meanings: Array<{ partOfSpeech: string; definitions: string[] }>) => ({ word: "x", phonetic: "/x/", meanings: meanings.map(m => ({ partOfSpeech: m.partOfSpeech, definitions: m.definitions.map(definition => ({ definition })) })) });
const enrich = (who: Account | null, id: string, provider: Provider) => call(`/api/v1/me/word-notes/${id}/part-of-speech`, who, { method: "POST", overrides: { dictionary: deps(provider) } });

it("enriches a legacy note only on an exact single-sense match and preserves notes otherwise", async () => {
  const a = await account(), b = await account(), provider = new Provider();
  provider.definitions.set("book", { status: 200, body: [entryWith([{ partOfSpeech: "noun", definitions: ["written pages"] }, { partOfSpeech: "verb", definitions: ["to reserve"] }])] });
  provider.definitions.set("bank", { status: 200, body: [entryWith([{ partOfSpeech: "noun", definitions: ["hold"] }, { partOfSpeech: "verb", definitions: ["hold"] }])] });
  const book = await (await postNote(a, note({ meaningEn: "Written   pages" }))).json();
  const bank = await (await postNote(a, note({ term: "bank", meaningEn: "hold" }))).json();
  const missing = await (await postNote(a, note({ term: "zzzz", meaningEn: "nothing" }))).json();
  expect((await enrich(a, book.id, provider)).status).toBe(200);
  expect((await listNotes(a)).items.find((n: { id: string }) => n.id === book.id).partOfSpeech).toBe("noun");
  const calls = provider.calls.length;
  expect((await (await enrich(a, book.id, provider)).json()).partOfSpeech).toBe("noun");
  expect(provider.calls).toHaveLength(calls); // already filled: no provider call
  expect((await (await enrich(a, bank.id, provider)).json()).partOfSpeech).toBe(""); // ambiguous
  const absent = await enrich(a, missing.id, provider); // the lookup that bounds provider work answers 404 first, as in Spring
  expect([absent.status, (await absent.json()).detail]).toEqual([404, "Word not found."]);
  provider.definitions.set("cloud", { status: 503, body: null });
  expect(await count("SELECT count(*)::int n FROM word_notes WHERE user_id=$1", a.id)).toBe(3);
  const unavailable = await postNote(a, note({ term: "cloud", meaningEn: "sky water" }));
  expect((await enrich(a, (await unavailable.json()).id, provider)).status).toBe(503);
  expect((await enrich(b, book.id, provider)).status).toBe(404);
  expect(await (await enrich(b, book.id, provider)).json()).toMatchObject({ detail: "Word not found." });
  expect((await enrich(a, "not-a-uuid", provider)).status).toBe(400);
  expect((await enrich(null, book.id, provider)).status).toBe(403);
  expect((await call(`/api/v1/me/word-notes/${book.id}/part-of-speech`, a, { method: "GET" })).status).toBe(405);
});

it("concurrent enrichment keeps the first write and cannot resurrect a deleted note", async () => {
  const a = await account(), provider = new Provider();
  provider.definitions.set("book", { status: 200, body: [entryWith([{ partOfSpeech: "noun", definitions: ["written pages"] }])] });
  const saved = await (await postNote(a, note())).json();
  const both = await Promise.all([enrich(a, saved.id, provider), enrich(a, saved.id, provider)]);
  expect(both.map(r => r.status)).toEqual([200, 200]);
  expect((await pool.query("SELECT part_of_speech FROM word_notes")).rows).toEqual([{ part_of_speech: "noun" }]);

  const other = await (await postNote(a, note({ term: "bank", meaningEn: "written pages" }))).json();
  provider.definitions.set("bank", { status: 200, body: [entryWith([{ partOfSpeech: "noun", definitions: ["written pages"] }])] });
  let open!: () => void;
  provider.gate = new Promise<void>(resolve => { open = resolve; });
  const pending = enrich(a, other.id, provider);
  await idle(200);
  expect((await call(`/api/v1/me/word-notes/${other.id}`, a, { method: "DELETE" })).status).toBe(204);
  open();
  const result = await pending;
  expect(result.status).toBe(404);
  expect(await count("SELECT count(*)::int n FROM word_notes WHERE id=$1", other.id)).toBe(0);
});

// --- VOCAB-008 spaced review -------------------------------------------------------------------------------------------
const rate = (who: Account | null, id: string, body: unknown, init: { csrf?: boolean } = {}) => call(`/api/v1/me/word-notes/${id}/review`, who, { method: "POST", body, ...init });
const summary = async (who: Account) => (await call("/api/v1/me/word-notes/review/summary", who)).json();
const queue = async (who: Account, query = "") => (await call(`/api/v1/me/word-notes/review${query}`, who)).json();

it("serves due words with interval previews and moves them forward by the SM-2 rule", async () => {
  const a = await account();
  const saved = await (await postNote(a, note())).json();
  expect(await summary(a)).toEqual({ dueToday: 1, total: 1, today: "2026-03-10" });
  const due = await queue(a);
  expect(due).toMatchObject({ dueToday: 1, today: "2026-03-10" });
  expect(due.items).toHaveLength(1);
  expect(due.items[0].note.id).toBe(saved.id);
  expect(due.items[0].reviewPreview).toEqual({ again: 1, hard: 1, good: 1, easy: 1 });
  const rated = await rate(a, saved.id, { rating: "good" });
  expect([rated.status, rated.headers.get("cache-control")]).toEqual([200, "no-store"]);
  expect(await rated.json()).toMatchObject({ id: saved.id, reviewDueOn: "2026-03-11", reviewIntervalDays: 1, reviewRepetitions: 1 });
  // Double submit or stale tab: not due any more, nothing changes.
  const again = await rate(a, saved.id, { rating: "again" });
  expect([again.status, again.headers.get("content-type")]).toEqual([409, "application/problem+json"]);
  expect(await count("SELECT review_lapses::int n FROM word_notes WHERE id=$1", saved.id)).toBe(0);
  expect(await summary(a)).toEqual({ dueToday: 0, total: 1, today: "2026-03-10" });
  expect((await queue(a)).items).toEqual([]);
  // Two repetitions and a six-day interval: Good gives 6 x 2.5 = 15 days; the preview says the same.
  await pool.query("UPDATE word_notes SET review_due_on='2026-03-07', review_repetitions=2, review_interval_days=6 WHERE id=$1", [saved.id]);
  expect((await queue(a)).items[0].reviewPreview).toEqual({ again: 1, hard: 15, good: 15, easy: 15 });
  expect(await (await rate(a, saved.id, { rating: "good" })).json()).toMatchObject({ reviewDueOn: "2026-03-25", reviewIntervalDays: 15 });
  expect(await count("SELECT (last_reviewed_at = '2026-03-10T09:00:00Z')::int n FROM word_notes WHERE id=$1", saved.id)).toBe(1);
});

it("orders the queue by due date, bounds its size and uses the learner's time zone", async () => {
  const a = await account();
  const ids: string[] = [];
  for (const term of ["apple", "book", "camera"]) ids.push((await (await postNote(a, note({ term }))).json()).id);
  await pool.query("UPDATE word_notes SET review_due_on='2026-03-08' WHERE id=$1", [ids[1]]);
  await pool.query("UPDATE word_notes SET review_due_on='2026-03-11' WHERE id=$1", [ids[2]]);
  const due = await queue(a);
  expect(due.items.map((item: { note: { id: string } }) => item.note.id)).toEqual([ids[1], ids[0]]);
  expect((await queue(a, "?size=1")).items).toHaveLength(1);
  for (const size of ["0", "51", "-1", "abc", "1.5"]) expect((await call(`/api/v1/me/word-notes/review?size=${size}`, a)).status, size).toBe(400);
  // 11:00 UTC on 10 March is already 01:00 on 11 March in Kiritimati (UTC+14), while UTC is still on the 10th.
  at("2026-03-10T11:00:00Z");
  const east = await account(["USER"], { timezone: "Pacific/Kiritimati" });
  const saved = await (await postNote(east, note())).json();
  expect(saved.reviewDueOn).toBe("2026-03-11");
  expect(await summary(east)).toEqual({ dueToday: 1, total: 1, today: "2026-03-11" });
  await pool.query("UPDATE users SET timezone='Not/AZone' WHERE id=$1", [east.id]);
  expect((await summary(east)).today).toBe("2026-03-10"); // invalid zone falls back to UTC
});

it("keeps reviews owner-only and rejects anonymous, CSRF-less and malformed ratings", async () => {
  const a = await account(), b = await account();
  const saved = await (await postNote(a, note())).json();
  expect((await call("/api/v1/me/word-notes/review/summary", null)).status).toBe(401);
  expect((await call("/api/v1/me/word-notes/review", null)).status).toBe(401);
  expect((await rate(null, saved.id, { rating: "good" })).status).toBe(403);
  expect((await rate(a, saved.id, { rating: "good" }, { csrf: false })).status).toBe(403);
  expect(await summary(b)).toEqual({ dueToday: 0, total: 0, today: "2026-03-10" });
  expect((await queue(b)).items).toEqual([]);
  expect((await rate(b, saved.id, { rating: "good" })).status).toBe(404);
  expect((await rate(a, randomUUID(), { rating: "good" })).status).toBe(404);
  for (const body of [null, [], {}, { rating: "perfect" }, { rating: "Good" }, { rating: 3 }, { rating: null }, { rating: "good", dueOn: "2099-01-01" }])
    expect((await rate(a, saved.id, body)).status, JSON.stringify(body)).toBe(400);
  expect((await rate(a, "not-a-uuid", { rating: "good" })).status).toBe(400);
  const big = "x".repeat(65537);
  expect((await call(`/api/v1/me/word-notes/${saved.id}/review`, a, { method: "POST", raw: big, headers: { "content-type": "application/json", "content-length": String(big.length) } })).status).toBe(413);
  expect((await call("/api/v1/me/word-notes/review/summary", a, { method: "POST", body: {} })).status).toBe(405);
  expect((await call(`/api/v1/me/word-notes/${saved.id}/review`, a)).status).toBe(405);
  expect(await count("SELECT review_repetitions::int n FROM word_notes WHERE id=$1", saved.id)).toBe(0);
});

it("applies concurrent ratings once and stops reviews when the account is deleted", async () => {
  const a = await account();
  const saved = await (await postNote(a, note())).json();
  const results = await Promise.all(Array.from({ length: 6 }, () => rate(a, saved.id, { rating: "good" })));
  expect(results.map(r => r.status).sort()).toEqual([200, 409, 409, 409, 409, 409]);
  expect(await count("SELECT review_repetitions::int n FROM word_notes WHERE id=$1", saved.id)).toBe(1);
  await pool.query("UPDATE word_notes SET review_due_on='2026-03-10' WHERE id=$1", [saved.id]);
  await pool.query("UPDATE users SET status='deleting' WHERE id=$1", [a.id]);
  expect((await rate(a, saved.id, { rating: "good" })).status).toBe(401);
  expect((await call("/api/v1/me/word-notes/review/summary", a)).status).toBe(401);
  await pool.query("DELETE FROM users WHERE id=$1", [a.id]);
  expect(await count("SELECT count(*)::int n FROM word_notes WHERE id=$1", saved.id)).toBe(0);
});
