import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createStudyTools, maxSavedWords, studyToolDefinitions, type StudyWord } from "@/server/ai/tools/study-tools";

const words: StudyWord[] = [
  ...["cat", "catalog", "catch", "category", "cater", "cathedral", "cattle"].map(word => ({ word, pos: "n", cefr: word === "cat" ? "A1" : "B1", vi: `nghĩa ${word}` })),
  { word: "cat", pos: "n", cefr: "A1", vi: "trùng" },
];
const sounds = [{ symbol: "/iː/", examples: ["see"], guide: "dài" }, { symbol: "/e/ or /ɛ/", examples: ["bed"], guide: "vừa" }];
let directory: string;
let storeFile: string;
beforeEach(() => { directory = mkdtempSync(path.join(tmpdir(), "study-tools-")); storeFile = path.join(directory, "saved-words.json"); });
afterEach(() => rmSync(directory, { recursive: true, force: true }));

const tools = (allowWrite = false) => createStudyTools({ words, sounds, storeFile, allowWrite });
const json = (outcome: { isError: boolean; text: string }) => { expect(outcome.isError, outcome.text).toBe(false); return JSON.parse(outcome.text); };
const key = "key-00000001";

describe("study tool definitions", () => {
  it("are three typed tools that refuse unknown arguments", () => {
    expect(studyToolDefinitions.map(tool => tool.name)).toEqual(["find_word", "get_ipa_sound", "save_word"]);
    for (const tool of studyToolDefinitions) {
      expect(tool.inputSchema).toMatchObject({ type: "object", additionalProperties: false });
      expect(tool.description.length).toBeGreaterThan(50);
    }
  });
});

describe("find_word", () => {
  it("pages through matches, exact word first and without duplicates", () => {
    const first = json(tools().call("find_word", { query: "  CAT " }));
    expect(first).toMatchObject({ total: 7, next_cursor: "5" });
    expect(first.words).toHaveLength(5);
    expect(first.words[0]).toMatchObject({ word: "cat", meaning_vi: "nghĩa cat" });
    expect(json(tools().call("find_word", { query: "cat", cursor: "5" }))).toMatchObject({ next_cursor: null, words: [expect.anything(), expect.anything()] });
  });
  it("filters by level", () => expect(json(tools().call("find_word", { query: "cat", cefr: "A1" })).total).toBe(1));
  it.each([
    [{}, "query"], [{ query: "" }, "query"], [{ query: "a".repeat(81) }, "query"], [{ query: "cat", limit: 11 }, "limit"],
    [{ query: "cat", cursor: "-1" }, "cursor"], [{ query: "cat", path: "/etc/passwd" }, "allowed: query, cefr, cursor, limit"], [{ query: "zzz" }, "shorten the query"],
  ])("says how to fix %j", (args, hint) => {
    const outcome = tools().call("find_word", args);
    expect(outcome.isError).toBe(true);
    expect(outcome.text).toContain(hint);
  });
});

describe("get_ipa_sound", () => {
  it.each(["/iː/", "iː"])("accepts %s", symbol => expect(json(tools().call("get_ipa_sound", { symbol })).examples).toEqual(["see"]));
  it("treats the IPA letter ɡ as g", () => {
    const outcome = createStudyTools({ words, sounds: [{ symbol: "/g/", examples: ["go"], guide: "bật" }], storeFile, allowWrite: false }).call("get_ipa_sound", { symbol: "ɡ" });
    expect(json(outcome).symbol).toBe("/g/");
  });
  it("accepts either spelling of a shared lesson", () => expect(json(tools().call("get_ipa_sound", { symbol: "ɛ" })).symbol).toBe("/e/ or /ɛ/"));
  it("lists the valid symbols for an unknown one", () => expect(tools().call("get_ipa_sound", { symbol: "/x/" }).text).toContain("/iː/, /e/ or /ɛ/"));
});

describe("save_word", () => {
  const stored = () => JSON.parse(readFileSync(storeFile, "utf8"));
  it("is refused while writing is off and writes nothing", () => {
    const outcome = tools().call("save_word", { word: "cat", idempotency_key: key });
    expect(outcome).toMatchObject({ isError: true, text: expect.stringContaining("Saving is turned off") });
    expect(existsSync(storeFile)).toBe(false);
  });
  it("cannot be turned on by an argument", () => {
    expect(tools().call("save_word", { word: "cat", idempotency_key: key, allowWrite: true }).isError).toBe(true);
    expect(existsSync(storeFile)).toBe(false);
  });
  it("saves once and answers a retry with the first result", () => {
    expect(json(tools(true).call("save_word", { word: "Cat", idempotency_key: key }))).toEqual({ status: "saved", word: "cat", repeated: false });
    expect(json(tools(true).call("save_word", { word: "cat", idempotency_key: key }))).toEqual({ status: "saved", word: "cat", repeated: true });
    expect(json(tools(true).call("save_word", { word: "cat", idempotency_key: "key-00000002" })).status).toBe("already_saved");
    expect(stored().words).toEqual(["cat"]);
  });
  it("refuses a reused key with another word, an unknown word, a bad key and a full list", () => {
    tools(true).call("save_word", { word: "cat", idempotency_key: key });
    expect(tools(true).call("save_word", { word: "catch", idempotency_key: key }).text).toContain("another word");
    expect(tools(true).call("save_word", { word: "../secret", idempotency_key: "key-00000003" }).text).toContain("not in the word lists");
    expect(tools(true).call("save_word", { word: "cat", idempotency_key: "x y" }).isError).toBe(true);
    writeFileSync(storeFile, JSON.stringify({ words: Array.from({ length: maxSavedWords }, (_, index) => `w${index}`), keys: [] }));
    expect(tools(true).call("save_word", { word: "catch", idempotency_key: "key-00000004" }).text).toContain("full");
  });
  it("leaves a damaged file alone and does not leak its path", () => {
    writeFileSync(storeFile, "not json");
    const outcome = tools(true).call("save_word", { word: "cat", idempotency_key: key });
    expect(outcome.text).toContain("damaged");
    expect(outcome.text).not.toContain(directory);
    expect(readFileSync(storeFile, "utf8")).toBe("not json");
  });
});

it("refuses an unknown tool, including object prototype names", () => {
  for (const name of ["delete_everything", "constructor", "__proto__"]) expect(tools().call(name, {}).text).toContain("Unknown tool");
});

describe("MCP server over stdio", () => {
  const connect = async (allowWrite: string) => {
    const client = new Client({ name: "test", version: "1.0.0" });
    await client.connect(new StdioClientTransport({
      command: process.execPath, args: [path.resolve("scripts/study-mcp.mjs")], stderr: "ignore",
      env: { STUDY_MCP_DATA_DIR: directory, STUDY_MCP_ALLOW_WRITE: allowWrite },
    }));
    return client;
  };
  const save = (client: Client) => client.callTool({ name: "save_word", arguments: { word: "you", idempotency_key: key } });

  it("lists the tools, reads real data and denies writing by default", async () => {
    const client = await connect("0");
    try {
      expect((await client.listTools()).tools.map(tool => tool.name)).toEqual(["find_word", "get_ipa_sound", "save_word"]);
      expect(await client.callTool({ name: "find_word", arguments: { query: "you" } })).toMatchObject({ isError: false });
      expect(await client.callTool({ name: "get_ipa_sound", arguments: { symbol: "/iː/" } })).toMatchObject({ isError: false });
      expect(await save(client)).toMatchObject({ isError: true });
      expect(existsSync(storeFile)).toBe(false);
    } finally { await client.close(); }
  }, 30_000);
  it("writes only when the operator turned it on", async () => {
    const client = await connect("1");
    try {
      expect(await save(client)).toMatchObject({ isError: false });
      expect(existsSync(storeFile)).toBe(true);
    } finally { await client.close(); }
  }, 30_000);
});
