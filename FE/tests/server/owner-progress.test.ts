import { afterAll, beforeEach, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { reconcile } from "@/server/progress/streak";
import { account, at, call, exercise, lesson, pool, rawDb, resetOwners, type Account } from "./owner-harness";

afterAll(async () => pool.end());
beforeEach(resetOwners);

const RESUME = { schemaVersion: 1, stepKey: "practice.sound-1", itemIndex: 1 };
const save = (who: Account | null, lessonId: string, expectedVersion: number, percentage: number, resumePosition: unknown, extra: object = {}) =>
  call(`/api/v1/me/progress/${lessonId}`, who, { method: "PUT", body: { expectedVersion, percentage, resumePosition, ...extra } });
const attempt = (who: Account | null, exerciseId: string, answer: unknown, key: string = randomUUID(), extra: object = {}) =>
  call("/api/v1/me/exercise-attempts", who, { method: "POST", headers: { "idempotency-key": key }, body: { exerciseId, answer, ...extra } });
const choice = (choiceId: string) => ({ schemaVersion: 1, type: "CHOICE", choiceId });
const text = (value: string) => ({ schemaVersion: 1, type: "SHORT_TEXT", text: value });
const count = async (sql: string, ...values: unknown[]) => (await pool.query(sql, values)).rows[0].n as number;
const streak = async (who: Account) => (await call("/api/v1/me/streak", who)).json();

// --- Learning progress ----------------------------------------------------------------------------------------------
it("keeps progress private, rejects owner fields and wrong methods, and returns no-store everywhere", async () => {
  const a = await account(), b = await account();
  const lessonB = await lesson("progress.b");
  const anonymous = await call("/api/v1/me/progress", null);
  expect([anonymous.status, anonymous.headers.get("cache-control")]).toEqual([401, "no-store"]);
  const empty = await call("/api/v1/me/progress", a);
  expect(await empty.json()).toEqual({ items: [], page: 0, size: 50, hasMore: false });
  expect((await save(b, lessonB, 0, 20, RESUME)).status).toBe(200);
  const foreign = await call(`/api/v1/me/progress/${lessonB}`, a);
  expect([foreign.status, foreign.headers.get("cache-control")]).toEqual([404, "no-store"]);
  expect((await save(a, lessonB, 0, 25, RESUME, { userId: b.id })).status).toBe(400);
  expect((await call(`/api/v1/me/progress/${lessonB}`, a, { method: "DELETE" })).status).toBe(405);
  expect((await (await call(`/api/v1/me/progress/${lessonB}`, b)).json()).percentage).toBe(20);
  expect((await (await call("/api/v1/me/progress", a)).json()).items).toEqual([]);
  const item = (await (await call("/api/v1/me/progress", b)).json()).items[0];
  expect(Object.keys(item).sort()).toEqual(["completedAt", "contentKey", "id", "lastAccessedAt", "lessonId", "percentage", "resumePosition", "status", "title", "version"]);
});

it("makes duplicate updates idempotent, requires a refetch after stale writes, and locks completed progress", async () => {
  const a = await account(), lessonA = await lesson("progress.a");
  const first = await (await save(a, lessonA, 0, 40, RESUME)).json();
  expect(first).toMatchObject({ version: 1, status: "in_progress", percentage: 40, resumePosition: RESUME, completedAt: null, title: "English title" });
  expect((await (await save(a, lessonA, 0, 40, RESUME)).json()).version).toBe(1);
  const stale = await save(a, lessonA, 0, 60, RESUME);
  expect(stale.status).toBe(409);
  expect(stale.headers.get("cache-control")).toBe("no-store");
  expect(await stale.json()).toMatchObject({ status: 409, title: "Learning progress conflict", currentVersion: 1, detail: "Progress changed. Fetch the latest version before retrying." });
  const second = { ...RESUME, itemIndex: 2 };
  expect(await (await save(a, lessonA, 1, 70, second)).json()).toMatchObject({ version: 2, percentage: 70, resumePosition: second });
  expect((await (await save(a, lessonA, 1, 70, second)).json()).version).toBe(2); // retry of the accepted write
  expect((await save(a, lessonA, 1, 80, second)).status).toBe(409);
  const done = await (await save(a, lessonA, 2, 100, null)).json();
  expect(done).toMatchObject({ version: 3, status: "completed", percentage: 100, resumePosition: null });
  expect(done.completedAt).toMatch(/^2026-03-10T09:00:00Z$/);
  expect((await save(a, lessonA, 3, 50, RESUME)).status).toBe(409);
  expect((await save(a, await lesson("progress.new"), 5, 10, RESUME)).status).toBe(409); // first write must expect version 0
});

it("rejects invalid lesson ids, locales, resume positions, fields and missing CSRF; hides unpublished lessons", async () => {
  const a = await account(), published = await lesson("progress.valid"), draft = await lesson("progress.draft", "DRAFT");
  expect((await call("/api/v1/me/progress/not-a-uuid", a)).status).toBe(400);
  expect((await call(`/api/v1/me/progress/${published}?locale=fr`, a)).status).toBe(400);
  expect((await call(`/api/v1/me/progress?locale=fr`, a)).status).toBe(400);
  expect((await save(a, published, 0, 25, RESUME, { csrf: true })).status).toBe(400); // unknown field
  expect((await call(`/api/v1/me/progress/${published}`, a, { method: "PUT", body: { expectedVersion: 0, percentage: 25, resumePosition: RESUME }, csrf: false })).status).toBe(403);
  const bad: Array<[number, unknown, unknown]> = [
    [0, 101, RESUME], [0, -1, RESUME], [0, 1.5, RESUME], [-1, 10, RESUME], [0, 50, null], [0, 100, RESUME], [0, "50", RESUME],
    [0, 50, { ...RESUME, schemaVersion: 2 }], [0, 50, { ...RESUME, stepKey: "unknown.step" }], [0, 50, { ...RESUME, itemIndex: 3 }], [0, 50, { ...RESUME, itemIndex: null }],
    [0, 50, { ...RESUME, itemIndex: -1 }], [0, 50, { ...RESUME, stepKey: "bad key!" }], [0, 50, { ...RESUME, extra: 1 }], [0, 50, "step"], [0, 50, [RESUME]],
  ];
  for (const [version, percentage, resume] of bad) expect((await save(a, published, version, percentage as number, resume)).status, JSON.stringify([version, percentage, resume])).toBe(400);
  for (const raw of ["", "{", "[]", "5", "null"]) expect((await call(`/api/v1/me/progress/${published}`, a, { method: "PUT", raw, headers: { "content-type": "application/json" } })).status, raw).toBe(400);
  const malformed = await call(`/api/v1/me/progress/${published}`, a, { method: "PUT", raw: "{", headers: { "content-type": "application/json" } });
  expect(await malformed.json()).toMatchObject({ title: "Invalid progress request", detail: "The progress request is malformed." });
  expect((await save(a, draft, 0, 20, RESUME)).status).toBe(404);
  expect((await save(a, randomUUID(), 0, 20, RESUME)).status).toBe(404);
  expect(await count("SELECT count(*)::int n FROM learning_progress")).toBe(0);
  const badResume = await lesson("progress.badschema", "PUBLISHED", "{not json");
  expect((await save(a, badResume, 0, 20, RESUME)).status).toBe(400);
});

it("supports bounded pagination, newest-first ordering, locale fallback and archived lessons", async () => {
  const a = await account();
  const ids = [await lesson("p.1", "PUBLISHED", RESUME_SCHEMA_ANY, { en: "One", vi: "Mot" }), await lesson("p.2", "ARCHIVED", RESUME_SCHEMA_ANY, { en: "Two" }), await lesson("p.3", "PUBLISHED", RESUME_SCHEMA_ANY, {})];
  for (const [index, id] of ids.entries()) { at(`2026-03-10T09:0${index}:00Z`); expect((await save(a, id, 0, 10 + index, RESUME)).status).toBe(200); }
  const page0 = await (await call("/api/v1/me/progress?size=2&locale=vi", a)).json();
  expect(page0).toMatchObject({ page: 0, size: 2, hasMore: true });
  expect(page0.items.map((i: { percentage: number }) => i.percentage)).toEqual([12, 11]);
  expect(page0.items.map((i: { title: string }) => i.title)).toEqual(["test.p.3", "Two"]); // no translation -> content key; missing vi -> en
  const page1 = await (await call("/api/v1/me/progress?size=2&page=1&locale=vi", a)).json();
  expect(page1).toMatchObject({ page: 1, hasMore: false });
  expect(page1.items.map((i: { title: string }) => i.title)).toEqual(["Mot"]);
  for (const query of ["size=0", "size=101", "page=-1", "page=100001"]) expect((await call(`/api/v1/me/progress?${query}`, a)).status, query).toBe(400);
  for (const query of ["size=abc", "page=1.5", "size=99999999999"]) {
    const response = await call(`/api/v1/me/progress?${query}`, a);
    expect([response.status, (await response.json()).detail], query).toEqual([400, "The progress request is malformed."]);
  }
});
const RESUME_SCHEMA_ANY = JSON.stringify({ schemaVersion: 1, stepKeys: ["practice.sound-1"] });

it("concurrent initial writes cannot lose an update: one creates version 1, identical retries agree, others conflict", async () => {
  const a = await account(), lessonA = await lesson("progress.race");
  const same = await Promise.all(Array.from({ length: 8 }, () => save(a, lessonA, 0, 30, RESUME)));
  expect(same.map(r => r.status)).toEqual(Array(8).fill(200));
  expect(await count("SELECT count(*)::int n FROM learning_progress")).toBe(1);
  expect((await pool.query("SELECT version FROM learning_progress")).rows[0].version).toBe("1");
  const other = await lesson("progress.race2");
  const mixed = await Promise.all([10, 20, 30, 40, 50, 60].map(pct => save(a, other, 0, pct, RESUME)));
  const statuses = mixed.map(r => r.status).sort();
  expect(statuses.filter(s => s === 200)).toHaveLength(1);
  expect(statuses.filter(s => s === 409)).toHaveLength(5);
  expect(await count("SELECT count(*)::int n FROM learning_progress WHERE lesson_id=$1", other)).toBe(1);
});

// --- Exercise attempts ----------------------------------------------------------------------------------------------
it("grades server-side, retries safely, and updates progress atomically", async () => {
  const a = await account(), lessonId = await lesson("attempt.lesson");
  const exerciseId = await exercise(lessonId, "attempt.choice", "CHOICE", ["b"]);
  const key = "retry-key-1";
  const wrong = await attempt(a, exerciseId, choice("a"), key);
  expect(wrong.status).toBe(200);
  expect(wrong.headers.get("cache-control")).toBe("no-store");
  const first = await wrong.json();
  expect(first).toMatchObject({ exerciseId, contentKey: "test.attempt.choice", exerciseVersion: 1, prompt: "Prompt", score: 0, gradingStatus: "GRADED", answerVersion: 1, gradingVersion: 1,
    answer: { schemaVersion: 1, type: "CHOICE", choiceId: "a", text: null }, submittedAt: "2026-03-10T09:00:00Z" });
  expect(Object.keys(first).sort()).toEqual(["answer", "answerVersion", "contentKey", "exerciseId", "exerciseVersion", "gradingStatus", "gradingVersion", "id", "prompt", "score", "submittedAt"]);
  expect(await (await attempt(a, exerciseId, choice("a"), key)).json()).toEqual(first);
  expect(await count("SELECT count(*)::int n FROM exercise_attempts")).toBe(1);
  const reused = await attempt(a, exerciseId, choice("b"), key);
  expect(await reused.json()).toMatchObject({ status: 409, title: "Idempotency conflict" });
  expect((await (await attempt(a, exerciseId, choice("b"))).json()).score).toBe(100);
  expect(await count("SELECT count(*)::int n FROM exercise_attempts")).toBe(2);
  const progress = (await pool.query("SELECT status,percentage,version FROM learning_progress")).rows;
  expect(progress).toEqual([{ status: "in_progress", percentage: 1, version: "2" }]);
  await pool.query("UPDATE learning_progress SET status='completed',percentage=100,completed_at=now()");
  await attempt(a, exerciseId, choice("a"));
  expect((await pool.query("SELECT version FROM learning_progress")).rows[0].version).toBe("2"); // completed progress is not touched
});

it("normalizes short text, keeps history private and stable, and hides other users' attempts", async () => {
  const a = await account(), b = await account(), lessonId = await lesson("attempt.text");
  const exerciseId = await exercise(lessonId, "attempt.text", "SHORT_TEXT", ["Hello  World", "ＨＥＬＬＯ"], "PUBLISHED", { en: "Say hello", vi: "Noi xin chao" });
  for (const [value, score] of [["hello world", 100], ["  HELLO\t world ", 100], ["hello", 100], ["goodbye", 0]] as const) {
    expect((await (await attempt(a, exerciseId, text(value))).json()).score, value).toBe(score);
  }
  const submitted = await (await attempt(b, exerciseId, text("hello"))).json();
  const history = await (await call("/api/v1/me/exercise-attempts?size=3&locale=vi", a)).json();
  expect(history).toMatchObject({ page: 0, size: 3, hasMore: true });
  expect(history.items.every((i: { prompt: string }) => i.prompt === "Noi xin chao")).toBe(true);
  expect(new Set(history.items.map((i: { id: string }) => i.id)).size).toBe(3);
  expect((await (await call("/api/v1/me/exercise-attempts?size=3&page=1", a)).json()).items).toHaveLength(1);
  expect((await call(`/api/v1/me/exercise-attempts/${submitted.id}`, a)).status).toBe(404);
  expect((await call(`/api/v1/me/exercise-attempts/${submitted.id}`, b)).status).toBe(200);
  expect((await call(`/api/v1/me/exercise-attempts/${submitted.id}`, b, { method: "DELETE" })).status).toBe(405);
  expect((await call(`/api/v1/me/exercise-attempts/${submitted.id}`, b, { method: "PUT", body: {} })).status).toBe(405);
  expect((await call("/api/v1/me/exercise-attempts/not-a-uuid", a)).status).toBe(400);
  expect((await call(`/api/v1/me/exercise-attempts/${submitted.id}?locale=fr`, b)).status).toBe(400);
  expect(await count("SELECT count(*)::int n FROM exercise_attempts WHERE user_id=$1", b.id)).toBe(1);
});

it("rejects missing authentication, CSRF, key problems, injection and invalid answers", async () => {
  const a = await account(), lessonId = await lesson("attempt.invalid");
  const choiceId = await exercise(lessonId, "attempt.invalid.choice", "CHOICE", ["a"]);
  const draft = await exercise(lessonId, "attempt.invalid.draft", "CHOICE", ["a"], "DRAFT");
  expect((await attempt(null, choiceId, choice("a"))).status).toBe(403);
  expect((await call("/api/v1/me/exercise-attempts", a, { method: "POST", body: { exerciseId: choiceId, answer: choice("a") }, headers: { "idempotency-key": "k" }, csrf: false })).status).toBe(403);
  expect((await call("/api/v1/me/exercise-attempts", a, { method: "POST", body: { exerciseId: choiceId, answer: choice("a") } })).status).toBe(400); // missing key
  for (const key of ["", "   ", "k".repeat(121)]) expect((await attempt(a, choiceId, choice("a"), key)).status, key.length.toString()).toBe(400);
  expect((await attempt(a, choiceId, choice("a"), "k".repeat(120))).status).toBe(200);
  const invalidCases: Array<[string, unknown, object]> = [
    ["unknown field", choice("a"), { userId: a.id }], ["owner field", choice("a"), { owner: a.id }],
    ["not object", "a", {}], ["bad version", { ...choice("a"), schemaVersion: 2 }, {}], ["bad type", { ...choice("a"), type: "ESSAY" }, {}],
    ["choice with text", { ...choice("a"), text: "x" }, {}], ["blank choice", choice("  "), {}], ["long choice", choice("x".repeat(101)), {}],
    ["text type on choice exercise", text("a"), {}], ["numeric choice", { ...choice("a"), choiceId: 7 }, {}],
  ];
  for (const [label, answer, extra] of invalidCases) expect((await attempt(a, choiceId, answer, randomUUID(), extra)).status, label).toBe(400);
  expect((await attempt(a, "not-a-uuid", choice("a"))).status).toBe(400);
  expect((await attempt(a, "1' OR '1'='1", choice("a"))).status).toBe(400);
  expect((await attempt(a, draft, choice("a"))).status).toBe(404);
  expect((await attempt(a, randomUUID(), choice("a"))).status).toBe(404);
  for (const raw of ["", "{", "[]"]) expect((await call("/api/v1/me/exercise-attempts", a, { method: "POST", raw, headers: { "content-type": "application/json", "idempotency-key": "k2" } })).status, raw).toBe(400);
  expect(await count("SELECT count(*)::int n FROM exercise_attempts")).toBe(1);
});

it("concurrent identical retries create one attempt and one progress row, and failures roll everything back", async () => {
  const a = await account(), lessonId = await lesson("attempt.race");
  const exerciseId = await exercise(lessonId, "attempt.race", "CHOICE", ["a"]);
  const burst = await Promise.all(Array.from({ length: 10 }, () => attempt(a, exerciseId, choice("a"), "same-key")));
  expect(burst.map(r => r.status)).toEqual(Array(10).fill(200));
  expect(new Set(await Promise.all(burst.map(async r => (await r.json()).id))).size).toBe(1);
  expect(await count("SELECT count(*)::int n FROM exercise_attempts")).toBe(1);
  expect(await count("SELECT count(*)::int n FROM learning_progress")).toBe(1);
  const broken = await account(["USER"], { timezone: "Not/AZone" });
  await expect(attempt(broken, exerciseId, choice("a"), "boom")).rejects.toThrow(); // streak step fails after the insert
  expect(await count("SELECT count(*)::int n FROM exercise_attempts WHERE user_id=$1", broken.id)).toBe(0);
  expect(await count("SELECT count(*)::int n FROM learning_progress WHERE user_id=$1", broken.id)).toBe(0);
});

// --- Learning streak ------------------------------------------------------------------------------------------------
async function submitAt(who: Account, exerciseId: string, iso: string, answer = choice("wrong")) {
  at(iso);
  const response = await attempt(who, exerciseId, answer);
  expect(response.status, iso).toBe(200);
}
async function streakFixture(timezone: string | null, iso = "2026-03-10T09:00:00Z") {
  at(iso);
  const who = await account(["USER"], { timezone });
  return { who, exerciseId: await exercise(await lesson(`streak.${randomUUID().slice(0, 8)}`), `streak.${randomUUID().slice(0, 8)}`, "CHOICE", ["right"]) };
}

it("credits one private day for an accepted wrong answer and ignores client-owned fields", async () => {
  const { who, exerciseId } = await streakFixture("Asia/Ho_Chi_Minh");
  const other = await account(["USER"], { timezone: "UTC" });
  expect(await streak(who)).toEqual({ currentStreak: 0, longestStreak: 0, lastLearningDate: null, timezone: "Asia/Ho_Chi_Minh", timezoneSelected: true });
  await attempt(who, exerciseId, choice("wrong"));
  await attempt(who, exerciseId, choice("wrong"));
  const response = await call("/api/v1/me/streak?userId=" + other.id, who, { headers: { "x-user-id": other.id } });
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual({ currentStreak: 1, longestStreak: 1, lastLearningDate: "2026-03-10", timezone: "Asia/Ho_Chi_Minh", timezoneSelected: true });
  expect(await streak(other)).toEqual({ currentStreak: 0, longestStreak: 0, lastLearningDate: null, timezone: "UTC", timezoneSelected: true });
  expect((await call("/api/v1/me/streak", who, { method: "POST", body: {} })).status).toBe(405);
  expect((await call("/api/v1/me/streak", null)).status).toBe(401);
});

it("qualifies a newly validated lesson completion exactly once", async () => {
  const { who } = await streakFixture("UTC");
  const lessonId = await lesson("streak.complete");
  expect((await save(who, lessonId, 0, 100, null)).status).toBe(200);
  expect(await count("SELECT count(*)::int n FROM learning_activity_days")).toBe(1);
  expect((await save(who, lessonId, 0, 100, null)).status).toBe(200); // idempotent retry
  expect((await save(who, lessonId, 1, 100, null)).status).toBe(200);
  expect(await count("SELECT count(*)::int n FROM learning_activity_days")).toBe(1);
  expect((await streak(who)).currentStreak).toBe(1);
});

it("uses calendar days in the stored zone across DST, leap days and missed days", async () => {
  const { who, exerciseId } = await streakFixture("America/New_York", "2026-03-08T04:30:00Z");
  for (const iso of ["2026-03-08T04:30:00Z", "2026-03-08T12:00:00Z", "2026-03-09T03:59:00Z", "2026-03-09T04:00:00Z"]) await submitAt(who, exerciseId, iso);
  expect(await count("SELECT count(*)::int n FROM learning_activity_days")).toBe(3); // 03-07, 03-08 (EDT), 03-09
  at("2026-03-09T12:00:00Z");
  expect(await streak(who)).toMatchObject({ currentStreak: 3, longestStreak: 3, lastLearningDate: "2026-03-09", timezone: "America/New_York" });
  at("2026-03-10T12:00:00Z");
  expect((await streak(who)).currentStreak).toBe(3); // yesterday still counts
  at("2026-03-11T12:00:00Z");
  expect(await streak(who)).toMatchObject({ currentStreak: 0, longestStreak: 3, lastLearningDate: "2026-03-09" });

  const leap = await streakFixture("UTC", "2028-02-28T10:00:00Z");
  for (const iso of ["2028-02-28T10:00:00Z", "2028-02-29T10:00:00Z", "2028-03-01T10:00:00Z"]) await submitAt(leap.who, leap.exerciseId, iso);
  expect(await streak(leap.who)).toMatchObject({ currentStreak: 3, longestStreak: 3, lastLearningDate: "2028-03-01" });
  await submitAt(leap.who, leap.exerciseId, "2028-03-03T10:00:00Z");
  expect(await streak(leap.who)).toMatchObject({ currentStreak: 1, longestStreak: 3, lastLearningDate: "2028-03-03" });
});

it("credits a repeated fall-back hour once", async () => {
  const { who, exerciseId } = await streakFixture("America/New_York", "2026-10-31T16:00:00Z");
  for (const iso of ["2026-10-31T16:00:00Z", "2026-11-01T05:30:00Z", "2026-11-01T06:30:00Z"]) await submitAt(who, exerciseId, iso);
  const days = (await pool.query("SELECT learning_date::text d FROM learning_activity_days ORDER BY learning_date")).rows.map(r => r.d);
  expect(days).toEqual(["2026-10-31", "2026-11-01"]);
  expect(await streak(who)).toMatchObject({ currentStreak: 2, lastLearningDate: "2026-11-01" });
});

it("changes timezone only after expiry, never joins periods across a gap, and cannot duplicate a credited date", async () => {
  const { who, exerciseId } = await streakFixture("America/New_York", "2026-03-10T03:30:00Z");
  await submitAt(who, exerciseId, "2026-03-10T03:30:00Z"); // NY 03-09 23:30
  await pool.query("UPDATE users SET timezone='Asia/Tokyo' WHERE id=$1", [who.id]);
  await submitAt(who, exerciseId, "2026-03-10T03:45:00Z"); // still NY 03-09: no second credit
  expect(await count("SELECT count(*)::int n FROM learning_activity_days")).toBe(1);
  await submitAt(who, exerciseId, "2026-03-10T12:00:00Z"); // NY 03-10, run still active in NY
  expect((await pool.query("SELECT DISTINCT effective_timezone z FROM learning_activity_days")).rows).toEqual([{ z: "America/New_York" }]);
  await submitAt(who, exerciseId, "2026-03-14T12:00:00Z"); // gap: new period in the new zone
  expect((await pool.query("SELECT effective_timezone z, count(*)::int n FROM learning_activity_days GROUP BY 1 ORDER BY 1")).rows).toEqual([{ z: "America/New_York", n: 2 }, { z: "Asia/Tokyo", n: 1 }]);
  expect(await streak(who)).toMatchObject({ currentStreak: 1, longestStreak: 2, lastLearningDate: "2026-03-14", timezone: "Asia/Tokyo" });
  at("2026-03-20T12:00:00Z");
  expect(await streak(who)).toMatchObject({ currentStreak: 0, longestStreak: 2, timezone: "Asia/Tokyo" });
});

it("does not infer a timezone, grants no activity without one, and reconciliation repairs the cache", async () => {
  const { who, exerciseId } = await streakFixture(null);
  await attempt(who, exerciseId, choice("wrong"));
  expect(await count("SELECT count(*)::int n FROM learning_activity_days")).toBe(0);
  expect(await streak(who)).toEqual({ currentStreak: 0, longestStreak: 0, lastLearningDate: null, timezone: null, timezoneSelected: false });
  const period = randomUUID();
  for (const date of ["2026-03-07", "2026-03-08", "2026-03-10", "2026-03-11"]) {
    await pool.query("INSERT INTO learning_activity_days(user_id,learning_date,streak_period_id,effective_timezone,first_qualified_at) VALUES ($1,$2::date,$3,'UTC',$4)", [who.id, date, period, `${date}T12:00:00Z`]);
  }
  await rawDb.transaction(tx => reconcile(tx, who.id));
  expect((await pool.query("SELECT current_streak c, longest_streak l, last_learning_date::text d FROM learning_streaks")).rows).toEqual([{ c: 2, l: 2, d: "2026-03-11" }]);
  await pool.query("UPDATE learning_streaks SET current_streak=9, longest_streak=9");
  await rawDb.transaction(tx => reconcile(tx, who.id));
  expect((await pool.query("SELECT current_streak c, longest_streak l FROM learning_streaks")).rows).toEqual([{ c: 2, l: 2 }]);
});

it("serializes concurrent same-day events and consecutive days into single credits", async () => {
  const { who, exerciseId } = await streakFixture("UTC", "2026-03-10T09:00:00Z");
  const burst = await Promise.all(Array.from({ length: 12 }, () => attempt(who, exerciseId, choice("wrong"))));
  expect(burst.every(r => r.status === 200)).toBe(true);
  expect(await count("SELECT count(*)::int n FROM learning_activity_days")).toBe(1);
  await submitAt(who, exerciseId, "2026-03-11T09:00:00Z");
  const days = await Promise.all(Array.from({ length: 6 }, () => attempt(who, exerciseId, choice("wrong"))));
  expect(days.every(r => r.status === 200)).toBe(true);
  expect(await count("SELECT count(*)::int n FROM learning_activity_days")).toBe(2);
  expect(await streak(who)).toMatchObject({ currentStreak: 2, longestStreak: 2 });
});

it("answers 401 for accounts that are no longer active, on every progress surface", async () => {
  const { who, exerciseId } = await streakFixture("UTC");
  await attempt(who, exerciseId, choice("wrong"));
  await pool.query("UPDATE users SET status='deleting' WHERE id=$1", [who.id]);
  for (const path of ["/api/v1/me/progress", "/api/v1/me/exercise-attempts", "/api/v1/me/streak"]) expect((await call(path, who)).status, path).toBe(401);
  expect((await attempt(who, exerciseId, choice("wrong"))).status).toBe(401);
});
