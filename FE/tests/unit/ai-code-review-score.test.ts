// @vitest-environment node
import { expect, it } from "vitest";
import { addScore, emptyScore, judgeArms, promptHash, scoreArm, verdict } from "@/server/ai/code-review/score";
import type { Located, Merged, ReviewCase, ReviewOutcome } from "@/server/ai/code-review/types";

const item: ReviewCase = { split: "dev", bundle: { id: "b", files: [{ path: "a.ts", text: "1234567890\nabcdefghij" }] },
  labels: [{ id: "one", file: "a.ts", line: 1, why: "first", also: [], test: "first.test" }, { id: "two", file: "a.ts", line: 2, why: "second", also: [], test: "second.test" }] };
const loc = (line: number): Located => ({ file: "a.ts", line, quote: "1234567890", consequence: "bad", severity: "high", reviewer: "single" });
const merged = (line: number): Merged => ({ file: "a.ts", line, severity: "high", votes: 1, claims: [loc(line)] });
const outcome = (findings: Located[]): ReviewOutcome => ({ reviewer: "single", attempts: 1, turns: 1,
  usage: { inputTokens: 2, outputTokens: 3, cacheReadTokens: 4, cacheWriteTokens: 5 }, costMicroUsd: 10,
  startedAt: 10, endedAt: 20, status: "ok", findings });

const place = (pair: { labelId: string; line: number }) => `${pair.labelId}:${pair.line}`;

it("matches nearest pairs one to one and accepts blind rejected keys", () => {
  const result = scoreArm(item, [merged(1), merged(2)]);
  expect(result.found).toEqual(["one", "two"]);
  expect(result.pairs.map(place)).toEqual(["one:1", "two:2"]);
  const keyOf = (at: string) => result.candidates.find(pair => place(pair) === at)!.key;
  const rejected = scoreArm(item, [merged(1), merged(2)], new Set([keyOf("one:1"), keyOf("one:2")]));
  expect(rejected.found).toEqual(["two"]);
  expect(rejected.extras).toHaveLength(1);
  const crossed = scoreArm(item, [merged(1), merged(2)], new Set([keyOf("one:1"), keyOf("two:2")]));
  expect(crossed.pairs.map(place)).toEqual(["one:2", "two:1"]);
  expect(scoreArm(item, [merged(1)]).found).toHaveLength(1);
});

it("rejects one wording without rejecting another at the same line, and accepts the other lines of a label", () => {
  const says = (consequence: string): Merged => ({ ...merged(1), claims: [{ ...loc(1), consequence }] });
  const wrong = scoreArm(item, [says("something else")]).candidates.map(pair => pair.key);
  expect(scoreArm(item, [says("something else")], new Set(wrong)).found).toEqual([]);
  expect(scoreArm(item, [says("the real defect")], new Set(wrong)).found).toEqual(["one"]);
  const far: ReviewCase = { ...item, labels: [{ ...item.labels[0], line: 40, also: [60] }] };
  expect(scoreArm(far, [merged(55)]).found).toEqual(["one"]);
  expect(scoreArm(far, [merged(50)]).found).toEqual([]);
});

it("uses the same locate and merge gate for every arm and counts all usage buckets", () => {
  const one = outcome([loc(1)]), two = outcome([]), three = outcome([]);
  const [a, b, c] = judgeArms(item.bundle, [one, two, three], [one, two, three]);
  expect([a.merged.length, b.merged.length, c.merged.length]).toEqual([1, 1, 1]);
  const score = emptyScore();
  const judged = addScore(score, item, b);
  expect(judged.found).toEqual(["one"]);
  expect(score).toMatchObject({ labels: 2, found: 1, extras: 0, turns: 3, tokens: 42,
    inputTokens: 6, outputTokens: 9, cacheReadTokens: 12, cacheWriteTokens: 15, costMicroUsd: 30, wallMs: 10 });
  expect(promptHash()).toMatch(/^[a-f0-9]{64}$/);
});

it("checks every verdict boundary, including zero extras for A", () => {
  const make = (found: number, extras = 0) => ({ ...emptyScore(), labels: 10, found, extras });
  expect(verdict({ A: make(5, 2), B: make(6), C: make(6, 3) }).worthIt).toBe(true);
  expect(verdict({ A: make(5, 2), B: make(6), C: make(6, 4) }).quiet).toBe(false);
  expect(verdict({ A: make(5, 0), B: make(6), C: make(6, 1) }).quiet).toBe(false);
  expect(verdict({ A: make(6), B: make(6), C: make(6) }).gain).toBe(false);
  expect(verdict({ A: make(5), B: make(7), C: make(6) }).beatsPooled).toBe(false);
});
