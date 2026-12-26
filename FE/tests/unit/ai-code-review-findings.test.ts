// @vitest-environment node
import { expect, it } from "vitest";
import { locate, merge } from "@/server/ai/code-review/findings";
import type { Bundle, Finding, Located, ReviewOutcome, ReviewerId } from "@/server/ai/code-review/types";

const bundle: Bundle = { id: "b", files: [{ path: "a.ts", text: ["first line", "const value =   fetch(id);", "other line", "const value = fetch(id);", "last line"].join("\n") }] };
const finding = (line: number, quote: string, file = "a.ts"): Finding => ({ file, line, quote, consequence: "It fails here", severity: "medium" });
const outcome = (findings: Finding[], reviewer: ReviewerId = "single"): ReviewOutcome => ({ reviewer, attempts: 1, turns: 1,
  usage: { inputTokens: 1, outputTokens: 1, cacheReadTokens: 0, cacheWriteTokens: 0 }, costMicroUsd: 1, startedAt: 0, endedAt: 1, status: "ok", findings });

it("rejects wrong files, invented quotes and short quotes; fixes line numbers by nearest copy", () => {
  const result = locate(bundle, outcome([finding(1, "const value = fetch(id);", "missing.ts"), finding(1, "never existed"),
    finding(1, "value"), finding(99, "12| const value = fetch(id);"), finding(2, "wrong line\nconst value = fetch(id);")]));
  expect(result.rejected).toBe(3);
  expect(result.located.map(entry => entry.line)).toEqual([4, 2]);
});

it("merges by first line, counts distinct runs, sorts deterministically, and caps at 15", () => {
  const loc = (line: number, reviewer: ReviewerId, severity: Finding["severity"] = "low", file = "a.ts"): Located =>
    ({ ...finding(line, "some quote", file), line, reviewer, severity });
  const grouped = merge([[loc(10, "single"), loc(10, "single"), loc(16, "single")],
    [loc(12, "single", "high")], [loc(11, "safety", "medium")]]);
  expect(grouped).toMatchObject([{ line: 10, severity: "high", votes: 3 }, { line: 16, votes: 1 }]);
  const many = merge([Array.from({ length: 20 }, (_, i) => loc(i * 10 + 1, "single", "low", `f${String(i).padStart(2, "0")}.ts`))]);
  expect(many).toHaveLength(15);
  expect(many[0].file).toBe("f00.ts");
  expect(many.at(-1)?.file).toBe("f14.ts");
});
