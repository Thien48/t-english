// @vitest-environment node
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../../..");
const hook = path.join(root, ".claude/hooks/guard.mjs");
const run = (input: unknown): { permissionDecision?: string } => {
  const out = execFileSync(process.execPath, [hook], { input: typeof input === "string" ? input : JSON.stringify(input), encoding: "utf8" });
  return out ? JSON.parse(out).hookSpecificOutput : {};
};
const bash = (command: string) => run({ tool_name: "Bash", tool_input: { command }, cwd: root }).permissionDecision;
const edit = (file: string) => run({ tool_name: "Edit", tool_input: { file_path: file }, cwd: root }).permissionDecision;

describe("guard hook", () => {
  it("denies editing an applied migration and allows a new one", () => {
    const applied = readdirSync(path.join(root, "FE/db/migration")).find(name => name.startsWith("V"))!;
    expect(edit(`FE/db/migration/${applied}`)).toBe("deny");
    expect(edit(path.join(root, "FE/db/migration", applied))).toBe("deny");
    expect(edit("FE/db/migration/V999__new.sql")).toBeUndefined();
    expect(edit("FE/src/server/ai/agent/loop.ts")).toBeUndefined();
  });
  it.each(["git commit -m x", "git push", "cd FE && git push origin main", "git -C /tmp/repo commit --amend", "git -c a.b=c push"])("asks before %s", command => {
    expect(bash(command)).toBe("ask");
  });
  it.each(["git status", "git diff --check", "git log --oneline", "git commit-graph write", "echo digit push"])("leaves %s alone", command => {
    expect(bash(command)).toBeUndefined();
  });
  it("asks when it cannot read the call", () => {
    expect(run("not json").permissionDecision).toBe("ask");
  });
});
