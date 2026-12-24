// @vitest-environment node
// Opt-in side experiment: the v1/v2 comparison on a smaller non-Anthropic model through `codex exec`. Eval only, the app never
// uses it. It says whether the few-shot examples help a weaker model; it does not replace the Sonnet result.
// Settings: AI_CODEX_MODEL, AI_CODEX_EFFORT, AI_CODEX_SPLIT, AI_CODEX_VERSIONS.
//   AI_CODEX_EVAL=smoke|1 AI_CODEX_PATH=/abs/codex npm test -- tests/unit/ai-eval-codex.test.ts
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import pino from "pino";
import { describe, expect, it } from "vitest";
import { createLedger } from "@/server/ai/budget";
import type { AiCallDependencies } from "@/server/ai/call";
import { correctorModel } from "@/server/ai/corrector";
import { comparePrompts, type CompareReport } from "@/server/ai/evals/compare";
import { evalSplits } from "@/server/ai/evals/dataset";
import { AiProviderError, type AiProvider, type AiRequest, type AiResponse } from "@/server/ai/provider";
import { createTracer } from "@/server/ai/trace";

const mode = process.env.AI_CODEX_EVAL;
const model = process.env.AI_CODEX_MODEL ?? "gpt-5.6-luna";
const effort = process.env.AI_CODEX_EFFORT ?? "low";
const split = evalSplits.find(known => known === process.env.AI_CODEX_SPLIT) ?? "holdout";
const versions = (process.env.AI_CODEX_VERSIONS ?? "1,2").split(",").map(Number);

// Learner text reaches an agent program, so it gets an empty directory, a read-only sandbox, no shell and no web.
const complete = async (request: AiRequest, signal?: AbortSignal): Promise<AiResponse> => {
  const cwd = await mkdtemp(path.join(tmpdir(), "t-english-codex-"));
  try {
    // No --output-schema: OpenAI's strict mode refuses the corrector's schema (`corrections` is optional), so the prompt's output
    // contract and the app's validator are what hold the shape.
    const answer = path.join(cwd, "answer.txt");
    const args = ["exec", "--model", model, "--effort", effort, "--sandbox", "read-only", "--disable", "shell_tool", "--web-search", "disabled",
      "--skip-git-repo-check", "--ephemeral", "--ignore-user-config", "--ignore-rules", "--json", "--output-last-message", answer];
    // `codex exec` takes no system prompt, so the system text is put in front of the user turn.
    const input = `${request.system ?? ""}\n\n${String(request.messages[0]?.content)}`;
    const stdout = await new Promise<string>((resolve, reject) => {
      const child = spawn(process.env.AI_CODEX_PATH ?? "codex", [...args, "-"], { cwd, shell: false, signal });
      let out = "";
      child.stdout.on("data", chunk => { out += String(chunk); });
      child.stderr.on("data", () => undefined);
      child.on("error", () => reject(new AiProviderError("unknown")));
      child.on("close", () => resolve(out));
      child.stdin.end(input);
    });
    const events = stdout.split("\n").flatMap(line => { try { return [JSON.parse(line) as { type?: string; usage?: Record<string, number>; message?: string; error?: unknown }]; } catch { return []; } });
    const usage = events.find(event => event.type === "turn.completed")?.usage;
    if (!usage) {
      if (mode === "smoke") console.log(JSON.stringify(events.filter(event => event.type === "error" || event.type === "turn.failed")).slice(0, 1500));
      throw new AiProviderError("unknown");
    }
    const cached = usage.cached_input_tokens ?? 0;
    return { text: await readFile(answer, "utf8"), stopReason: "end_turn", usage: { inputTokens: (usage.input_tokens ?? 0) - cached, cacheReadTokens: cached, outputTokens: usage.output_tokens ?? 0 } };
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
};

const provider: AiProvider = { name: "codex-exec", complete };
// The ledger prices by the corrector's model name, so its cost figures mean nothing here and are not reported as real.
const cap = 10_000_000;
const deps: AiCallDependencies = {
  provider, ledger: createLedger({ runCapMicroUsd: cap, totalCapMicroUsd: cap }), tracer: createTracer(pino({ level: "silent" })),
  retry: { sleep: ms => new Promise(resolve => setTimeout(resolve, ms)), random: Math.random },
  readConfig: () => ({ enabled: true, runCapMicroUsd: cap, totalCapMicroUsd: cap }), now: Date.now, allowedModels: new Set([correctorModel]),
};

describe("codex eval", () => {
  it.runIf(mode === "smoke")("answers one corrector request", async () => {
    const { correctWriting } = await import("@/server/ai/corrector");
    const result = await correctWriting(deps, { text: "Yesterday I go to school.", level: "A2", locale: "vi" });
    console.log(JSON.stringify(result));
    expect(result.status).toBe("ok");
  }, 120_000);

  it.runIf(mode === "1")("compares the prompt versions and writes the report", async () => {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const file = path.join(process.cwd(), "..", "docs", "reviews", `prompt-eval-${split}-${model}-${effort}-v${versions.join("-v")}-${stamp}.md`);
    const save = ({ report, complete: done }: CompareReport) => writeFileSync(file,
      `# Corrector eval: ${split}, ${model}\n\n${new Date().toISOString()}, ${model} through codex exec, effort ${effort}, 3 runs per case, no response schema (OpenAI refuses it). System and user text are sent as one prompt. The "effort" in the table is the corrector's own setting, not used here; cost figures are priced as ${correctorModel} and mean nothing.${done ? "" : " **Incomplete: do not compare.**"}\n\n${report.split("\n\n")[0]}\n\n\`\`\`text\n${report.split("\n\n").slice(1).join("\n\n")}\n\`\`\`\n`);
    const result = await comparePrompts(deps, { split, runs: 3, versions, variants: [{ structured: false }] }, save);
    save(result);
    console.log(result.report);
    expect(result.complete, "some calls got no answer; see the report").toBe(true);
  }, 3 * 60 * 60_000);
});
