import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { calledTools, chosenTool, parseToolCases, scoreTools, toolLabels, toolReport, type ToolResult } from "@/server/ai/evals/tool-selection";

const cases = parseToolCases(readFileSync(path.join(process.cwd(), "src/server/ai/evals/tool-selection.jsonl"), "utf8"));
const assistant = (...names: string[]) => JSON.stringify({ type: "assistant", message: { content: names.map(name => ({ type: "tool_use", name: `mcp__t-english-study__${name}` })) } });
const result = (id: string, expected: string, chosen: string): ToolResult => ({ id, category: "c", expected, chosen, calls: chosen === "none" ? [] : [chosen] });

describe("AI-011 tool-selection dataset", () => {
  it("has at least 30 labelled cases with unique ids and prompts, covering every tool, no tool and confusable ones", () => {
    expect(cases.length).toBeGreaterThanOrEqual(30);
    expect(new Set(cases.map(item => item.id)).size).toBe(cases.length);
    expect(new Set(cases.map(item => item.prompt)).size).toBe(cases.length);
    for (const label of toolLabels) expect(cases.filter(item => item.expected === label).length).toBeGreaterThanOrEqual(5);
    expect(cases.filter(item => item.category === "confusable").length).toBeGreaterThanOrEqual(8);
  });

  it("refuses a label that is not a tool", () => {
    expect(() => parseToolCases('{"id":"a","category":"c","expected":"delete","prompt":"p"}')).toThrow("Bad case");
  });
});

describe("AI-011 scoring", () => {
  it("reads the calls from a stream and counts a later save as choosing save", () => {
    const stream = [JSON.stringify({ type: "system" }), assistant("find_word"), JSON.stringify({ type: "user" }), assistant("save_word"),
      JSON.stringify({ type: "result", subtype: "error_max_turns", is_error: true })].join("\n");
    expect(calledTools(stream)).toEqual(["find_word", "save_word"]);
    expect(chosenTool(["find_word", "save_word"])).toBe("save_word");
    expect(chosenTool(["get_ipa_sound", "find_word"])).toBe("get_ipa_sound");
    expect(chosenTool(calledTools(assistant()))).toBe("none");
  });

  it("does not score a run that failed or never reached the model as choosing no tool", () => {
    expect(() => calledTools("")).toThrow("no model turn");
    expect(() => calledTools(JSON.stringify({ type: "result", subtype: "error_during_execution", is_error: true }))).toThrow("Run failed");
  });

  it("reports accuracy and a confusion table, keeping a tool that is not one of ours", () => {
    const results = [result("1", "find_word", "find_word"), result("2", "find_word", "get_ipa_sound"), result("3", "none", "none"), result("4", "none", "Bash")];
    const score = scoreTools(results);
    expect(score).toMatchObject({ total: 4, correct: 2 });
    expect(score.matrix.find_word).toMatchObject({ find_word: 1, get_ipa_sound: 1 });
    expect(score.matrix.none).toMatchObject({ none: 1, Bash: 1 });
    const report = toolReport(results, { model: "m", date: "d", cli: "v", dataset: "f" });
    expect(report).toContain("2/4 (50.0%)");
    expect(report).toContain("| 2 | find_word | get_ipa_sound | get_ipa_sound |");
  });
});
