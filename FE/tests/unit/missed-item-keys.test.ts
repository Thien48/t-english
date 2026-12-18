import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import { allMissedItemKeys, resolveMissedItem } from "@/features/review/item-catalog";
import { MISSED_ITEM_KEY, MISSED_ITEM_KEY_MAX, missedItemKey, parseMissedItemKey } from "@/lib/review-item-key";

// REVIEW-001: the server accepts a missed-item report only for these static question keys. The Next server reads a
// generated copy; this test keeps it equal to the catalogs. Regenerate with UPDATE_ITEM_KEYS=1 npm test -- missed-item-keys.
const copy = resolve(__dirname, "../../src/server/review/item-keys.json");

it("question keys are unique, well formed and match the server allowlist", async () => {
  const keys = await allMissedItemKeys();
  const sorted = [...new Set(keys)].sort();
  expect(sorted).toHaveLength(keys.length);
  expect(sorted.length).toBeGreaterThan(0);
  for (const key of sorted) { expect(key).toMatch(MISSED_ITEM_KEY); expect(key.length).toBeLessThanOrEqual(MISSED_ITEM_KEY_MAX); }
  const contents = `${JSON.stringify(sorted, null, 2)}\n`;
  if (process.env.UPDATE_ITEM_KEYS === "1") writeFileSync(copy, contents);
  expect(readFileSync(copy, "utf8").replace(/\r\n/g, "\n")).toBe(contents);
});

it("every key resolves to a question that has a valid key answer and options", async () => {
  for (const key of await allMissedItemKeys()) {
    const item = await resolveMissedItem(key);
    expect(item, key).not.toBeNull();
    expect(item!.options.length, key).toBeGreaterThanOrEqual(2);
    expect(item!.correctIndex, key).toBeGreaterThanOrEqual(0);
    expect(item!.correctIndex, key).toBeLessThan(item!.options.length);
  }
});

it("parses only well-formed keys and skips content that no longer exists", async () => {
  expect(parseMissedItemKey(missedItemKey("reading", "a-b", "q1"))).toEqual({ kind: "reading", lessonId: "a-b", questionId: "q1" });
  for (const bad of ["", "reading:a", "speaking:a:b", "reading:A:b", "reading:a:b:c", "reading:a b:c", 5, null, `reading:${"a".repeat(81)}:b`]) expect(parseMissedItemKey(bad), String(bad)).toBeNull();
  expect(await resolveMissedItem("reading:no-such-lesson:no-such-question")).toBeNull();
  expect(await resolveMissedItem("nonsense")).toBeNull();
});

it("resolves TOEIC and IELTS reading lessons and every kind of TOEIC listening set with the text the question needs", async () => {
  const all = await allMissedItemKeys();
  const reading = await resolveMissedItem(all.find(key => key.startsWith("reading:toeic-"))!);
  expect(reading?.context?.length).toBeGreaterThan(40);
  expect((await resolveMissedItem(all.find(key => key.startsWith("reading:ielts-"))!))?.context?.length).toBeGreaterThan(40);
  const part2 = await resolveMissedItem("listening:toeic-l-part2-office:boxes");
  expect(part2).toMatchObject({ prompt: "Where should I put these boxes?", options: ["Next to the printer, please.", "Yes, I bought them yesterday.", "About twenty kilos."], correctIndex: 0 });
  expect(part2?.context).toBeUndefined(); // spoken question and responses are the whole item
  const withScript = all.filter(key => key.startsWith("listening:")).slice(0, 400);
  const items = await Promise.all(withScript.map(resolveMissedItem));
  expect(items.some(item => item?.context && item.lessonId.startsWith("toeic-"))).toBe(true);
  expect(items.some(item => item?.context && item.lessonId.startsWith("everyday-"))).toBe(true);
  expect(items.some(item => item?.context && item.lessonId.startsWith("fox-"))).toBe(true);
});

it("resolves Minna and Riki reading questions as Japanese items with furigana text and Vietnamese notes", async () => {
  const all = await allMissedItemKeys();
  const minna = (await resolveMissedItem("japanese:minna-reading-1:q1"))!;
  expect(minna).toMatchObject({ language: "ja", lessonId: "minna-reading-1" });
  expect(minna.context).toContain("{");
  expect(typeof minna.explanation).toBe("string");
  expect(all.filter(key => key.startsWith("japanese:minna-reading-")).length).toBeGreaterThanOrEqual(100);
  const riki = all.filter(key => key.startsWith("japanese:riki-reading-"));
  expect(riki.length).toBeGreaterThan(0);
  expect((await resolveMissedItem(riki[0]))?.options.length).toBeGreaterThanOrEqual(2);
  expect(parseMissedItemKey("japanese:minna-reading-1:q1")).toEqual({ kind: "japanese", lessonId: "minna-reading-1", questionId: "q1" });
});
