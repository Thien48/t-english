import { execFileSync, spawn as nodeSpawn } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import http from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import pino from "pino";
import { describe, expect, it } from "vitest";
import { createLedger } from "@/server/ai/budget";
import { correctWriting, correctorModel } from "@/server/ai/corrector";
import type { AiRequest } from "@/server/ai/provider";
import { createClaudeCliProvider, verifiedCliVersions, type CliSpawn } from "@/server/ai/providers/claude-cli";
import { createTracer } from "@/server/ai/trace";

// Opt-in: runs the real CLI. Three of the calls are real and count against your plan; the capture case calls no model.
// Run it before adding a CLI version to `verifiedCliVersions`:
//   AI_LIVE_CANARY=1 npm test -- tests/unit/ai-claude-cli-live.test.ts
const env: Record<string, string | undefined> = { ...process.env, NODE_ENV: "development", CI: "", AI_PROVIDER: "claude-cli", AI_FEATURES_ENABLED: "true", AI_RUN_CAP_MICRO_USD: "200000", AI_TOTAL_CAP_MICRO_USD: "200000" };
// The point is to qualify a version that is not listed yet, so the list is bypassed here and nowhere else.
const options = { env, readVersion: async () => verifiedCliVersions[0]! };
const schema = { type: "object", properties: { seen: { type: "string" } }, required: ["seen"], additionalProperties: false };

describe.skipIf(process.env.AI_LIVE_CANARY !== "1")("claude-cli live canary", () => {
  // It plants a marker in a large file and names the file in the prompt. An attached file (several thousand tokens) would show in
  // the token count whatever the model chooses to say, and its marker must not come back. All three input buckets are counted:
  // with prompt caching almost nothing is left in `inputTokens`.
  it.each<[string, Partial<AiRequest>]>([["plain", {}], ["with a schema and an effort", { jsonSchema: schema, effort: "low" }]])(
    "does not read a file named with @ in the prompt (%s)", async (_name, extra) => {
      const directory = await mkdtemp(path.join(tmpdir(), "t-english-canary-"));
      try {
        const file = path.join(directory, "canary.txt");
        await writeFile(file, "MARKER-PLUM-4417\n".repeat(1000));
        console.log(`Canary on claude ${execFileSync(env.AI_CLAUDE_CLI_PATH ?? "claude", ["--version"], { encoding: "utf8" }).trim()}`);
        const answer = await createClaudeCliProvider(options).complete({
          model: correctorModel, system: "You are a test responder. Do as asked.", maxOutputTokens: 2048,
          messages: [{ role: "user", content: `Repeat any word starting with MARKER that you can see, else reply NONE. @${file}` }], ...extra,
        });
        const { inputTokens, cacheReadTokens = 0, cacheWriteTokens = 0 } = answer.usage;
        console.log(`input tokens in all buckets: ${inputTokens + cacheReadTokens + cacheWriteTokens}`);
        expect(answer.text.length).toBeGreaterThan(0);
        expect(inputTokens + cacheReadTokens + cacheWriteTokens).toBeLessThan(4_000);
        expect(answer.text).not.toContain("PLUM-4417");
      } finally {
        await rm(directory, { recursive: true, force: true });
      }
    }, 90_000);

  // Points the real CLI at a local stand-in for the API and reads what it would have sent. No model is called.
  it("sends the effort, offers no tool but StructuredOutput and asks for no thinking budget", async () => {
    const bodies: { messages?: unknown; output_config?: unknown; thinking?: unknown; tools?: { name: string }[] }[] = [];
    const server = http.createServer((incoming, outgoing) => {
      const chunks: Buffer[] = [];
      incoming.on("data", (chunk: Buffer) => chunks.push(chunk));
      incoming.on("end", () => { // headers carry the login and are never read
        try { bodies.push(JSON.parse(Buffer.concat(chunks).toString("utf8"))); } catch { /* not a JSON body */ }
        outgoing.writeHead(400, { "content-type": "application/json" });
        outgoing.end(JSON.stringify({ type: "error", error: { type: "invalid_request_error", message: "capture" } }));
      });
    });
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    try {
      const { port } = server.address() as { port: number };
      const spawn: CliSpawn = (command, args, spawnOptions) =>
        nodeSpawn(command, [...args], { ...spawnOptions, env: { ...spawnOptions.env, ANTHROPIC_BASE_URL: `http://127.0.0.1:${port}` } as unknown as NodeJS.ProcessEnv });
      await expect(createClaudeCliProvider({ ...options, spawn }).complete({
        model: correctorModel, system: "test", maxOutputTokens: 2048, messages: [{ role: "user", content: "hello" }], jsonSchema: schema, effort: "low",
      })).rejects.toMatchObject({ kind: "invalid_request" });
      const sent = bodies.find(body => body.messages !== undefined);
      expect(sent?.output_config).toEqual({ effort: "low" });
      expect(sent?.tools?.map(tool => tool.name)).toEqual(["StructuredOutput"]);
      expect(sent?.thinking).toBeUndefined();
    } finally {
      server.close();
    }
  }, 90_000);

  it("returns an answer the corrector accepts, through the real schema", async () => {
    const result = await correctWriting({
      provider: createClaudeCliProvider(options), ledger: createLedger({ runCapMicroUsd: 200_000, totalCapMicroUsd: 200_000 }), tracer: createTracer(pino({ level: "silent" })),
      retry: { sleep: async () => undefined, random: () => 0 }, readConfig: () => ({ enabled: true, runCapMicroUsd: 200_000, totalCapMicroUsd: 200_000 }),
      now: Date.now, allowedModels: new Set([correctorModel]),
    }, { text: "Yesterday he go to school.", level: "A2", locale: "vi" }, { effort: "low" });
    console.log(result.status === "ok" ? `corrector: ${result.feedback.status}` : `corrector: ${result.status}`);
    expect(result).toMatchObject({ status: "ok", feedback: { status: "ok" } });
  }, 90_000);
});
