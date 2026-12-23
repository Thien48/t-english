#!/usr/bin/env node
// Release eval of the writing-correction skill (AI-008 V2). The pass rule is in the skill's evals/README.md.
// Usage: node harness/eval-writing-correction.mjs [plan|trigger|outcome|all] [hard]. Every mode except plan makes model calls.
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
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
const hard = process.argv[3] === "hard";
const cases = hard
  ? parseJsonl(readFileSync(path.join(root, ".agents/skills", name, "evals/outcome-hard.jsonl"), "utf8"), evalCaseSchema, "outcome-hard.jsonl")
  : loadSplit("development");
console.log(`plan: ${triggers.length} trigger calls, ${cases.length * 2} outcome calls, model ${model}, effort low`);
if (mode === "plan") process.exit(0);

const workspace = withSkill => {
  const folder = mkdtempSync(path.join(tmpdir(), "skill-eval-"));
  if (!withSkill) return folder;
  for (const home of [".claude", ".agents"]) cpSync(path.join(root, ".agents/skills", name), path.join(folder, home, "skills", name), { recursive: true, filter: source => !source.includes("evals") });
  for (const part of ["guardrails", "schemas"]) cpSync(path.join(fe, "src/server/ai", part), path.join(folder, "FE/src/server/ai", part), { recursive: true });
  symlinkSync(path.join(fe, "node_modules"), path.join(folder, "FE/node_modules"), "junction");
  writeFileSync(path.join(folder, "FE/package.json"), '{"type":"module"}');
  mkdirSync(path.join(folder, "tmp"));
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
  const child = spawn("claude", args, { cwd, stdio: ["pipe", "pipe", "pipe"], timeout: 240_000 });
  let out = "";
  child.stdout.on("data", chunk => { out += chunk; });
  child.stderr.resume();
  child.on("error", () => resolve({ events: [] }));
  child.on("close", () => resolve({ events: out.split("\n").flatMap(line => { try { return [JSON.parse(line)]; } catch { return []; } }) }));
  child.stdin.end(prompt);
});
const toolUses = events => events.filter(e => e.type === "assistant").flatMap(e => e.message.content).filter(c => c.type === "tool_use");
const loaded = events => toolUses(events).some(use => use.name === "Skill" && String(use.input?.skill).includes(name));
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
    const folder = workspace(true);
    const { events } = await ask(folder, item.prompt);
    remove(folder);
    const skills = events.find(e => e.type === "system" && e.subtype === "init")?.skills ?? [];
    return { id: item.id, expected: item.trigger, loaded: loaded(events), scored: Boolean(final(events)) && skills.includes(name), costUsd: final(events)?.total_cost_usd ?? 0 };
  });
  const scored = rows.filter(r => r.scored);
  const hit = scored.filter(r => r.expected && r.loaded).length;
  const summary = { scored: scored.length, of: rows.length, precision: hit / (scored.filter(r => r.loaded).length || 1), recall: hit / (scored.filter(r => r.expected).length || 1), costUsd: rows.reduce((s, r) => s + r.costUsd, 0) };
  save(`ai-008-trigger-${stamp}.json`, { model, summary, rows });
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
    save(`ai-008-outcome-${hard ? "hard-" : ""}${stamp}.json`, { model, summary, trace, arms });
    console.log(arm, JSON.stringify(summary[arm]), rows.filter(r => !r.pass).map(r => r.caseId).join(" "));
  }
}
