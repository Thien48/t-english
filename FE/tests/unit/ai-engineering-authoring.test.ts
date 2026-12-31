import { describe, expect, it } from "vitest";
import { splitReadingPassage } from "@/features/ai-engineering/reading-passage";
import { polishAuthoredReading, polishReadingRow, polishRenderedRows, beginsWithTechnicalLiteral, hasDanglingContinuation } from "@/features/ai-engineering/reading-style";
import cases from "@/features/ai-engineering/practical-examples.json";
import content from "@/features/ai-engineering/content.json";
import deep from "@/features/ai-engineering/deep-content.json";
import beginner from "@/features/ai-engineering/beginner-content.json";
import worked from "@/features/ai-engineering/worked-challenges.json";
import theoryLessons from "@/features/ai-engineering/theory-lessons.json";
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
  ...Object.values(cases).flatMap(x => [x.scenario,...x.steps,x.why,x.wrong]),
  ...content.sections.flatMap(s => [s.desc, s.gate, ...s.cards.flatMap(c => c.slice(2))]),
  ...Object.values(deep).flatMap(xs => xs.flatMap(x => [x.concept, x.check, ...x.steps])),
  ...Object.values(beginner).flatMap(xs => xs.flatMap(x => [x.explanation, x.walkthrough, x.answer])),
  ...Object.values(theoryLessons).flatMap(x => [x.nature, ...x.why, ...x.mechanism, x.example, x.whenUse, x.whenAvoid, x.limits, ...x.misconceptions.flatMap(m => [m.mistake,m.correction])]),
  ...Object.values(worked).flatMap(x => [x.scenario,x.question,x.hint,x.risk,...x.steps,x.check,x.advanced,x.transfer.question,x.transfer.answer]),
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
  it("audits punctuation, capitalization and dependent lines across every authored passage", () => {
    expect(passages.length).toBeGreaterThanOrEqual(2125);
    const problems=passages.filter(p=>polishAuthoredReading(p)!==p);
    expect(problems).toEqual([]);
    for(const passage of passages){
      for(const [index,row] of passage.split(/\r?\n/u).entries()){
        expect(index===0 || !hasDanglingContinuation(row),row).toBe(true);
        expect(!/^\p{Ll}/u.test(row) || beginsWithTechnicalLiteral(row),row).toBe(true);
        expect(polishReadingRow(row),row).toBe(row);
      }
      for(const row of polishRenderedRows(splitReadingPassage(passage))){
        expect(polishReadingRow(row),row).toBe(row);
      }
    }
  });
  it("reproduces the reported screenshot and prevents dangling subordinate bullets", () => {
    const original="Lookup theo idempotency key, verify payload phù hợp\nnếu đã tạo đúng thì cập nhật checkpoint, không tạo mới.";
    expect(polishAuthoredReading(original)).toBe("Lookup theo idempotency key, verify payload phù hợp.\nNếu đã tạo đúng thì cập nhật checkpoint, không tạo mới.");
    const answer=ladder.G4[1].questions[1].answer;
    const rendered=polishRenderedRows(splitReadingPassage(answer));
    expect(rendered[0]).toBe("Lookup theo idempotency key, verify payload phù hợp.");
    expect(rendered[1]).toBe("Nếu đã tạo đúng thì cập nhật checkpoint, không tạo mới.");
    expect(polishAuthoredReading("Fixture kiểm logic\nvẫn cần eval tích hợp.")).toBe("Fixture kiểm logic, vẫn cần eval tích hợp.");
    expect(polishAuthoredReading("Tạo record\nhoặc đọc record đã có.")).toBe("Tạo record, hoặc đọc record đã có.");
    expect(polishRenderedRows(splitReadingPassage("Đọc log; nếu thiếu thì báo lỗi."))).toEqual(["Đọc log.","Nếu thiếu thì báo lỗi."]);
    for(const literal of ["max_tokens","none","top-p=0,75","end_turn","save_word","tool_use","scripts/validate.mjs","tools/call"]){
      expect(polishReadingRow(literal+" được kiểm tra")).toBe(literal+" được kiểm tra.");
    }
    expect(polishReadingRow("https://example.com/path")).toBe("https://example.com/path");
    expect(polishReadingRow('“exact lowercase; value”')).toBe('“exact lowercase; value”.');
  });
  it("protects inline code, quoted examples, URLs and dependent sentences", () => {
    expect(splitReadingPassage('Ví dụ: "x;y".')).toEqual(['Ví dụ: "x;y".']);
    expect(splitReadingPassage("“Đọc code. Không sửa; tối đa 10 phút.”")).toEqual(["“Đọc code. Không sửa; tối đa 10 phút.”"]);
    expect(splitReadingPassage("Đọc `a;b` trong code.")).toEqual(["Đọc `a;b` trong code."]);
    expect(splitReadingPassage("Skill là gói chỉ dẫn. Nó có metadata.")).toEqual(["Skill là gói chỉ dẫn. Nó có metadata."]);
    expect(splitReadingPassage("Benefit: ít token.\nTuy nhiên, cần giữ dữ kiện.")).toEqual(["Benefit: ít token.", "Tuy nhiên, cần giữ dữ kiện."]);
  });
});
