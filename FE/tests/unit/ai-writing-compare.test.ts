import { describe, expect, it } from "vitest";
import { coachResponse, loadComparedTexts, scoreFindings, type ComparedText } from "@/server/ai/evals/writing-compare";
import { sectionsOf } from "@/server/ai/orchestrator/planner";

const text = "He go home. She were late. They go out.";
const item: ComparedText = { id: "dev-9", split: "dev", level: "A2", words: 9, text, errors: [{ start: 3, quote: "go", corrected: "goes" }, { start: 16, quote: "were", corrected: "was" }] };
const answer = (errors: { quote: string; corrected: string }[]) => JSON.stringify({
  level: "A2", level_reason: "r", errors: errors.map((error, index) => ({ n: index + 1, ...error, explanation: "e" })), corrected_text: "t",
  upgrade: { target_level: "B1", text: "He heads home.", lessons: [{ phrase: "heads", why: "w" }, { phrase: "home", why: "w" }] },
});

describe("writing comparison scoring", () => {
  it("counts found, missed and unnecessary corrections by position", () => {
    const score = scoreFindings(item, coachResponse(answer([{ quote: "go", corrected: "goes" }, { quote: "go", corrected: "went" }]), text));
    expect(score).toMatchObject({ planted: 2, found: 1, extra: 1, missed: ["were"], extras: ["go → went"] });
  });
  it("does not count a correction that keeps the mistake, or one that is not in the text", () => {
    expect(scoreFindings(item, coachResponse(answer([{ quote: "She were late", corrected: "She were very late" }, { quote: "nowhere", corrected: "x" }]), text)))
      .toMatchObject({ found: 0, extra: 0, unlocated: 1 });
  });
  it("scores a failed or badly shaped answer as finding nothing", () => {
    expect(coachResponse("not json", text)).toBeNull();
    expect(scoreFindings(item, null)).toMatchObject({ found: 0, extra: 0 });
  });
  it("keeps every text inside what each side may report", () => {
    for (const compared of loadComparedTexts()) {
      const halves = sectionsOf(compared.text);
      expect(halves).toHaveLength(2);
      for (const half of halves) expect(compared.errors.filter(error => error.start >= half.start && error.start < half.end).length).toBeLessThanOrEqual(compared.split === "dev" ? 8 : 7);
    }
  });
});
