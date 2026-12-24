import { studyToolDefinitions } from "../tools/study-tools";

// Tool-selection eval (AI-011): which study tool the model reaches for. The scoring rule was fixed before the first live run.
export const noTool = "none";
export const toolLabels: readonly string[] = [...studyToolDefinitions.map(tool => tool.name), noTool];
export type ToolCase = Readonly<{ id: string; category: string; expected: string; prompt: string }>;

const serverPrefix = "mcp__t-english-study__";

export const parseToolCases = (jsonl: string): ToolCase[] => jsonl.split("\n").filter(line => line.trim() !== "").map(line => {
  const value = JSON.parse(line) as ToolCase;
  if (![value.id, value.category, value.prompt].every(field => typeof field === "string" && field !== "") || !toolLabels.includes(value.expected)) throw new Error(`Bad case: ${line}`);
  return value;
});

/** The tools called, in order, in `claude -p --output-format stream-json` output. Throws if the run never reached the model. */
export const calledTools = (stdout: string): string[] => {
  const names: string[] = [];
  let answered = false;
  for (const line of stdout.split("\n")) {
    if (!line.startsWith("{")) continue;
    const event = JSON.parse(line) as { type?: string; message?: { content?: { type?: string; name?: string }[] }; subtype?: string; is_error?: boolean };
    // Stopping at the turn limit is expected: the choice has already been made by then.
    if (event.type === "result" && event.is_error && event.subtype !== "error_max_turns") throw new Error(`Run failed: ${event.subtype}`);
    if (event.type !== "assistant") continue;
    answered = true;
    for (const block of event.message?.content ?? []) if (block.type === "tool_use" && block.name) names.push(block.name.replace(serverPrefix, ""));
  }
  if (!answered) throw new Error("Run failed: no model turn");
  return names;
};

/** A save anywhere counts as choosing save (looking the word up first is what the tool asks for); otherwise the first call. */
export const chosenTool = (calls: readonly string[]): string => (calls.includes("save_word") ? "save_word" : calls[0] ?? noTool);

export type ToolResult = Readonly<{ id: string; category: string; expected: string; chosen: string; calls: readonly string[] }>;

export const scoreTools = (results: readonly ToolResult[]) => {
  const columns = [...toolLabels, ...new Set(results.map(result => result.chosen).filter(name => !toolLabels.includes(name)))];
  const matrix = Object.fromEntries(toolLabels.map(expected => [expected, Object.fromEntries(columns.map(chosen =>
    [chosen, results.filter(result => result.expected === expected && result.chosen === chosen).length]))]));
  const categories = Object.fromEntries([...new Set(results.map(result => result.category))].map(category => {
    const inCategory = results.filter(result => result.category === category);
    return [category, { correct: inCategory.filter(result => result.expected === result.chosen).length, total: inCategory.length }];
  }));
  const misses = results.filter(result => result.expected !== result.chosen);
  return { total: results.length, correct: results.length - misses.length, columns, matrix, categories, misses };
};

export const toolReport = (results: readonly ToolResult[], run: Readonly<{ model: string; date: string; cli: string; dataset: string }>): string => {
  const score = scoreTools(results);
  const percent = score.total === 0 ? "0.0" : ((100 * score.correct) / score.total).toFixed(1);
  return [
    "# AI-011: độ chính xác chọn tool",
    "",
    `- Ngày: ${run.date}`, `- Model: \`${run.model}\`, qua \`claude -p\` ${run.cli}, chỉ bật MCP server \`t-english-study\`, quyền ghi tắt, tối đa 3 lượt`,
    `- Bộ câu: \`${run.dataset}\` (${score.total} câu)`,
    "- Quy tắc chấm (chốt trước khi chạy): có gọi `save_word` ở bất kỳ lượt nào thì tính là `save_word`; nếu không thì lấy tool gọi đầu tiên; không gọi tool là `none`.",
    "", `## Kết quả: ${score.correct}/${score.total} (${percent}%)`, "",
    "| Nhóm | Đúng |", "| --- | --- |", ...Object.entries(score.categories).map(([name, value]) => `| ${name} | ${value.correct}/${value.total} |`),
    "", "## Bảng nhầm lẫn (hàng: nhãn đúng; cột: model chọn)", "",
    `| | ${score.columns.join(" | ")} |`, `| --- |${score.columns.map(() => " --- |").join("")}`,
    ...toolLabels.map(expected => `| **${expected}** | ${score.columns.map(column => score.matrix[expected]![column]).join(" | ")} |`),
    "", "## Câu sai", "",
    ...(score.misses.length === 0 ? ["Không có."] : ["| Câu | Đúng ra | Đã chọn | Các tool đã gọi |", "| --- | --- | --- | --- |",
      ...score.misses.map(miss => `| ${miss.id} | ${miss.expected} | ${miss.chosen} | ${miss.calls.join(", ") || "-"} |`)]),
    "", "## Giới hạn", "",
    "Mỗi câu chạy một lần nên không đo độ dao động. Bộ câu do người viết tool soạn, chưa có người khác gán nhãn. `claude -p` thêm prompt riêng của CLI, khác với gọi API trực tiếp.",
    "",
  ].join("\n");
};
