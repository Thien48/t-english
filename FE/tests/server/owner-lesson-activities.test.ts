import { afterAll, beforeEach, expect, it } from "vitest";
import { account, call, pool, resetOwners } from "./owner-harness";

// PROGRESS-005 on the Next server, mirroring LessonActivityIntegrationTests.
afterAll(async () => pool.end());
beforeEach(resetOwners);

const KEY = "reading:morning-at-the-cafe";
const post = (who: Parameters<typeof call>[1], body: unknown, init: Record<string, unknown> = {}) =>
  call("/api/v1/me/lesson-activities", who, { method: "POST", body, ...init });
const count = async (sql: string, args: unknown[]) => Number((await pool.query<{ n: string }>(`SELECT COUNT(*) AS n FROM ${sql}`, args)).rows[0].n);

it("the first finish credits the day and qualifies the streak; replays add nothing", async () => {
  const a = await account(["USER"], { timezone: "Asia/Ho_Chi_Minh" });
  const first = await post(a, { lessonKey: KEY });
  expect(first.status).toBe(201);
  expect(first.headers.get("cache-control")).toBe("no-store");
  const body = await first.json();
  expect(body).toMatchObject({ lessonKey: KEY, alreadyRecorded: false });
  expect(body.learningDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  for (let i = 0; i < 3; i++) expect(await (await post(a, { lessonKey: KEY })).json()).toMatchObject({ alreadyRecorded: true });
  expect((await post(a, { lessonKey: "writing:my-day" })).status).toBe(201);
  expect(await count("lesson_activity_credits WHERE user_id=$1", [a.id])).toBe(2);
  expect(await count("learning_activity_days WHERE user_id=$1", [a.id])).toBe(1);
  expect(await (await call("/api/v1/me/streak", a)).json()).toMatchObject({ currentStreak: 1, lastLearningDate: body.learningDate });
});

it("rejects forged, malformed and scored bodies without writing", async () => {
  const a = await account(["USER"], { timezone: "Asia/Ho_Chi_Minh" }), b = await account();
  const invalid = [{}, null, [], "x", { lessonKey: null }, { lessonKey: 1 }, { lessonKey: "reading:not-a-lesson" }, { lessonKey: "ipa:i-long" },
    { lessonKey: "READING:morning-at-the-cafe" }, { lessonKey: KEY, score: 100 }, { lessonKey: KEY, userId: b.id }];
  for (const body of invalid) {
    const response = await post(a, body);
    expect(response.status, JSON.stringify(body)).toBe(400);
    expect(await response.json()).toMatchObject({ status: 400, detail: "Invalid lesson activity request." });
  }
  expect(await count("lesson_activity_credits WHERE user_id IN ($1,$2)", [a.id, b.id])).toBe(0);
  expect(await count("learning_activity_days WHERE user_id IN ($1,$2)", [a.id, b.id])).toBe(0);
  await expect(pool.query("INSERT INTO lesson_activity_credits(user_id,lesson_key,learning_date,completed_at) VALUES ($1,'ipa:e',CURRENT_DATE,now())", [a.id])).rejects.toThrow();
});

it("requires a session, CSRF and POST", async () => {
  const a = await account();
  expect((await post(null, { lessonKey: KEY })).status).toBe(403);
  expect((await post(a, { lessonKey: KEY }, { csrf: false })).status).toBe(403);
  expect((await post(a, { lessonKey: KEY }, { headers: { origin: "https://evil.example" } })).status).toBe(403);
  expect((await call("/api/v1/me/lesson-activities", null)).status).toBe(401);
  expect((await call("/api/v1/me/lesson-activities", a)).status).toBe(405);
  expect(await count("lesson_activity_credits WHERE user_id=$1", [a.id])).toBe(0);
});

it("keeps credits and streaks per owner and cascades with the account", async () => {
  const a = await account(["USER"], { timezone: "Asia/Ho_Chi_Minh" }), b = await account(["USER"], { timezone: "Asia/Ho_Chi_Minh" });
  expect((await post(a, { lessonKey: KEY })).status).toBe(201);
  expect((await post(b, { lessonKey: KEY })).status).toBe(201);
  await pool.query("DELETE FROM users WHERE id=$1", [a.id]);
  expect(await count("lesson_activity_credits WHERE user_id=$1", [a.id])).toBe(0);
  expect(await count("lesson_activity_credits WHERE user_id=$1", [b.id])).toBe(1);
});

it("concurrent duplicate submits create one credit and one streak day", async () => {
  const a = await account(["USER"], { timezone: "Asia/Ho_Chi_Minh" });
  const responses = await Promise.all(Array.from({ length: 12 }, () => post(a, { lessonKey: KEY })));
  expect(responses.filter(response => response.status === 201)).toHaveLength(1);
  expect(responses.every(response => response.status === 201 || response.status === 200)).toBe(true);
  expect(await count("lesson_activity_credits WHERE user_id=$1", [a.id])).toBe(1);
  expect(await count("learning_activity_days WHERE user_id=$1", [a.id])).toBe(1);
});

it("without a profile time zone the credit uses UTC and starts no streak day", async () => {
  const a = await account();
  expect((await post(a, { lessonKey: KEY })).status).toBe(201);
  expect(await count("learning_activity_days WHERE user_id=$1", [a.id])).toBe(0);
});
