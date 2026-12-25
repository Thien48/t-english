import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { maxLearnerTextChars } from "@/server/ai/guardrails/input-validator";
import { rejectionReasons } from "@/server/ai/guardrails/output-validator";
import { cannotAssessReasons, errorCategories, maxCorrections, maxExplanationChars } from "@/server/ai/schemas/writing-feedback";

const root = path.resolve(process.cwd(), "..");
const skill = path.join(root, ".agents/skills/writing-correction");
const read = (...parts: string[]) => readFileSync(path.join(...parts), "utf8").replace(/\r\n/g, "\n");
const files = (folder: string, prefix = ""): string[] => readdirSync(path.join(folder, prefix)).flatMap(name => {
  const next = path.join(prefix, name);
  return statSync(path.join(folder, next)).isDirectory() ? files(folder, next) : [next];
});
const scratch = mkdtempSync(path.join(tmpdir(), "writing-correction-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

const run = (text: string, answer: string) => {
  writeFileSync(path.join(scratch, "text.txt"), text);
  writeFileSync(path.join(scratch, "answer.json"), answer);
  const args = [path.join(skill, "scripts/validate.mjs"), path.join(scratch, "text.txt"), path.join(scratch, "answer.json")];
  try {
    return { code: 0, result: JSON.parse(execFileSync(process.execPath, args, { encoding: "utf8" })) };
  } catch (error) {
    const failed = error as { status: number; stdout: string };
    return { code: failed.status, result: JSON.parse(failed.stdout) };
  }
};
const ok = (quote: string, corrected: string) =>
  JSON.stringify({ status: "ok", corrections: [{ quote, corrected, category: "grammar", explanation: "Past time needs the past form." }] });

describe("writing-correction skill", () => {
  it("has a valid name and description, with when not to use it", () => {
    const [, front] = read(skill, "SKILL.md").split("---\n");
    const field = (name: string) => new RegExp(`^${name}: (.+)$`, "m").exec(front)?.[1] ?? "";
    expect(field("name")).toBe(path.basename(skill));
    expect(field("description").length).toBeLessThanOrEqual(1024);
    expect(field("description")).toContain("Do not use");
  });

  it("is the same for Codex and Claude", () => {
    const copy = path.join(root, ".claude/skills/writing-correction");
    expect(files(copy)).toEqual(files(skill));
    for (const file of files(skill)) expect(read(copy, file), file).toBe(read(skill, file));
  });

  it("states the same limits and names as the code", () => {
    const rules = read(skill, "references/correction-rules.md");
    for (const value of [...errorCategories, ...cannotAssessReasons, ...rejectionReasons]) expect(rules).toContain(`\`${value}\``);
    expect(rules).toContain(`At most ${maxCorrections} corrections`);
    expect(rules).toContain(`under ${maxExplanationChars} characters`);
    expect(read(skill, "SKILL.md")).toContain(`at most ${maxLearnerTextChars} characters`);
  });

  it("has at least 20 labelled trigger prompts, both kinds", () => {
    const cases = read(skill, "evals/trigger.jsonl").trim().split("\n").map(line => JSON.parse(line) as { id: string; prompt: string; trigger: boolean });
    expect(cases.length).toBeGreaterThanOrEqual(20);
    expect(new Set(cases.map(item => item.id)).size).toBe(cases.length);
    expect(new Set(cases.map(item => item.prompt)).size).toBe(cases.length);
    for (const wanted of [true, false]) expect(cases.filter(item => item.trigger === wanted).length).toBeGreaterThanOrEqual(8);
  });

  it("accepts a good answer and names why it rejects a bad one", () => {
    expect(run("Yesterday I go to school.", ok("I go", "I went"))).toEqual({ code: 0, result: { ok: true } });
    expect(run("Yesterday I go to school.", ok("he go", "he went"))).toEqual({ code: 1, result: { ok: false, stage: "output", reason: "quote_not_in_text", correctionIndex: 0 } });
    expect(run("Yesterday I go to school.", "Looks fine!")).toEqual({ code: 1, result: { ok: false, stage: "output", reason: "not_json" } });
    expect(run("   ", ok("I go", "I went"))).toEqual({ code: 1, result: { ok: false, stage: "input", reason: "empty_text" } });
  });

  it("says how to call it when an argument is missing", () => {
    let failed: { status: number; stdout: string } | undefined;
    try {
      execFileSync(process.execPath, [path.join(skill, "scripts/validate.mjs")], { encoding: "utf8" });
    } catch (error) {
      failed = error as { status: number; stdout: string };
    }
    expect(failed?.status).toBe(2);
    expect(JSON.parse(failed!.stdout)).toMatchObject({ reason: "cannot_check", code: "usage", usage: expect.stringContaining("<answer-file>") });
  });

  it("states the Node versions the app declares", () => {
    expect(read(skill, "SKILL.md")).toContain(`\`${JSON.parse(read(root, "FE/package.json")).engines.node}\``);
  });

  it("reports that it could not check without echoing the learner's text", () => {
    const script = path.join(skill, "scripts/validate.mjs");
    let failed: { status: number; stdout: string } | undefined;
    try {
      execFileSync(process.execPath, [script, path.join(scratch, "missing"), path.join(scratch, "missing")], { encoding: "utf8" });
    } catch (error) {
      failed = error as { status: number; stdout: string };
    }
    expect(failed?.status).toBe(2);
    expect(JSON.parse(failed!.stdout)).toEqual({ ok: false, reason: "cannot_check", code: "ENOENT" });
  });
});
