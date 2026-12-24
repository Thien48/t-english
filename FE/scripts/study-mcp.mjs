// Local stdio MCP server for the T-English study tools (AI-009, docs/decisions/0011). Node 22.18+ runs the imported .ts files.
// stdout carries the protocol only: log to stderr, and never log arguments or results.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { ipaLessonGroups } from "../src/features/ipa/lab-catalog.ts";
import { createStudyTools } from "../src/server/ai/tools/study-tools.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const words = ["a1", "a2", "b1", "b2", "c1", "c2", "toeic"].flatMap(level =>
  JSON.parse(readFileSync(path.join(root, "src/features/word-sets/data", `${level}.json`), "utf8"))
    .topics.flatMap(topic => topic.sets.flatMap(set => set.words)));
const tools = createStudyTools({
  words,
  sounds: ipaLessonGroups.flatMap(group => group.lessons),
  storeFile: path.join(process.env.STUDY_MCP_DATA_DIR || path.join(root, ".study-mcp"), "saved-words.json"),
  allowWrite: process.env.STUDY_MCP_ALLOW_WRITE === "1",
});

const server = new Server({ name: "t-english-study", version: "1.0.0" }, { capabilities: { tools: {} } });
server.setRequestHandler(ListToolsRequestSchema, () => ({
  tools: tools.definitions.map(tool => ({ ...tool, annotations: { readOnlyHint: tool.name !== "save_word", openWorldHint: false } })),
}));
server.setRequestHandler(CallToolRequestSchema, request => {
  const outcome = tools.call(request.params.name, request.params.arguments);
  const known = tools.definitions.some(tool => tool.name === request.params.name);
  console.error(`study-mcp: ${known ? request.params.name : "unknown_tool"} ${outcome.isError ? "error" : "ok"}`);
  return { content: [{ type: "text", text: outcome.text }], isError: outcome.isError };
});
await server.connect(new StdioServerTransport());
