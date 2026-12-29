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
const migrations = path.resolve(import.meta.dirname, "../../FE/db/migration");

/**
 * Splits a shell command into simple commands with quotes removed, so a check sees the words the program would get.
 * Each part has its words, its output redirect targets, whether it is fed by a pipe, and whether it expands or substitutes.
 */
function parse(command) {
  const parts = [];
  let part, word, heredocs = [], open = false;
  const start = piped => { part = { words: [], redirects: [], piped, expands: false, substitutes: false }; parts.push(part); };
  let target = null; // what the next word is: null (an argument), "out", "in" or "heredoc"
  const add = text => { word = (word ?? "") + text; };
  const end = () => {
    if (word === undefined) return;
    if (target === "out") part.redirects.push(word);
    else if (target === "heredoc") heredocs.push({ part, end: word });
    else if (target !== "in") part.words.push(word);
    word = undefined; target = null;
  };
  start(false);
  for (let i = 0; i < command.length; i += 1) {
    const char = command[i], next = command[i + 1];
    if (char === "\\") { i += 1; if (next !== "\n") add(next ?? ""); continue; }
    if (char === "'") {
      const close = command.indexOf("'", i + 1);
      if (close < 0) { open = true; add(command.slice(i + 1)); break; }
      add(command.slice(i + 1, close)); i = close; continue;
    }
    if (char === '"') {
      add("");
      for (i += 1; i < command.length && command[i] !== '"'; i += 1) {
        if (command[i] === "\\" && /[$`"\\\n]/.test(command[i + 1] ?? "")) { i += 1; if (command[i] !== "\n") add(command[i]); continue; }
        if (command[i] === "`" || (command[i] === "$" && command[i + 1] === "(")) part.substitutes = true;
        if (command[i] === "$") part.expands = true;
        add(command[i]);
      }
      if (i >= command.length) open = true;
      continue;
    }
    if (char === "#" && word === undefined) { while (i + 1 < command.length && command[i + 1] !== "\n") i += 1; continue; }
    if (char === "`" || (char === "$" && (next === "(" || next === "'"))) { part.substitutes = true; part.expands = true; if (char === "$") add(char); continue; }
    if (char === "$" || char === "{") part.expands = true;
    if (char === "<" || char === ">" || (char === "&" && next === ">")) {
      if (next === "(") { part.substitutes = true; continue; }
      if (char !== "&" && /^\d+$/.test(word ?? "")) word = undefined; // a file descriptor, as in 2>
      end();
      const operator = command.slice(i).match(/^(?:&>>?|>>|>\||>&|>|<<<|<<-?|<>|<&|<)/)[0];
      i += operator.length - 1;
      const descriptor = /^[<>]&$/.test(operator) && command.slice(i + 1).match(/^(?:\d+|-)(?=[\s;&|)]|$)/);
      if (descriptor) i += descriptor[0].length;
      else target = /^<<-?$/.test(operator) ? "heredoc" : operator.includes(">") ? "out" : "in";
      continue;
    }
    if (/[;&|()\n]/.test(char)) {
      end();
      if (char === "\n") {
        // A heredoc body is input, not commands. It is kept as one word, because an interpreter would run it.
        for (const { part: owner, end: marker } of heredocs) {
          const body = [];
          while (i + 1 < command.length) {
            const stop = command.indexOf("\n", i + 1);
            const line = command.slice(i + 1, stop < 0 ? undefined : stop);
            i = stop < 0 ? command.length : stop;
            if (line.trim() === marker) break;
            body.push(line);
          }
          owner.words.push(body.join("\n"));
          if (/\$\(|`/.test(owner.words.at(-1))) owner.substitutes = true;
        }
        heredocs = [];
      }
      const pipe = char === "|" && next !== "|" && command[i - 1] !== "|";
      start(pipe);
      if (pipe && next === "&") i += 1;
      continue;
    }
    if (/\s/.test(char)) { end(); continue; }
    add(char);
  }
  end();
  for (const { words } of parts) while (/^(?:\{|\}|!|if|then|elif|else|fi|do|done|while|until|time)$/.test(words[0] ?? "")) words.shift();
  return { parts: parts.filter(({ words, redirects }) => words.length || redirects.length), open };
}

/** The git subcommand after any global options, with its arguments. */
function git(words) {
  if (words[0] !== "git") return null;
  let i = 1;
  while (/^-/.test(words[i] ?? "")) i += /^(?:-C|-c|--git-dir|--work-tree|--namespace)$/.test(words[i]) ? 2 : 1;
  return { command: words[i], args: words.slice(i + 1) };
}

// Commands that only read, unless one of their writing options is present.
const readers = new Set(["cat", "head", "tail", "less", "wc", "ls", "rg", "grep", "diff", "cmp", "stat", "file", "shasum", "sha256sum", "md5", "cd", "pwd", "echo", "printf", "test", "[", "find", "sed"]);
const gitReaders = new Set(["diff", "log", "show", "status", "blame", "add", "ls-files", "grep", "rev-parse", "commit", "push"]);
function reads({ words, substitutes }) {
  if (substitutes) return false;
  const [name, ...args] = words;
  if (name === undefined) return true;
  const sub = git(words);
  if (sub) return gitReaders.has(sub.command) && !sub.args.some(arg => /^--ou/.test(arg));
  if (name === "xargs") {
    const at = args.findIndex(arg => /^[a-z]/i.test(arg) && !/^\{\}$/.test(arg));
    return at < 0 || reads({ words: args.slice(at) });
  }
  if (name === "sed") return !args.some(arg => /^-(?!-)[a-zA-Z]*i/i.test(arg) || /^--in/.test(arg) || /(?:^|[\s;{}/\d$])w\s*[\w./~]*(?:db[\\/]+migration|V\d+)/.test(arg));
  if (name === "find") return !args.some(arg => /^-(?:delete|exec|execdir|ok|okdir|fprint\w*|fls)$/.test(arg));
  if (name === "rg") return !args.some(arg => /^--pre/.test(arg));
  return readers.has(name);
}

function changesMigration({ parts, open }, command, exists, cwd) {
  let inside = migrationDir.test(cwd);
  // A named file that does not exist yet is a new migration. The directory or a glob covers applied ones.
  const names = text => text.match(migrationFile) ?? [];
  const applied = text => (names(text).length ? names(text).some(name => exists(path.join(migrations, name))) : migrationDir.test(text));
  if (open && applied(command)) return true; // an unclosed quote: the words cannot be trusted
  const appliedInside = text => applied(text) || (inside && !names(text).length && (/\.sql\b|[*?[]/.test(text) || /^\.\/?$/.test(text)));
  let pipelineNames = false;
  for (const part of parts) {
    const { words, redirects, piped } = part;
    const named = words.some(applied) || (inside && words.slice(1).some(appliedInside));
    pipelineNames = (piped && pipelineNames) || named || (inside && words[0] === "ls");
    if (redirects.some(appliedInside)) return true;
    if (!reads(part)) {
      if (named) return true;
      // File names from the pipe become arguments or a script.
      if (piped && pipelineNames && /^(?:xargs|parallel|sh|bash|zsh|read)$/.test(words[0])) return true;
      if (inside && !words.slice(1).some(word => names(word).length)) return true;
      // Removing or moving a parent directory takes the migrations with it.
      const sources = words[0] === "rm" ? words.slice(1) : words[0] === "mv" ? words.slice(1, -1) : [];
      if (sources.some(word => !word.startsWith("-") && (migrations + path.sep).startsWith(path.resolve(cwd || ".", word) + path.sep))) return true;
    }
    if (words[0] === "cd") inside = migrationDir.test(words[1] ?? "") || (inside && /^\.\/?$/.test(words[1] ?? ""));
  }
  return false;
}

const checks = [
  /^npm(?:\.cmd)? (?:test|run (?:lint|test|typecheck|build|test:e2e))(?: |$)/,
  /^npx(?:\.cmd)? --no-install (?:vitest run|playwright test|tsc --noEmit|eslint)(?: |$)/,
  /^node harness\/(?:verify|feature-context|metrics)\.mjs(?: |$)/,
  /^node --test harness\/[\w*-]+\.test\.mjs(?: |$)/,
  /^git (?:status|diff|log|show|rev-parse|ls-files)(?: |$)/,
  /^(?:cd|ls|pwd|cat|head|tail|wc|rg|grep)(?: |$)/,
];
const checkWrites = /^(?:--fix|--ou|-o|--update|-u|--write|--pre|--allow-test-migrations|--init)/;

function checkOnly({ parts, open }) {
  const allowed = !open && parts.every(({ words, redirects, expands, substitutes }) => !expands && !substitutes
    && redirects.every(target => target === "/dev/null") && checks.some(check => check.test(words.join(" "))) && !words.some(word => checkWrites.test(word)));
  return allowed ? null : { decision: "deny", reason: "This agent only runs checks (lint, tests, typecheck, build, harness, git status/diff/log), without variables or substitutions. Report what is missing to the parent instead." };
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
  const parsed = parse(command);
  if (changesMigration(parsed, command, exists, String(input?.cwd ?? ""))) return denyMigration;
  if (checksOnly) return checkOnly(parsed);
  // `git`, any options (with a value), then the subcommand. The text is searched too, for a command inside `bash -c` or $( ).
  if (parsed.parts.some(({ words }) => /^(?:commit|push)$/.test(git(words)?.command ?? ""))
    || /(^|[\s;&|(])git(\s+-[^\s;&|]+(\s+[^-\s;&|][^\s;&|]*)?)*\s+(commit|push)(?![\w-])/.test(command)) {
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
