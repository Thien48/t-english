#!/usr/bin/env node
// PreToolUse hook (AI-016, A06): two rules of AGENTS.md that must not depend on the model remembering them.
// An applied Flyway migration is never edited; a commit or push is confirmed by a person.
// It checks the file tools and plain `git commit` / `git push` commands. A shell command that rewrites a migration is not caught.
import { existsSync, readFileSync, realpathSync } from "node:fs";
import path from "node:path";

export function decide(input, exists = existsSync) {
  const tool = input?.tool_name;
  const args = input?.tool_input ?? {};
  if (["Edit", "Write", "NotebookEdit"].includes(tool)) {
    const file = path.resolve(input?.cwd ?? process.cwd(), String(args.file_path ?? args.notebook_path ?? ""));
    if (/[\\/]db[\\/]migration[\\/]V[^\\/]*\.sql$/i.test(file) && exists(file)) {
      return { decision: "deny", reason: "Applied Flyway migrations are forward-only: add a new V* file instead of editing this one." };
    }
    return null;
  }
  // `git`, any options (with a value), then the subcommand, within one command of the line.
  if (tool === "Bash" && /(^|[\s;&|(])git(\s+-[^\s;&|]+(\s+[^-\s;&|][^\s;&|]*)?)*\s+(commit|push)(?![\w-])/.test(String(args.command ?? ""))) {
    return { decision: "ask", reason: "AGENTS.md: commit and push need the owner's explicit authorization." };
  }
  return null;
}

const invoked = process.argv[1] && realpathSync(process.argv[1]) === realpathSync(new URL(import.meta.url));
if (invoked) {
  let verdict;
  try {
    verdict = decide(JSON.parse(readFileSync(0, "utf8")));
  } catch {
    verdict = { decision: "ask", reason: "The guard hook could not read this call." };
  }
  if (verdict) {
    console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: verdict.decision, permissionDecisionReason: verdict.reason } }));
  }
}
