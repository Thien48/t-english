import { describe, expect, it } from "vitest";
import { splitReadingPassage } from "@/features/ai-engineering/reading-passage";
import content from "@/features/ai-engineering/content.json";
import deep from "@/features/ai-engineering/deep-content.json";
import beginner from "@/features/ai-engineering/beginner-content.json";
import ladder from "@/features/ai-engineering/question-ladders.json";
import best from "@/features/ai-engineering/best-practices.json";
import glossary from "@/features/ai-engineering/concept-glossary.json";
import labs from "@/features/ai-engineering/production-labs.json";
import agents from "@/features/ai-engineering/agent-practice.json";
import anthropic from "@/features/ai-engineering/anthropic-coverage.json";
import comparisons from "@/features/ai-engineering/anthropic-comparisons.json";
import capitalization from "@/features/ai-engineering/capitalization-study.json";
import audit from "@/features/ai-engineering/source-audit.json";
import intros from "@/features/ai-engineering/module-intros.json";

// Enumerate the authored prose, not JSON examples, identifiers, URLs, diagram
// metadata or prompts. New lessons become covered automatically.
const passages: string[] = [
  ...content.sections.flatMap(s => [s.desc, s.gate, ...s.cards.flatMap(c => c.slice(2))]),
  ...Object.values(deep).flatMap(xs => xs.flatMap(x => [x.concept, x.check, ...x.steps])),
  ...Object.values(beginner).flatMap(xs => xs.flatMap(x => [x.explanation, x.walkthrough, x.answer, x.challenge.hint, x.challenge.answer])),
  ...Object.values(ladder).flatMap(xs => xs.flatMap(x => [x.scenario, ...x.questions.map(q => q.answer)])),
  ...best.cards.flatMap(x => [x.action, x.why, x.example, x.check]), ...best.sources.map(x => x.note),
  ...Object.values(glossary).flatMap(xs => xs.flatMap(x => [x.definition, x.mechanism, x.example])),
  ...labs.labs.flatMap(x => [x.why, x.scenario, x.lab, x.answer, ...x.flow]),
  ...Object.values(agents).flatMap(x => [x.intro, ...x.blocks.map(b => b[1]), ...("note" in x && typeof x.note === "string" ? [x.note] : [])]),
  ...anthropic.cards.flatMap(x => [x.what, x.example, x.lab, x.answer, ...x.flow]), ...anthropic.sources.map(x => x.note),
  ...comparisons.flatMap(x => [x.intro, x.takeaway, ...x.choices.flatMap(c => [c.principle, c.example, c.tradeoff, c.when])]),
  capitalization.intro, capitalization.answer, ...capitalization.blocks.map(x => x.text), ...capitalization.experiment,
  audit.freshnessCase.incident, ...audit.freshnessCase.checklist, ...audit.freshnessCase.lessons.map(x => x.explanation),
  ...audit.mcp.claims.map(x => x.replacement), ...Object.values(intros),
];
const normalize = (text: string) => text.replace(/\s+/gu, " ").trim();

describe("AI handbook few-shot authoring contract", () => {
  it("renders each authored line and preserves source words across all modules and supplements", () => {
    expect(passages.length).toBeGreaterThan(1000);
    for (const passage of passages) {
      const rows = splitReadingPassage(passage);
      expect(normalize(rows.join(" ")), passage).toBe(normalize(passage));
      expect(rows.length, passage).toBeGreaterThanOrEqual(passage.split(/\r?\n/u).filter(x => x.trim()).length);
    }
  });
  it("does not introduce top-level semicolon-separated reading points", () => {
    const offenders = passages.filter(p => splitReadingPassage(p).some(row => row.endsWith(";")));
    expect(offenders).toEqual([]);
  });
  it("protects inline code, quoted examples, URLs and dependent sentences", () => {
    expect(splitReadingPassage('Ví dụ: "x;y".')).toEqual(['Ví dụ: "x;y".']);
    expect(splitReadingPassage("“Đọc code. Không sửa; tối đa 10 phút.”")).toEqual(["“Đọc code. Không sửa; tối đa 10 phút.”"]);
    expect(splitReadingPassage("Đọc `a;b` trong code.")).toEqual(["Đọc `a;b` trong code."]);
    expect(splitReadingPassage("Skill là gói chỉ dẫn. Nó có metadata.")).toEqual(["Skill là gói chỉ dẫn. Nó có metadata."]);
    expect(splitReadingPassage("Benefit: ít token.\nTuy nhiên, cần giữ dữ kiện.")).toEqual(["Benefit: ít token.", "Tuy nhiên, cần giữ dữ kiện."]);
  });
});
