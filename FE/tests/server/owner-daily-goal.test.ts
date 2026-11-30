import { afterAll, beforeEach, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { account, at, call, exercise, lesson, pool, resetOwners, type Account } from "./owner-harness";

// PROGRESS-006 on the Next server, mirroring DailyGoalIntegrationTests.
afterAll(async () => pool.end());
const lessonKeys = ["reading:morning-at-the-cafe", "writing:my-day", "reading:library-bag", "speaking:daily-routine"];
async function insertPublishedLesson(key: string) {
  const id = randomUUID(), section = key.slice(0, key.indexOf(":")), lessonId = key.slice(key.indexOf(":") + 1);
  await pool.query(`INSERT INTO lessons (id,content_key,version,status,resume_schema,published_at,section,cefr,format,body_schema_version,body,body_sha256,published_key)
    VALUES ($1,$2,1,'PUBLISHED','{"schemaVersion":1,"stepKeys":["practice"]}',now(),$3,'A1','story',1,$4::jsonb,$5,$2)`,
  [id, key, section, JSON.stringify({ lesson: { id: lessonId } }), "a".repeat(64)]);
}
beforeEach(async () => {
  await resetOwners();
  await pool.query("DELETE FROM lessons WHERE content_key = ANY($1::varchar[])", [lessonKeys]);
  for (const key of lessonKeys) await insertPublishedLesson(key);
});

const get = async (who: Account | null) => call("/api/v1/me/daily-goal", who);
const put = (who: Account | null, body: unknown, init: Record<string, unknown> = {}) => call("/api/v1/me/daily-goal", who, { method: "PUT", body, ...init });
const credit = (who: Account, lessonKey: string) => call("/api/v1/me/lesson-activities", who, { method: "POST", body: { lessonKey } });
const attempt = (who: Account, exerciseId: string) => call("/api/v1/me/exercise-attempts", who, { method: "POST", headers: { "idempotency-key": randomUUID() },
  body: { exerciseId, answer: { schemaVersion: 1, type: "CHOICE", choiceId: "a" } } });

it("sets, reads and clears the goal; today's count is lesson credits plus accepted attempts", async () => {
  at("2026-03-10T09:00:00Z");
  const a = await account(["USER"], { timezone: "Asia/Ho_Chi_Minh" });
  const empty = await get(a);
  expect(empty.headers.get("cache-control")).toBe("no-store");
  expect(await empty.json()).toEqual({ goal: null, completedToday: 0, learningDate: "2026-03-10" });
  expect(await (await put(a, { goal: 2 })).json()).toEqual({ goal: 2, completedToday: 0, learningDate: "2026-03-10" });
  expect((await credit(a, "reading:morning-at-the-cafe")).status).toBe(201);
  expect((await credit(a, "reading:morning-at-the-cafe")).status).toBe(200);
  expect((await credit(a, "writing:my-day")).status).toBe(201);
  const exerciseId = await exercise(await lesson("goal"), "goal.choice", "CHOICE", ["a"]);
  expect((await attempt(a, exerciseId)).status).toBe(200); // the attempts API answers 200 for an accepted attempt
  expect(await (await get(a)).json()).toMatchObject({ goal: 2, completedToday: 3 });
  expect(await (await put(a, { goal: null })).json()).toMatchObject({ goal: null, completedToday: 3 });
});

it("counts only the learner's local day", async () => {
  const a = await account(["USER"], { timezone: "Asia/Ho_Chi_Minh" });
  at("2026-03-10T16:30:00Z"); // 23:30 in Ho Chi Minh City
  await credit(a, "reading:library-bag");
  expect(await (await get(a)).json()).toMatchObject({ completedToday: 1, learningDate: "2026-03-10" });
  at("2026-03-10T17:30:00Z"); // 00:30 the next local day
  expect(await (await get(a)).json()).toMatchObject({ completedToday: 0, learningDate: "2026-03-11" });
  const utc = await account();
  expect(await (await get(utc)).json()).toMatchObject({ learningDate: "2026-03-10" });
});

it("rejects invalid values, extra fields and forged owners", async () => {
  const a = await account(), b = await account();
  for (const body of [{}, null, [], "x", { goal: 0 }, { goal: 4 }, { goal: -1 }, { goal: 1.5 }, { goal: "2" }, { goal: true }, { goal: 2, extra: 1 }, { goal: 2, userId: b.id }]) {
    const response = await put(a, body);
    expect(response.status, JSON.stringify(body)).toBe(400);
    expect(await response.json()).toMatchObject({ status: 400, detail: "Invalid daily goal request." });
  }
  expect((await pool.query("SELECT daily_goal FROM users WHERE id=$1", [a.id])).rows[0].daily_goal).toBeNull();
  await expect(pool.query("UPDATE users SET daily_goal=4 WHERE id=$1", [a.id])).rejects.toThrow();
});

it("requires a session and CSRF", async () => {
  const a = await account();
  expect((await get(null)).status).toBe(401);
  expect((await put(null, { goal: 1 })).status).toBe(403);
  expect((await put(a, { goal: 1 }, { csrf: false })).status).toBe(403);
  expect((await put(a, { goal: 1 }, { headers: { origin: "https://evil.example" } })).status).toBe(403);
  expect((await call("/api/v1/me/daily-goal", a, { method: "POST", body: { goal: 1 } })).status).toBe(405);
});

it("keeps goals and counts per owner", async () => {
  const a = await account(["USER"], { timezone: "Asia/Ho_Chi_Minh" }), b = await account(["USER"], { timezone: "Asia/Ho_Chi_Minh" });
  await put(a, { goal: 3 });
  await credit(a, "speaking:daily-routine");
  expect(await (await get(b)).json()).toMatchObject({ goal: null, completedToday: 0 });
  await put(b, { goal: 1 });
  expect(await (await get(a)).json()).toMatchObject({ goal: 3, completedToday: 1 });
});
