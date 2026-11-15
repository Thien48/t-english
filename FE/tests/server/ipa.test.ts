import { afterAll, expect, it } from "vitest";
import { Pool } from "pg";
import { handleSounds } from "@/server/ipa/sounds";
import type { Database } from "@/server/db";

if (!/^[0-9a-f]{16}$/.test(process.env.ARCH_TEST_RUN ?? "")) throw new Error("Owned disposable runner required");
const url = new URL(process.env.ARCH_TEST_DATABASE_URL!);
const suffix = process.env.ARCH_TEST_FRESH === "1" ? "_fresh" : "";
if (url.hostname !== "127.0.0.1" || url.pathname !== `/test_${process.env.ARCH_TEST_RUN}${suffix}` || url.username !== "fixture") throw new Error("Invalid isolated database");
const pool = new Pool({ connectionString: url.toString(), max: 3 });
const db = { query: ((text: string, values?: unknown[]) => pool.query(text, values)) } as unknown as Database;
afterAll(async () => pool.end());

const call = (path: string, init: RequestInit = {}, id?: string) => handleSounds(new Request(`http://localhost:3000${path}`, init), db, id);

it("lists the seeded sounds in id order with the Spring DTO shape and cache headers", async () => {
  const response = await call("/api/v1/ipa/sounds");
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-cache, no-store, max-age=0, must-revalidate");
  expect(response.headers.get("pragma")).toBe("no-cache");
  expect(response.headers.get("expires")).toBe("0");
  const sounds = await response.json() as Array<{ id: number; symbol: string; category: string; examples: string[]; instructions: Record<string, string> }>;
  expect(sounds.length).toBeGreaterThanOrEqual(5);
  expect(sounds.map(s => s.id)).toEqual([...sounds.map(s => s.id)].sort((a, b) => a - b));
  expect(sounds[0]).toEqual({ id: sounds[0].id, symbol: "/iː/", category: "VOWEL", examples: ["see", "green", "tea"],
    instructions: { en: expect.stringContaining("tongue high"), vi: expect.any(String), es: expect.any(String) } });
  expect(Object.keys(sounds[0]).sort()).toEqual(["category", "examples", "id", "instructions", "symbol"]);
  const vowels = await (await call("/api/v1/ipa/sounds?category=VOWEL")).json() as typeof sounds;
  const consonants = await (await call("/api/v1/ipa/sounds?category=CONSONANT")).json() as typeof sounds;
  expect(vowels.every(s => s.category === "VOWEL") && consonants.every(s => s.category === "CONSONANT")).toBe(true);
  expect(vowels.length + consonants.length).toBe(sounds.length);
});

it("returns one sound, 404 problem details for a missing id, and 400 for malformed input", async () => {
  const first = (await (await call("/api/v1/ipa/sounds")).json() as Array<{ id: number }>)[0];
  const one = await call(`/api/v1/ipa/sounds/${first.id}`, {}, String(first.id));
  expect(one.status).toBe(200);
  expect((await one.json()).id).toBe(first.id);
  const missing = await call("/api/v1/ipa/sounds/999999", {}, "999999");
  expect(missing.status).toBe(404);
  expect(missing.headers.get("content-type")).toContain("application/problem+json");
  expect(await missing.json()).toMatchObject({ status: 404, title: "IPA sound not found", detail: "IPA sound 999999 was not found." });
  for (const id of ["abc", "1.5", "-1", "1; DROP TABLE ipa_sounds", "99999999999999999999", "%20"]) expect((await call(`/api/v1/ipa/sounds/${id}`, {}, id)).status, id).toBe(400);
  for (const category of ["vowel", "OTHER", "", "VOWEL,CONSONANT", "' OR 1=1 --"]) expect((await call(`/api/v1/ipa/sounds?category=${encodeURIComponent(category)}`)).status, category).toBe(400);
  expect((await call("/api/v1/ipa/sounds", { method: "POST" })).status).toBe(405);
  expect((await pool.query("SELECT count(*)::int c FROM ipa_sounds")).rows[0].c).toBeGreaterThanOrEqual(5);
});
