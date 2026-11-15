import { afterAll, beforeEach, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { ipaLessonGroups } from "@/features/ipa/lab-catalog";
import { SOUND_KEYS } from "@/server/ipa/completions";
import { account, call, idle, pool, resetOwners } from "./owner-harness";

afterAll(async () => pool.end());
beforeEach(resetOwners);

const put = (who: Parameters<typeof call>[1], key: string, body: unknown = { completed: true }) => call(`/api/v1/me/ipa-completions/${key}`, who, { method: "PUT", body });
const list = async (who: Parameters<typeof call>[1]) => (await (await call("/api/v1/me/ipa-completions", who)).json()).completedSoundKeys as string[];

it("explicit marks persist across independent sessions, sorted, repeatable, and need no quiz or recording", async () => {
  const a = await account();
  expect((await put(a, "th-voiced")).status).toBe(204);
  expect((await put(a, "i-long")).status).toBe(204);
  expect((await put(a, "i-long")).status).toBe(204);
  const response = await call("/api/v1/me/ipa-completions", a);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual({ completedSoundKeys: ["i-long", "th-voiced"] });
  const another = await account(["USER"]);
  await pool.query("UPDATE next_sessions SET user_id=$1 WHERE token_digest IS NOT NULL AND user_id=$2", [a.id, another.id]); // second independent session for A
  expect(await list(another)).toEqual(["i-long", "th-voiced"]);
  expect((await put(a, "i-long", { completed: false })).status).toBe(204);
  expect((await put(a, "i-long", { completed: false })).status).toBe(204);
  expect(await list(a)).toEqual(["th-voiced"]);
  expect((await put(a, "th-voiced")).headers.get("cache-control")).toBe("no-store");
});

it("keeps User A and User B apart and rejects forged owners", async () => {
  const a = await account(), b = await account();
  await put(a, "ng");
  await put(b, "p");
  expect(await list(a)).toEqual(["ng"]);
  expect(await list(b)).toEqual(["p"]);
  expect((await put(b, "ng", { completed: false })).status).toBe(204); // removes only B's own (absent) row
  expect(await list(a)).toEqual(["ng"]);
  for (const body of [{ completed: true, userId: a.id }, { completed: true, owner: b.id }]) expect((await put(b, "ng", body)).status).toBe(400);
  const forged = await call(`/api/v1/me/ipa-completions?userId=${a.id}`, b, { headers: { "x-user-id": a.id } });
  expect((await forged.json()).completedSoundKeys).toEqual(["p"]);
});

it("requires authentication, CSRF and exact input", async () => {
  const a = await account();
  expect((await call("/api/v1/me/ipa-completions", null)).status).toBe(401);
  expect((await call("/api/v1/me/ipa-completions/ng", null, { method: "PUT", body: { completed: true } })).status).toBe(403);
  expect((await call("/api/v1/me/ipa-completions/ng", a, { method: "PUT", body: { completed: true }, csrf: false })).status).toBe(403);
  expect((await call("/api/v1/me/ipa-completions/ng", a, { method: "PUT", body: { completed: true }, headers: { "x-xsrf-token": "forged" }, csrf: false })).status).toBe(403);
  expect((await call("/api/v1/me/ipa-completions/ng", a, { method: "PUT", body: { completed: true }, headers: { origin: "https://evil.example" } })).status).toBe(403);
  const invalid = [{}, { completed: "true" }, { completed: null }, { completed: 1 }, { completed: true, extra: 1 }, [], "x", 5, null];
  for (const body of invalid) {
    const response = await put(a, "ng", body);
    expect(response.status, JSON.stringify(body)).toBe(400);
    expect(await response.json()).toMatchObject({ status: 400, detail: "Invalid IPA completion request." });
    expect(response.headers.get("cache-control")).toBe("no-store");
  }
  for (const raw of ["", "{", "not json"]) expect((await call("/api/v1/me/ipa-completions/ng", a, { method: "PUT", raw, headers: { "content-type": "application/json" } })).status, raw).toBe(400);
  for (const key of ["unknown", "NG", "th-voiceless ", "ng;drop", "i_long"]) expect((await put(a, key)).status, key).toBe(400);
  expect((await call("/api/v1/me/ipa-completions/ng", a, { method: "PUT", raw: "completed=true", headers: { "content-type": "text/plain" } })).status).toBe(415);
  expect((await call("/api/v1/me/ipa-completions/ng", a, { method: "PUT", raw: JSON.stringify({ completed: true, pad: "x".repeat(70_000) }), headers: { "content-type": "application/json", "content-length": "70030" } })).status).toBe(413); // declared oversize
  expect((await call("/api/v1/me/ipa-completions/ng", a, { method: "PUT", raw: JSON.stringify({ completed: true, pad: "x".repeat(70_000) }), headers: { "content-type": "application/json" } })).status).toBe(400); // undeclared stream that outgrows the bound
  expect((await call("/api/v1/me/ipa-completions", a, { method: "POST", body: {} })).status).toBe(405);
  expect((await call("/api/v1/me/ipa-completions/ng", a, { method: "DELETE" })).status).toBe(405);
  expect(await list(a)).toEqual([]);
});

it("unavailable accounts cannot read or write, even with an old session or while deleting", async () => {
  const a = await account();
  await put(a, "ng");
  for (const status of ["deleting", "disabled"]) {
    await pool.query("UPDATE users SET status=$2 WHERE id=$1", [a.id, status]);
    expect((await call("/api/v1/me/ipa-completions", a)).status).toBe(401);
    expect((await put(a, "p")).status).toBe(401);
  }
  expect((await pool.query("SELECT count(*)::int c FROM ipa_completions WHERE user_id=$1", [a.id])).rows[0].c).toBe(1);
});

it("a write racing deletion cannot restore access: it waits for the owner lock and then answers 401", async () => {
  const a = await account();
  const deleting = await pool.connect();
  try {
    await deleting.query("BEGIN");
    await deleting.query("SELECT status FROM users WHERE id=$1 FOR UPDATE", [a.id]);
    await deleting.query("UPDATE users SET status='deleting' WHERE id=$1", [a.id]);
    const racing = put(a, "ng");
    await idle(300);
    await deleting.query("COMMIT");
    expect((await racing).status).toBe(401);
  } finally { deleting.release(); }
  expect((await pool.query("SELECT count(*)::int c FROM ipa_completions WHERE user_id=$1", [a.id])).rows[0].c).toBe(0);
});

it("database constraints and owner cascade preserve other users' rows", async () => {
  const a = await account(), b = await account();
  await put(a, "ng"); await put(b, "ng");
  await expect(pool.query("INSERT INTO ipa_completions(user_id,sound_key) VALUES ($1,'not-a-key')", [a.id])).rejects.toThrow();
  await expect(pool.query("INSERT INTO ipa_completions(user_id,sound_key) VALUES ($1,'ng')", [a.id])).rejects.toThrow();
  await expect(pool.query("INSERT INTO ipa_completions(user_id,sound_key) VALUES ($1,'ng')", [randomUUID()])).rejects.toThrow();
  await pool.query("DELETE FROM users WHERE id=$1", [a.id]);
  expect((await pool.query("SELECT user_id FROM ipa_completions")).rows).toEqual([{ user_id: b.id }]);
});

it("concurrent repeated and mixed writes stay idempotent and error-free", async () => {
  const a = await account();
  const repeated = await Promise.all(Array.from({ length: 24 }, () => put(a, "schwa")));
  expect(repeated.map(r => r.status)).toEqual(Array(24).fill(204));
  expect(await list(a)).toEqual(["schwa"]);
  const mixed = await Promise.all(Array.from({ length: 40 }, (_, i) => put(a, "ae", { completed: i % 2 === 0 })));
  expect(mixed.every(r => r.status === 204)).toBe(true);
  expect((await pool.query("SELECT count(*)::int c FROM ipa_completions WHERE user_id=$1 AND sound_key='ae'", [a.id])).rows[0].c).toBeLessThanOrEqual(1);
});

it("all forty-four frontend keys match the server set and the migration constraint", async () => {
  const frontend = ipaLessonGroups.flatMap(group => group.lessons.map(lesson => lesson.key));
  expect(frontend).toHaveLength(44);
  expect(new Set(frontend)).toEqual(new Set(SOUND_KEYS));
  const a = await account();
  for (const key of frontend) expect((await put(a, key)).status, key).toBe(204);
  expect(await list(a)).toEqual([...frontend].sort());
});
