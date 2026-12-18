import { afterAll, beforeEach, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import keys from "@/server/review/item-keys.json";
import { account, at, call, pool, resetOwners, type Account } from "./owner-harness";

afterAll(async () => pool.end());
beforeEach(resetOwners);

// REVIEW-001: spaced review of missed multiple-choice questions (docs/migrations/0023-review-001-missed-item-reviews.md).
const [K1, K2, K3] = keys as string[];
const count = async (sql: string, ...values: unknown[]) => (await pool.query(sql, values)).rows[0].n as number;
const miss = (who: Account | null, body: unknown, init: { csrf?: boolean } = {}) => call("/api/v1/me/missed-items", who, { method: "POST", body, ...init });
const rate = (who: Account | null, body: unknown, init: { csrf?: boolean } = {}) => call("/api/v1/me/missed-items/review", who, { method: "POST", body, ...init });
const queue = async (who: Account, query = "") => (await call(`/api/v1/me/missed-items/review${query}`, who)).json();
const summary = async (who: Account) => (await call("/api/v1/me/review/summary", who)).json();
const row = async (who: Account, key: string) => (await pool.query("SELECT to_char(review_due_on,'YYYY-MM-DD') due, review_interval_days i, review_repetitions r, review_lapses l, last_missed_at m, last_reviewed_at v FROM missed_item_reviews WHERE user_id=$1 AND item_key=$2", [who.id, key])).rows[0];

it("records a miss once per item and stores only the key and the schedule", async () => {
  const a = await account();
  const first = await miss(a, { itemKey: K1 });
  expect([first.status, first.headers.get("cache-control"), await first.json()]).toEqual([201, "no-store", { created: true, reviewDueOn: "2026-03-10" }]);
  expect((await miss(a, { itemKey: K1 })).status).toBe(200);
  expect(await count("SELECT count(*)::int n FROM missed_item_reviews")).toBe(1);
  expect(await row(a, K1)).toMatchObject({ due: "2026-03-10", i: 0, r: 0, l: 0, v: null });
  const columns = (await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='missed_item_reviews' ORDER BY 1")).rows.map(r => r.column_name);
  expect(columns).toEqual(["item_key", "last_missed_at", "last_reviewed_at", "review_due_on", "review_ease_permille", "review_interval_days", "review_lapses", "review_repetitions", "user_id"]);
});

it("accepts a Japanese comprehension key (V26) and still rejects unknown kinds", async () => {
  const a = await account();
  const japanese = (keys as string[]).find(key => key.startsWith("japanese:"))!;
  expect((await miss(a, { itemKey: japanese })).status).toBe(201);
  expect((await queue(a)).items.map((i: { itemKey: string }) => i.itemKey)).toEqual([japanese]);
  expect((await rate(a, { itemKey: japanese, rating: "easy" })).status).toBe(200);
  for (const itemKey of ["speaking:a:b", "japanese:UPPER:q1", "japanese:minna-reading-1"]) expect((await miss(a, { itemKey })).status, itemKey).toBe(400);
  await expect(pool.query("INSERT INTO missed_item_reviews(user_id,item_key,review_due_on,last_missed_at) VALUES ($1,'speaking:a:b','2026-03-10',now())", [a.id])).rejects.toThrow();
});

it("rejects unknown, malformed and over-specified requests without storing anything", async () => {
  const a = await account();
  const bad: unknown[] = [{}, { itemKey: 5 }, { itemKey: "" }, { itemKey: "reading:no-such-lesson:no-such-question" }, { itemKey: "speaking:a:b" }, { itemKey: `${K1};DROP` },
    { itemKey: K1, userId: randomUUID() }, { itemKey: K1, extra: 1 }, [K1], null, "text"];
  for (const body of bad) expect((await miss(a, body)).status, JSON.stringify(body)).toBe(400);
  expect((await call("/api/v1/me/missed-items", a, { method: "POST", raw: "{oops", headers: { "content-type": "application/json" } })).status).toBe(400);
  expect((await call("/api/v1/me/missed-items", a, { method: "POST", raw: JSON.stringify({ itemKey: K1, pad: "x".repeat(4096) }), headers: { "content-type": "application/json" } })).status).toBe(400); // a streamed body past the 2 KiB limit;
  expect(await count("SELECT count(*)::int n FROM missed_item_reviews")).toBe(0);
  expect((await call("/api/v1/me/missed-items", a, { method: "PUT" })).status).toBe(405);
});

it("moves a rated item forward by the SM-2 rule and answers 409 when it is not due", async () => {
  const a = await account();
  await miss(a, { itemKey: K1 });
  const due = await queue(a);
  expect(due).toMatchObject({ dueToday: 1, today: "2026-03-10", items: [{ itemKey: K1, reviewPreview: { again: 1, hard: 1, good: 1, easy: 1 } }] });
  expect(Object.keys(due.items[0]).sort()).toEqual(["itemKey", "reviewPreview"]);
  const rated = await rate(a, { itemKey: K1, rating: "good" });
  expect([rated.status, await rated.json()]).toEqual([200, { itemKey: K1, reviewDueOn: "2026-03-11", reviewIntervalDays: 1 }]);
  expect(await row(a, K1)).toMatchObject({ due: "2026-03-11", i: 1, r: 1, l: 0 });
  expect((await queue(a)).items).toEqual([]);
  expect((await rate(a, { itemKey: K1, rating: "good" })).status).toBe(409); // double submit or stale tab
  at("2026-03-11T09:00:00Z");
  expect((await queue(a)).items).toHaveLength(1);
  const again = await rate(a, { itemKey: K1, rating: "again" });
  expect(await again.json()).toMatchObject({ reviewDueOn: "2026-03-12", reviewIntervalDays: 1 });
  expect(await row(a, K1)).toMatchObject({ r: 0, l: 1 });
});

it("treats a repeat miss by the schedule: already due keeps it, scheduled later restarts it", async () => {
  const a = await account();
  await miss(a, { itemKey: K1 });
  at("2026-03-10T10:00:00Z");
  expect((await miss(a, { itemKey: K1 })).status).toBe(200);
  expect(await row(a, K1)).toMatchObject({ due: "2026-03-10", l: 0 });
  expect((await row(a, K1)).m.toISOString()).toBe("2026-03-10T10:00:00.000Z");
  await rate(a, { itemKey: K1, rating: "easy" });
  expect(await row(a, K1)).toMatchObject({ due: "2026-03-11", r: 1 });
  expect(await (await miss(a, { itemKey: K1 })).json()).toEqual({ created: false, reviewDueOn: "2026-03-10" });
  expect(await row(a, K1)).toMatchObject({ due: "2026-03-10", i: 0, r: 0, l: 1 });
});

it("serves only due items, oldest due first, bounded, in the learner's own time zone", async () => {
  const a = await account(["USER"], { timezone: "Pacific/Auckland" }); // 2026-03-10T09:00Z is already 22:00 on the 10th there; 12:00Z is the 11th
  for (const key of [K1, K2, K3]) await miss(a, { itemKey: key });
  await pool.query("UPDATE missed_item_reviews SET review_due_on='2026-03-08' WHERE item_key=$1", [K2]);
  await pool.query("UPDATE missed_item_reviews SET review_due_on='2026-03-11' WHERE item_key=$1", [K3]);
  expect((await queue(a)).items.map((i: { itemKey: string }) => i.itemKey)).toEqual([K2, K1]);
  expect((await queue(a, "?size=1")).items).toHaveLength(1);
  expect((await queue(a, "?size=1")).dueToday).toBe(2);
  at("2026-03-10T12:00:00Z");
  expect((await queue(a)).today).toBe("2026-03-11");
  expect((await queue(a)).items).toHaveLength(3);
  for (const size of ["0", "51", "-1", "abc", "1.5"]) expect((await call(`/api/v1/me/missed-items/review?size=${size}`, a)).status, size).toBe(400);
});

it("keeps items owner-only: User B cannot read, rate or delete User A's item", async () => {
  const a = await account(), b = await account();
  await miss(a, { itemKey: K1 });
  expect((await queue(b)).items).toEqual([]);
  expect((await summary(b)).missed).toEqual({ dueToday: 0, total: 0 });
  expect((await rate(b, { itemKey: K1, rating: "good" })).status).toBe(404);
  expect((await call(`/api/v1/me/missed-items?itemKey=${K1}`, b, { method: "DELETE" })).status).toBe(204);
  expect(await count("SELECT count(*)::int n FROM missed_item_reviews WHERE user_id=$1", a.id)).toBe(1);
  expect(await row(a, K1)).toMatchObject({ i: 0, r: 0, v: null });
  await miss(b, { itemKey: K1 }); // the same key is a separate row per owner
  expect(await count("SELECT count(*)::int n FROM missed_item_reviews")).toBe(2);
});

it("rejects anonymous, CSRF-less and malformed rating requests", async () => {
  const a = await account();
  await miss(a, { itemKey: K1 });
  expect((await miss(null, { itemKey: K1 })).status).toBe(403); // CSRF is checked before the session, as for every owner route
  expect((await call("/api/v1/me/missed-items/review", null)).status).toBe(401);
  expect((await call("/api/v1/me/review/summary", null)).status).toBe(401);
  expect((await miss(a, { itemKey: K2 }, { csrf: false })).status).toBe(403);
  expect((await rate(a, { itemKey: K1, rating: "good" }, { csrf: false })).status).toBe(403);
  expect((await call(`/api/v1/me/missed-items?itemKey=${K1}`, a, { method: "DELETE", csrf: false })).status).toBe(403);
  for (const body of [{ itemKey: K1 }, { itemKey: K1, rating: "perfect" }, { itemKey: K1, rating: "good", extra: 1 }, { rating: "good" }, { itemKey: "bad key", rating: "good" }, { itemKey: K1, rating: 4 }])
    expect((await rate(a, body)).status, JSON.stringify(body)).toBe(400);
  expect(await count("SELECT count(*)::int n FROM missed_item_reviews")).toBe(1);
  expect(await row(a, K1)).toMatchObject({ r: 0, v: null });
});

it("removes an item idempotently and validates the delete request", async () => {
  const a = await account();
  await miss(a, { itemKey: K1 });
  expect((await call(`/api/v1/me/missed-items?itemKey=${K1}`, a, { method: "DELETE" })).status).toBe(204);
  expect((await call(`/api/v1/me/missed-items?itemKey=${K1}`, a, { method: "DELETE" })).status).toBe(204);
  expect(await count("SELECT count(*)::int n FROM missed_item_reviews")).toBe(0);
  for (const query of ["", "?itemKey=bad", `?itemKey=${K1}&x=1`, "?other=1"]) expect((await call(`/api/v1/me/missed-items${query}`, a, { method: "DELETE" })).status, query).toBe(400);
});

it("keeps a stored item removable and ratable after its question leaves the catalog", async () => {
  const a = await account(), b = await account();
  const orphan = "reading:removed-lesson:removed-question"; // well formed, not in the allowlist
  expect((await miss(a, { itemKey: orphan })).status).toBe(400); // a new miss still needs a known key
  await pool.query("INSERT INTO missed_item_reviews(user_id,item_key,review_due_on,last_missed_at) VALUES ($1,$2,'2026-03-10',now()),($3,$2,'2026-03-10',now())", [a.id, orphan, b.id]);
  expect((await queue(a)).items.map((i: { itemKey: string }) => i.itemKey)).toEqual([orphan]);
  expect((await rate(a, { itemKey: orphan, rating: "good" })).status).toBe(200);
  expect((await call(`/api/v1/me/missed-items?itemKey=${orphan}`, a, { method: "DELETE" })).status).toBe(204);
  expect(await count("SELECT count(*)::int n FROM missed_item_reviews WHERE user_id=$1", a.id)).toBe(0);
  expect(await count("SELECT count(*)::int n FROM missed_item_reviews WHERE user_id=$1", b.id)).toBe(1); // another owner's row is untouched
  expect((await call(`/api/v1/me/missed-items?itemKey=${orphan}&itemKey=${orphan}`, b, { method: "DELETE" })).status).toBe(400);
});

it("bounds one learner to 500 items and still accepts a repeat of a stored one", async () => {
  const a = await account();
  await miss(a, { itemKey: K1 });
  await pool.query("INSERT INTO missed_item_reviews(user_id,item_key,review_due_on,last_missed_at) SELECT $1, 'reading:filler-' || g || ':q', '2026-03-10', now() FROM generate_series(1,499) g", [a.id]);
  expect(await count("SELECT count(*)::int n FROM missed_item_reviews")).toBe(500);
  expect((await miss(a, { itemKey: K1 })).status).toBe(200);
  expect((await miss(a, { itemKey: K2 })).status).toBe(409);
  expect(await count("SELECT count(*)::int n FROM missed_item_reviews")).toBe(500);
});

it("reports words and missed questions together for the home badge", async () => {
  const a = await account();
  expect(await summary(a)).toEqual({ words: { dueToday: 0, total: 0 }, missed: { dueToday: 0, total: 0 }, dueToday: 0, today: "2026-03-10" });
  await pool.query("INSERT INTO word_notes(id,user_id,normalized_term,term,meaning_en,created_at,review_due_on) VALUES ($1,$2,'harbor','harbor','a port',now(),'2026-03-10')", [randomUUID(), a.id]);
  await miss(a, { itemKey: K1 });
  await miss(a, { itemKey: K2 });
  await pool.query("UPDATE missed_item_reviews SET review_due_on='2026-03-12' WHERE item_key=$1", [K2]);
  expect(await summary(a)).toEqual({ words: { dueToday: 1, total: 1 }, missed: { dueToday: 1, total: 2 }, dueToday: 2, today: "2026-03-10" });
  expect((await call("/api/v1/me/review/summary", a, { method: "POST" })).status).toBe(405);
});

it("lets only one of two concurrent ratings through", async () => {
  const a = await account();
  await miss(a, { itemKey: K1 });
  const results = await Promise.all([rate(a, { itemKey: K1, rating: "good" }), rate(a, { itemKey: K1, rating: "good" })]);
  expect(results.map(r => r.status).sort()).toEqual([200, 409]);
  expect(await row(a, K1)).toMatchObject({ r: 1, i: 1 });
});

it("removes the schedule with the account", async () => {
  const a = await account();
  await miss(a, { itemKey: K1 });
  await pool.query("DELETE FROM users WHERE id=$1", [a.id]);
  expect(await count("SELECT count(*)::int n FROM missed_item_reviews")).toBe(0);
});
