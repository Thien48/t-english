// @vitest-environment node
import { execFile, execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { calledTools, chosenTool, parseToolCases, toolReport, type ToolCase, type ToolResult } from "@/server/ai/evals/tool-selection";

// Opt-in V2 of AI-011: one real `claude -p` run per case, on this machine's Claude login.
//   AI_TOOL_EVAL=1 npm test -- tests/unit/ai-tool-selection-live.test.ts
const model = "claude-sonnet-5-6";
const dataset = "FE/src/server/ai/evals/tool-selection.jsonl";
const system = "You help a learner who is studying English in T-English. Answer briefly. Use a tool only when it helps with what they asked.";

describe.skipIf(process.env.AI_TOOL_EVAL !== "1")("AI-011 live tool selection", () => {
  it("runs every case and writes the report", async () => {
    const root = process.cwd();
    const cases = parseToolCases(await readFile(path.join(root, "src/server/ai/evals/tool-selection.jsonl"), "utf8"));
    // An empty directory, so no CLAUDE.md or project file reaches the model.
    const cwd = await mkdtemp(path.join(tmpdir(), "t-english-tool-eval-"));
    const config = path.join(cwd, "mcp.json");
    await writeFile(config, JSON.stringify({ mcpServers: { "t-english-study": { command: process.execPath, args: [path.join(root, "scripts/study-mcp.mjs")], env: { STUDY_MCP_DATA_DIR: cwd, STUDY_MCP_ALLOW_WRITE: "0" } } } }));
    const env = { HOME: process.env.HOME, PATH: process.env.PATH, USER: process.env.USER, TMPDIR: process.env.TMPDIR, LANG: process.env.LANG,
      CLAUDE_CODE_DISABLE_ATTACHMENTS: "1", CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1" } as unknown as NodeJS.ProcessEnv;
    const args = ["--print", "--model", model, "--system-prompt", system, "--output-format", "stream-json", "--verbose", "--max-turns", "3",
      "--mcp-config", config, "--strict-mcp-config", "--tools", "", "--allowedTools", "mcp__t-english-study__find_word,mcp__t-english-study__get_ipa_sound,mcp__t-english-study__save_word",
      "--disable-slash-commands", "--no-session-persistence", "--setting-sources", "", "--effort", "low", "--max-budget-usd", "0.10"];
    const ask = (item: ToolCase) => new Promise<ToolResult>((resolve, reject) => {
      const child = execFile("claude", args, { cwd, env, timeout: 90_000, maxBuffer: 5_000_000 }, (error, stdout) => {
        try {
          const calls = calledTools(stdout);
          resolve({ id: item.id, category: item.category, expected: item.expected, chosen: chosenTool(calls), calls });
        } catch (parseError) { reject(new Error(`${item.id}: ${(error ?? parseError as Error).message}`)); }
      });
      child.stdin?.end(item.prompt);
    });
    try {
      const results: ToolResult[] = [];
      for (const item of cases) {
        results.push(await ask(item));
        console.log(`${item.id} expected=${item.expected} calls=${results.at(-1)!.calls.join(",") || "none"}`);
      }
      const cli = execFileSync("claude", ["--version"], { encoding: "utf8" }).trim();
      const report = toolReport(results, { model, date: new Date().toISOString().slice(0, 10), cli, dataset });
      await writeFile(path.join(root, "../docs/reviews/ai-011-tool-selection.md"), report);
      console.log(report);
      expect(results).toHaveLength(cases.length);
    } finally {
      await rm(cwd, { recursive: true, force: true });
    }
  }, 1_800_000);
});
