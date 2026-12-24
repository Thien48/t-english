// @vitest-environment node
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import pino from "pino";
import { describe, expect, it, vi } from "vitest";
import { ipaLessonGroups } from "@/features/ipa/lab-catalog";
import { createLedger } from "@/server/ai/budget";
import { createAnthropicApiProvider } from "@/server/ai/providers/anthropic-api";
import { runToolLoop } from "@/server/ai/tool-loop";
import { createStudyTools, type StudyWord } from "@/server/ai/tools/study-tools";
import { createTracer } from "@/server/ai/trace";

// V2 of AI-010. The live case is opt-in: real, billed calls to the Messages API (cap 0.20 USD). It writes every request body and
// the result to docs/reviews/ai-010-live-run.json, which is the evidence. The rehearsal runs the same path on a stubbed API.
//   AI_LIVE_TOOL_LOOP=1 ANTHROPIC_API_KEY=... npm test -- tests/unit/ai-tool-loop-live.test.ts
const model = "claude-sonnet-5-6";

type SentRequest = { tool_choice?: { type: string }; tools?: { name: string; strict?: boolean }[]; messages: unknown[] };

const run = async (apiKey: string, send: typeof fetch) => {
  const directory = await mkdtemp(path.join(tmpdir(), "t-english-live-loop-"));
  try {
    const data = JSON.parse(await readFile(path.join(process.cwd(), "src/features/word-sets/data/b2.json"), "utf8")) as { topics: { sets: { words: StudyWord[] }[] }[] };
    const tools = createStudyTools({
      words: data.topics.flatMap(topic => topic.sets.flatMap(set => set.words)),
      sounds: ipaLessonGroups.flatMap(group => group.lessons), storeFile: path.join(directory, "saved.json"), allowWrite: false,
    });
    // Only the body is kept: the headers carry the key and are never read.
    const requests: SentRequest[] = [];
    const recording: typeof fetch = (input, init) => {
      requests.push(JSON.parse(String(init?.body)) as SentRequest);
      return send(input, init);
    };
    const cap = 200_000;
    const result = await runToolLoop({
      provider: createAnthropicApiProvider({ apiKey, fetch: recording }),
      ledger: createLedger({ runCapMicroUsd: cap, totalCapMicroUsd: cap }), tracer: createTracer(pino({ level: "silent" })),
      retry: { sleep: ms => new Promise(resolve => setTimeout(resolve, ms)), random: Math.random },
      readConfig: () => ({ enabled: true, runCapMicroUsd: cap, totalCapMicroUsd: cap }), now: Date.now, allowedModels: new Set([model]),
    }, tools, {
      model, maxOutputTokens: 2048, effort: "low", system: "You help an English learner. Use the tools for facts about words and sounds.",
      prompt: "Look up the word 'improve', explain how to pronounce /iː/, then save 'improve' to my list.",
    }, { traceId: "live-tool-loop", feature: "tool-loop-live" });
    const record = JSON.stringify({ date: new Date().toISOString(), model, requests, result }, (key, value: unknown) => (key === "signature" ? "[omitted]" : value), 2);
    return { requests, result, record };
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
};

describe("AI-010 live run", () => {
  it("rehearsal: records each request body and the result, never the key", async () => {
    const reply = (stop_reason: string, content: unknown[]) => new Response(JSON.stringify({
      id: "msg", type: "message", role: "assistant", model, stop_reason, stop_sequence: null, content, usage: { input_tokens: 10, output_tokens: 5 },
    }), { headers: { "content-type": "application/json" } });
    const send = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(reply("tool_use", [{ type: "tool_use", id: "toolu_1", name: "find_word", input: { query: "improve" } }]))
      .mockResolvedValueOnce(reply("end_turn", [{ type: "text", text: "Done." }]));
    const { requests, result, record } = await run("rehearsal-key", send);
    expect(result).toMatchObject({ status: "ok", turns: 2 });
    expect(requests.map(request => request.tool_choice?.type)).toEqual(["auto", "auto"]);
    expect(requests[0]!.tools?.map(tool => tool.strict)).toEqual([true, true, true]);
    expect(requests[1]!.messages).toHaveLength(3);
    expect(record).toContain("\"tool_use_id\": \"toolu_1\"");
    expect(record).not.toContain("rehearsal-key");
  });

  it.skipIf(process.env.AI_LIVE_TOOL_LOOP !== "1")("looks up a word and a sound, then answers", async () => {
    vi.unstubAllGlobals(); // setup.ts replaces fetch with one that always fails; this case needs the real one
    const { result, record } = await run(process.env.ANTHROPIC_API_KEY ?? "", globalThis.fetch.bind(globalThis));
    // Written before the assertion, so a failed run (already paid for) still leaves its record.
    await writeFile(path.join(process.cwd(), "../docs/reviews/ai-010-live-run.json"), `${record}\n`);
    console.log(record);
    expect(result.status).toBe("ok");
  }, 120_000);
});
