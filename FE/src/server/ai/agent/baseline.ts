import "server-only";
import type { ToolSet } from "../tool-loop";
import type { AgentExit } from "./checkpoint";
import { satisfied, type StudyInput } from "./plan";

const tokens = (sentence: string): string[] => sentence.toLowerCase().match(/[a-z]+(?:'[a-z]+)*/g) ?? [];

// Subtract unchanged occurrences, including repeated words, before looking up a correction.
function changedWords(quote: string, corrected: string) {
  const unchanged = tokens(quote);
  return tokens(corrected).filter(word => {
    const index = unchanged.indexOf(word);
    if (index < 0) return true;
    unchanged.splice(index, 1);
    return false;
  });
}

function rememberedWords(tools: ToolSet): string[] {
  const result = tools.call("memory_read", {});
  if (result.isError) return [];
  const { entries = [] } = JSON.parse(result.text) as { entries?: { value: string }[] };
  return entries.map(entry => entry.value).filter(value => /^[A-Za-z]+$/.test(value));
}

/** A fixed correction worksheet. It receives the learner input, never the expected results. */
export function runBaseline(input: StudyInput, tools: ToolSet, approve: (word: string) => boolean = () => false): AgentExit {
  if (!input.mistakes.length) return { reason: "escalated", detail: "Em có thể gửi một ví dụ cần ôn không?" };
  const lookups = new Map<string, boolean>();
  const examples = new Map<string, string[]>();
  let incomplete = false;
  // The rules a developer would write without a model, so the comparison is not against a straw man.
  const lookUp = (word: string) => {
    if (!lookups.has(word)) {
      const record = { name: "find_word", ...tools.call("find_word", { query: word }) };
      lookups.set(word, satisfied({ type: "word_found", word }, [record]));
    }
    return lookups.get(word)!;
  };
  // Review what earlier sessions noted as single words.
  for (const word of rememberedWords(tools)) lookUp(word);
  for (const symbol of input.goal.match(/\/[^/\s]{1,8}\//g) ?? []) {
    if (tools.call("get_ipa_sound", { symbol }).isError) incomplete = true;
  }
  const wantsSave = /(^|[^\p{L}])(lưu|save)(?![\p{L}])/iu.test(input.goal);
  for (const { quote, corrected, category, id } of input.mistakes) {
    for (const word of changedWords(quote, corrected)) {
      if (!lookUp(word)) incomplete = true;
      else if (wantsSave && approve(word)) {
        const key = `baseline-${id}-${word}`.replace(/[^A-Za-z0-9_-]/g, "-").padEnd(8, "0").slice(0, 64);
        if (tools.call("save_word", { word, idempotency_key: key }).isError) incomplete = true;
      }
    }
    const notes = examples.get(category) ?? [];
    if (!notes.includes(corrected)) notes.push(corrected);
    examples.set(category, notes);
    const result = tools.call("memory_write", { key: category, value: notes.join(" / ").slice(-400), source: id });
    if (result.isError) incomplete = true;
  }
  if (incomplete) return { reason: "escalated", detail: "Cần kiểm tra lại từ hoặc ghi chú chưa xác minh được." };
  return { reason: "completed", summary: [...examples.values()].flat().join(" / ") };
}
