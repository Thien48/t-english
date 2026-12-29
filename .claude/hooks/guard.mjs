#!/usr/bin/env node
// PreToolUse hook (AI-016, A06): two rules of AGENTS.md that must not depend on the model remembering them.
// An applied Flyway migration is never edited; a commit or push is confirmed by a person.
// It reads the command text, so a path hidden in a variable or a script file gets past it. harness/verify.mjs is the backstop:
// it compares every migration with the SHA-256 in harness/migration-manifest.json.
// `--checks-only` (the verifier agent) also refuses every shell command that is not a known check.
import { existsSync, readFileSync, realpathSync } from "node:fs";
import path from "node:path";

const denyMigration = { decision: "deny", reason: "Applied Flyway migrations are forward-only: add a new V* file instead of editing this one. To read one, use a plain read command such as cat, rg or git diff." };
const migrationFile = /\bV\d+(?:_\d+)*__\w+\.sql\b/g;
const migrationDir = /db[\\/]+migration(?![\w-])/;
// Commands that only read, whatever their options (find and sed are checked for their writing options below).
const readers = /^(?:cat|head|tail|less|wc|ls|rg|grep|diff|cmp|stat|file|shasum|sha256sum|md5|cd|pwd|echo|printf|test|\[|find|sed|git(?:\s+-C\s+\S+)?\s+(?:diff|log|show|status|blame|add|ls-files|grep))(?=\s|$)/;
const writingOption = /^(?:sed\b.*\s(?:-[a-zA-Z]*i|--in-place)|find\b.*\s-(?:delete|exec|execdir|ok|okdir|fprint\w*|fls)\b|git\b.*\s--output\b)/;

/** Splits a command line on ; & | and newlines outside quotes. `>|`, `>&` and `&>` stay part of a redirect. */
function segments(command) {
  const parts = [""];
  let quote = "";
  for (let i = 0; i < command.length; i += 1) {
    const char = command[i];
    if (char === "\\" && quote !== "'") { parts[parts.length - 1] += char + (command[i += 1] ?? ""); continue; }
    if (quote) { if (char === quote) quote = ""; } else if (char === "'" || char === '"') quote = char;
    const redirect = command[i - 1] === ">" || (char === "&" && command[i + 1] === ">");
    if (!quote && /[;&|\n]/.test(char) && !redirect) parts.push("");
    else parts[parts.length - 1] += char;
  }
  return parts.map(part => part.trim().replace(/^[({\s]+/, "")).filter(Boolean);
}

/** Targets of output redirects outside quotes, without `2>&1` and /dev/null. */
function redirects(segment) {
  const bare = segment.replace(/\\./g, "__").replace(/'[^']*'|"[^"]*"/g, text => (/\s|>/.test(text) ? "_".repeat(text.length) : text));
  return [...bare.matchAll(/>[>|]?\s*(&?[^\s;&|<>]+)/g)].map(match => match[1]).filter(target => !/^(?:&\d|&-|\/dev\/null)$/.test(target));
}

function changesMigration(command, exists, cwd) {
  let inside = migrationDir.test(cwd);
  const root = path.resolve(import.meta.dirname, "../../FE/db/migration");
  // A named file that does not exist yet is a new migration. The directory or a glob covers applied ones.
  const applied = text => {
    const names = text.match(migrationFile) ?? [];
    if (names.length) return names.some(name => exists(path.join(root, name)));
    return migrationDir.test(text) || (inside && /\.sql\b|\*/.test(text));
  };
  for (const segment of segments(command)) {
    if (/^cd\s/.test(segment)) { inside = migrationDir.test(segment) || (inside && !/^cd\s+(?:\/|~|\.\.|-)/.test(segment)); continue; }
    if (redirects(segment).some(applied)) return true;
    const reads = readers.test(segment) && !writingOption.test(segment) && !/\$\(|`/.test(segment);
    if (!reads && applied(segment.replace(/\s\d*>.*$/s, ""))) return true;
  }
  return false;
}

const checks = [
  /^npm(?:\.cmd)? (?:test|run (?:lint|test|typecheck|build|test:e2e))(?: |$)/,
  /^npx(?:\.cmd)? --no-install (?:vitest run|playwright test|tsc --noEmit|eslint)(?: |$)/,
  /^node (?:--test )?harness\/[\w-]+(?:\.test)?\.mjs(?: |$)/,
  /^git (?:status|diff|log|show|rev-parse|ls-files)(?: |$)/,
  /^(?:cd|ls|pwd|cat|head|tail|wc|rg|grep)(?: |$)/,
];
const checkWrites = /\s(?:--fix\S*|--output\S*|-o|--update\S*|-u|--write|--pre|--allow-test-migrations|--capture-catalog)(?=[\s=]|$)|dispatch\.mjs|\$\(|`|<\(/;

function checkOnly(command) {
  const allowed = segments(command).every(part => checks.some(check => check.test(part)) && !checkWrites.test(part) && !redirects(part).length);
  return allowed ? null : { decision: "deny", reason: "This agent only runs checks (lint, tests, typecheck, build, harness, git status/diff/log). Report what is missing to the parent instead." };
}

export function decide(input, exists = existsSync, checksOnly = false) {
  const tool = input?.tool_name;
  const args = input?.tool_input ?? {};
  if (["Edit", "Write", "NotebookEdit"].includes(tool)) {
    const file = path.resolve(input?.cwd ?? process.cwd(), String(args.file_path ?? args.notebook_path ?? ""));
    return /[\\/]db[\\/]migration[\\/]V[^\\/]*\.sql$/i.test(file) && exists(file) ? denyMigration : null;
  }
  if (tool !== "Bash") return null;
  const command = String(args.command ?? "");
  if (changesMigration(command, exists, String(input?.cwd ?? ""))) return denyMigration;
  if (checksOnly) return checkOnly(command);
  // `git`, any options (with a value), then the subcommand, within one command of the line.
  if (/(^|[\s;&|(])git(\s+-[^\s;&|]+(\s+[^-\s;&|][^\s;&|]*)?)*\s+(commit|push)(?![\w-])/.test(command)) {
    return { decision: "ask", reason: "AGENTS.md: commit and push need the owner's explicit authorization." };
  }
  return null;
}

const invoked = process.argv[1] && realpathSync(process.argv[1]) === realpathSync(new URL(import.meta.url));
if (invoked) {
  let verdict;
  try {
    verdict = decide(JSON.parse(readFileSync(0, "utf8")), existsSync, process.argv.includes("--checks-only"));
  } catch {
    verdict = { decision: "ask", reason: "The guard hook could not read this call." };
  }
  if (verdict) {
    console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: verdict.decision, permissionDecisionReason: verdict.reason } }));
  }
}
