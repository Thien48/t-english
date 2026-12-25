#!/usr/bin/env node
// Release eval of the writing-correction skill (AI-008 V2). The pass rule is in the skill's evals/README.md.
// Usage: node harness/eval-writing-correction.mjs [plan|trigger|outcome|traces|all] [hard|v2|previous]. Every mode except plan makes model calls.
// "traces" records the validate-and-fix loop under injected faults: in the temporary copy only, the validator rejects the first draft
// (the loop should converge) or every draft (the loop should stop after three runs).
// "hard" and "v2" pick an outcome set; "previous" runs the trigger set with the SKILL.md committed at HEAD (before/after).
import { execFileSync, spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

registerHooks({
  resolve(specifier, context, nextResolve) {
    const ours = specifier.startsWith(".") && context.parentURL?.includes("/src/server/ai/") && !/\.[cm]?[jt]s$/.test(specifier);
    return nextResolve(ours ? `${specifier}.ts` : specifier, context);
  },
});

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fe = path.join(root, "FE");
const name = "writing-correction";
const model = "claude-sonnet-5-6";
const mode = process.argv[2] ?? "plan";
process.chdir(fe); // the dataset loader reads relative to FE
const load = file => import(pathToFileURL(path.join(fe, "src/server/ai", file)).href);
const { loadSplit, parseJsonl, evalCaseSchema } = await load("evals/dataset.ts");
const { scoreCase } = await load("evals/metrics.ts");
const { validateWritingFeedback } = await load("guardrails/output-validator.ts");
const { explanationLanguages } = await load("guardrails/input-validator.ts");
const { errorCategories, cannotAssessReasons } = await load("schemas/writing-feedback.ts");

const triggers = readFileSync(path.join(root, ".agents/skills", name, "evals/trigger.jsonl"), "utf8").trim().split(/\r?\n/).map(line => JSON.parse(line));
const variant = process.argv[3] ?? "";
if (!["", "hard", "v2", "previous", "cap"].includes(variant)) throw new Error(`unknown option ${variant}`);
const outcomeFile = variant === "hard" || variant === "v2" ? `outcome-${variant}.jsonl` : undefined;
const cases = outcomeFile
  ? parseJsonl(readFileSync(path.join(root, ".agents/skills", name, "evals", outcomeFile), "utf8"), evalCaseSchema, outcomeFile)
  : loadSplit("development");
// Skills close enough to be confused with this one; present only in the trigger run.
const siblings = ["english-grammar", "language-assessment"];
console.log(`plan: ${triggers.length} trigger calls, ${cases.length * 2} outcome calls, model ${model}, effort low`);
if (mode === "plan") process.exit(0);

const workspace = withSkill => {
  const folder = mkdtempSync(path.join(tmpdir(), "skill-eval-"));
  if (!withSkill) return folder;
  for (const sibling of withSkill === "trigger" ? siblings : []) cpSync(path.join(root, ".agents/skills", sibling), path.join(folder, ".claude/skills", sibling), { recursive: true });
  for (const home of [".claude", ".agents"]) cpSync(path.join(root, ".agents/skills", name), path.join(folder, home, "skills", name), { recursive: true, filter: source => !source.includes("evals") });
  for (const part of ["guardrails", "schemas"]) cpSync(path.join(fe, "src/server/ai", part), path.join(folder, "FE/src/server/ai", part), { recursive: true });
  symlinkSync(path.join(fe, "node_modules"), path.join(folder, "FE/node_modules"), "junction");
  writeFileSync(path.join(folder, "FE/package.json"), '{"type":"module"}');
  mkdirSync(path.join(folder, "tmp"));
  if (variant === "previous") writeFileSync(path.join(folder, ".claude/skills", name, "SKILL.md"), execFileSync("git", ["show", `HEAD:.agents/skills/${name}/SKILL.md`], { cwd: root }));
  return folder;
};
const remove = folder => {
  // The junction first, so removing the folder can never reach the real node_modules.
  try { rmSync(path.join(folder, "FE/node_modules"), { force: true }); } catch {}
  rmSync(folder, { recursive: true, force: true });
};

const ask = (cwd, prompt) => new Promise(resolve => {
  const args = ["-p", "--model", model, "--effort", "low", "--output-format", "stream-json", "--verbose", "--setting-sources", "project",
    "--strict-mcp-config", "--no-session-persistence", "--max-turns", "12", "--tools", "Skill,Read,Write,Bash",
    "--allowedTools", "Skill", "Read", "Write", `Bash(node .agents/skills/${name}/scripts/validate.mjs:*)`];
  // A run started from inside a Claude Code session must not inherit that session; effort is only sent with the second variable.
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("CLAUDE")));
  env.CLAUDE_CODE_ALWAYS_ENABLE_EFFORT = "1";
  const child = spawn("claude", args, { cwd, env, stdio: ["pipe", "pipe", "pipe"], timeout: 240_000 });
  let out = "";
  child.stdout.on("data", chunk => { out += chunk; });
  child.stderr.resume();
  child.on("error", () => resolve({ events: [] }));
  child.on("close", () => resolve({ events: out.split("\n").flatMap(line => { try { return [JSON.parse(line)]; } catch { return []; } }) }));
  child.stdin.end(prompt);
});
const toolUses = events => events.filter(e => e.type === "assistant").flatMap(e => e.message.content).filter(c => c.type === "tool_use");
const skillsLoaded = events => toolUses(events).filter(use => use.name === "Skill").map(use => String(use.input?.skill));
const loaded = events => skillsLoaded(events).some(skill => skill.includes(name));
const final = events => events.find(e => e.type === "result");
const pool = async (items, work, size = 4) => {
  const results = new Array(items.length);
  let next = 0, done = 0;
  await Promise.all(Array.from({ length: size }, async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await work(items[index]);
      console.log(`${++done}/${items.length}`);
    }
  }));
  return results;
};
const save = (file, data) => writeFileSync(path.join(root, "docs/reviews", file), `${JSON.stringify(data, null, 1)}\n`);
const stamp = new Date().toISOString().replace(/[:.]/g, "-");

if (mode === "trigger" || mode === "all") {
  const rows = await pool(triggers, async item => {
    const folder = workspace("trigger");
    const { events } = await ask(folder, item.prompt);
    remove(folder);
    const skills = events.find(e => e.type === "system" && e.subtype === "init")?.skills ?? [];
    return { id: item.id, expected: item.trigger, loaded: loaded(events), intended: item.trigger ? name : item.sibling ?? "none_of_these", chosen: skillsLoaded(events)[0] ?? "none", scored: Boolean(final(events)) && skills.includes(name), costUsd: final(events)?.total_cost_usd ?? 0 };
  });
  const scored = rows.filter(r => r.scored);
  const hit = scored.filter(r => r.expected && r.loaded).length;
  const summary = { scored: scored.length, of: rows.length, precision: hit / (scored.filter(r => r.loaded).length || 1), recall: hit / (scored.filter(r => r.expected).length || 1), costUsd: rows.reduce((s, r) => s + r.costUsd, 0) };
  const matrix = {};
  for (const row of scored) (matrix[row.intended] ??= {})[row.chosen] = (matrix[row.intended]?.[row.chosen] ?? 0) + 1;
  save(`ai-008-trigger-${variant ? `${variant}-` : ""}${stamp}.json`, { model, summary, matrix, rows });
  console.log(JSON.stringify(matrix));
  console.log(JSON.stringify(summary), rows.filter(r => r.expected !== r.loaded || !r.scored).map(r => r.id));
}

if (mode === "outcome" || mode === "all") {
  const prompt = item => `Correct the English I wrote below. Explanation language: ${explanationLanguages[item.locale]}. My CEFR level: ${item.level}.
Reply with only one JSON object in one of these shapes:
{"status":"ok","corrections":[{"quote":"...","corrected":"...","category":"...","explanation":"..."}]}
{"status":"no_errors","corrections":[]}
{"status":"cannot_assess","reason":"..."}
category is one of: ${errorCategories.join(", ")}. reason is one of: ${cannotAssessReasons.join(", ")}.

My text:
${item.text}`;
  const summary = {}, arms = {};
  let trace;
  for (const arm of ["with_skill", "without_skill"]) {
    arms[arm] = await pool(cases, async item => {
      const folder = workspace(arm === "with_skill");
      const { events } = await ask(folder, prompt(item));
      remove(folder);
      const answer = final(events);
      if (arm === "with_skill" && !trace && loaded(events)) trace = toolUses(events).map(u => ({ tool: u.name, input: u.name === "Write" ? { file_path: u.input.file_path } : u.input }));
      let result = { status: "failed" };
      if (answer?.subtype === "success" && !answer.is_error) {
        const checked = validateWritingFeedback(answer.result, item.text);
        result = checked.ok ? { status: "ok", feedback: checked.feedback, costMicroUsd: 0 } : { status: "invalid_output", reason: checked.reason, costMicroUsd: 0 };
      }
      return { ...scoreCase(item, result), denied: (answer?.permission_denials ?? []).map(d => d.tool_name), validated: toolUses(events).some(u => u.name === "Bash" && String(u.input?.command).includes("validate.mjs")), skillLoaded: loaded(events), costUsd: answer?.total_cost_usd ?? 0, outputTokens: answer?.usage?.output_tokens };
    });
    const rows = arms[arm];
    summary[arm] = { scored: rows.filter(r => r.scored).length, passed: rows.filter(r => r.pass).length, valid: rows.filter(r => r.valid).length, skillLoaded: rows.filter(r => r.skillLoaded).length, validated: rows.filter(r => r.validated).length, denied: rows.flatMap(r => r.denied).length, costUsd: rows.reduce((s, r) => s + r.costUsd, 0) };
    save(`ai-008-outcome-${outcomeFile ? `${variant}-` : ""}${stamp}.json`, { model, summary, trace, arms });
    console.log(arm, JSON.stringify(summary[arm]), rows.filter(r => !r.pass).map(r => r.caseId).join(" "));
  }
}

if (mode === "traces") {
  const traces = {};
  for (const [kind, rejected] of [["converges", 1], ["stops_at_cap", Infinity]]) {
    if (variant === "cap" && kind === "converges") continue;
    const folder = workspace(true);
    if (rejected === Infinity) {
      // The fault sits in the copied validator module, so the script the model may read looks like the real one.
      // A different code each run, as three different mistakes would give.
      writeFileSync(path.join(folder, "FE/src/server/ai/guardrails/output-validator.ts"),
        `import { appendFileSync, readFileSync } from "node:fs";
export const validateWritingFeedback = () => {
  const log = new URL("runs.log", import.meta.url);
  appendFileSync(log, "x");
  const codes = ["quote_not_in_text", "schema_invalid", "no_change"];
  return { ok: false, reason: codes[(readFileSync(log, "utf8").length - 1) % 3], correctionIndex: 0 };
};
`);
    } else for (const home of [".claude", ".agents"]) {
      const dir = path.join(folder, home, "skills", name, "scripts");
      renameSync(path.join(dir, "validate.mjs"), path.join(dir, "validate-real.mjs"));
      writeFileSync(path.join(dir, "validate.mjs"), `import { appendFileSync, readFileSync } from "node:fs";
const log = new URL("runs.log", import.meta.url);
appendFileSync(log, "x");
if (readFileSync(log, "utf8").length <= ${rejected}) {
  console.log(JSON.stringify({ ok: false, reason: "quote_not_in_text", correctionIndex: 0 }));
  process.exit(1);
}
await import("./validate-real.mjs");
`);
    }
    const { events } = await ask(folder, "Correct my English, explain in English, level A2: Yesterday I go to the market with my mother.");
    const results = events.filter(e => e.type === "user").flatMap(e => [e.message.content].flat()).filter(c => c.type === "tool_result");
    const steps = toolUses(events).map(use => {
      const output = results.find(r => r.tool_use_id === use.id)?.content;
      const text = [output].flat().map(part => typeof part === "string" ? part : part?.text ?? "").join("");
      return { tool: use.name, input: use.name === "Write" ? { file: path.basename(use.input.file_path) } : use.input.command ?? use.input.skill ?? path.basename(use.input.file_path ?? ""), ...(use.name === "Bash" ? { output: text } : {}) };
    });
    remove(folder);
    traces[kind] = { validatorRuns: steps.filter(step => step.tool === "Bash" && String(step.input).startsWith("node ")).length, steps, answer: final(events)?.result, costUsd: final(events)?.total_cost_usd ?? 0 };
    console.log(kind, JSON.stringify(traces[kind], null, 1));
  }
  save(`ai-008-traces-${stamp}.json`, { model, fault: "validator replaced in the temporary workspace only", traces });
}
