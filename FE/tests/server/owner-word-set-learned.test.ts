import { afterAll, beforeEach, expect, it } from "vitest";
import { account, call, pool, resetOwners, type Account } from "./owner-harness";

// VOCAB-012: learned words per shipped word set, owner-scoped (docs/migrations/0019-vocab-012-learned-words.md).
afterAll(async () => pool.end());
beforeEach(resetOwners);

const PATH = "/api/v1/me/word-sets/learned";
const get = (who: Account | null, query: string) => call(`${PATH}?${query}`, who);
const put = (who: Account | null, body: unknown, init: Record<string, unknown> = {}) => call(PATH, who, { method: "PUT", body, ...init });

it("marks, clears and re-marks a word idempotently", async () => {
  const a = await account();
  const empty = await get(a, "set=a1-pronouns-1");
  expect(empty.status).toBe(200);
  expect(empty.headers.get("cache-control")).toBe("no-store");
  expect(await empty.json()).toEqual({ setId: "a1-pronouns-1", words: [] });
  expect(await (await put(a, { setId: "a1-pronouns-1", word: "it", learned: true })).json()).toEqual({ setId: "a1-pronouns-1", words: ["it"] });
  expect(await (await put(a, { setId: "a1-pronouns-1", word: "it", learned: true })).json()).toEqual({ setId: "a1-pronouns-1", words: ["it"] });
  expect(await (await put(a, { setId: "a1-pronouns-1", word: "it", learned: false })).json()).toEqual({ setId: "a1-pronouns-1", words: [] });
  expect((await put(a, { setId: "a1-pronouns-1", word: "it", learned: false })).status).toBe(200);
  await put(a, { setId: "a1-pronouns-1", word: "it", learned: true });
  expect(await (await get(a, "set=a1-pronouns-1")).json()).toEqual({ setId: "a1-pronouns-1", words: ["it"] });
});

it("counts learned words per set of a level", async () => {
  const a = await account();
  await put(a, { setId: "a1-pronouns-1", word: "it", learned: true });
  const response = await get(a, "level=a1");
  expect(await response.json()).toEqual({ level: "a1", counts: { "a1-pronouns-1": 1 } });
  expect(await (await get(a, "level=a2")).json()).toEqual({ level: "a2", counts: {} });
});

it("rejects unknown sets, words, levels, extra fields and malformed queries", async () => {
  const a = await account(), b = await account();
  for (const body of [{}, null, [], "x", { setId: "a1-pronouns-1", word: "it" }, { setId: "a1-pronouns-1", word: "it", learned: "yes" },
    { setId: "a1-pronouns-1", word: "zebra-not-here", learned: true }, { setId: "a1-nope-9", word: "it", learned: true }, { setId: "zz-x", word: "it", learned: true },
    { setId: 1, word: "it", learned: true }, { setId: "a1-pronouns-1", word: "it", learned: true, userId: b.id }]) {
    const response = await put(a, body);
    expect(response.status, JSON.stringify(body)).toBe(400);
    expect(response.headers.get("content-type")).toContain("application/problem+json");
  }
  for (const query of ["", "set=a1-nope-9", "level=z9", "set=a1-pronouns-1&level=a1", "set=a1-pronouns-1&set=a1-pronouns-2", "other=1"]) {
    expect((await get(a, query)).status, query).toBe(400);
  }
  expect((await pool.query("SELECT count(*) FROM word_set_learned_words")).rows[0].count).toBe("0");
  await expect(pool.query("INSERT INTO word_set_learned_words(user_id,set_id,word,learned_at) VALUES ($1,'xx','it',now())", [a.id])).rejects.toThrow();
});

it("accepts only the set ids of the CEFR re-level (CONTENT-010)", async () => {
  const a = await account();
  // "bear" was in a1-people-family-2 before the re-level and is in a1-people-2 now; the old id no longer exists.
  expect((await put(a, { setId: "a1-people-family-2", word: "bear", learned: true })).status).toBe(400);
  expect((await get(a, "set=a1-people-family-2")).status).toBe(400);
  expect(await (await put(a, { setId: "a1-people-2", word: "bear", learned: true })).json()).toEqual({ setId: "a1-people-2", words: ["bear"] });
  // A word that moved level: "absorb" was C1 by frequency and is CEFR-J B1 now.
  expect((await put(a, { setId: "c1-life-science-4", word: "absorb", learned: true })).status).toBe(400);
  expect((await put(a, { setId: "b1-body-health-6", word: "absorb", learned: true })).status).toBe(200);
});

it("requires a session and CSRF", async () => {
  const a = await account();
  expect((await get(null, "set=a1-pronouns-1")).status).toBe(401);
  expect((await put(null, { setId: "a1-pronouns-1", word: "it", learned: true })).status).toBe(403);
  expect((await put(a, { setId: "a1-pronouns-1", word: "it", learned: true }, { csrf: false })).status).toBe(403);
  expect((await put(a, { setId: "a1-pronouns-1", word: "it", learned: true }, { headers: { origin: "https://evil.example" } })).status).toBe(403);
  expect((await call(PATH, a, { method: "POST", body: {} })).status).toBe(405);
});

it("keeps User A and User B apart and cascades with the account", async () => {
  const a = await account(), b = await account();
  await put(a, { setId: "a1-pronouns-1", word: "it", learned: true });
  expect(await (await get(b, "set=a1-pronouns-1")).json()).toEqual({ setId: "a1-pronouns-1", words: [] });
  expect(await (await get(b, "level=a1")).json()).toEqual({ level: "a1", counts: {} });
  await put(b, { setId: "a1-pronouns-1", word: "it", learned: false });
  expect(await (await get(a, "set=a1-pronouns-1")).json()).toEqual({ setId: "a1-pronouns-1", words: ["it"] });
  await pool.query("DELETE FROM users WHERE id=$1", [a.id]);
  expect((await pool.query("SELECT count(*) FROM word_set_learned_words")).rows[0].count).toBe("0");
});
