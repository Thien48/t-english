import { describe, expect, it } from "vitest";
import { getLessonTerms, segmentTechnicalText, splitReadingPassage, claudeReasons } from "@/features/ai-engineering/technical-text";
import beginner from "@/features/ai-engineering/beginner-content.json";
import worked from "@/features/ai-engineering/worked-challenges.json";
import theoryLessons from "@/features/ai-engineering/theory-lessons.json";
import anthropic from "@/features/ai-engineering/anthropic-coverage.json";

describe("technical prose formatting", () => {
  it("covers the exact Claude stop-reasons paragraph without rewriting text", () => {
    const card = anthropic.cards.find(card => card.title === "Stop reason của Claude không phải trạng thái hoàn thành nghiệp vụ")!;
    const segments = segmentTechnicalText(card.what, getLessonTerms("G4", 1, true));
    expect(segments.map(x=>x.text).join("")).toBe(card.what);
    const concepts = segments.flatMap(s => s.kind === "concept" ? [s.concept.term] : []);
    for (const term of claudeReasons.map(x=>x.term)) expect(concepts).toContain(term);
    expect(concepts.filter(x=>x==="schema_enforcement_failed")).toHaveLength(1);
    expect(segments).toContainEqual({kind:"code",text:"schema_enforcement_failed"});
  });
  it("highlights code-like identifiers and keeps ordinary Vietnamese text and punctuation", () => {
    const input = "Hệ thống gọi tools/call, parse inputRequests và kiểm max_tokens; người dùng xem context bình thường.";
    const segments = segmentTechnicalText(input);
    expect(segments.map(x=>x.text).join("")).toBe(input);
    expect(segments.filter(x=>x.kind==="code").map(x=>x.text)).toEqual(["tools/call","inputRequests","max_tokens"]);
    expect(segments.some(x=>x.kind==="concept")).toBe(false);
  });
  it("does not invent explanations or match substrings; marks only first authored occurrence across paragraphs", () => {
    const terms = getLessonTerms("00",2);
    const seen = new Set<string>();
    const first = segmentTechnicalText("Context window và context windows. Compaction", terms, seen);
    const second = segmentTechnicalText("context window rồi compaction", terms, seen);
    expect(first.filter(x=>x.kind==="concept").map(x=>x.text)).toEqual(["Context window","Compaction"]);
    expect(second.filter(x=>x.kind==="concept")).toEqual([]);
    expect(segmentTechnicalText("Refusal", getLessonTerms("G4",1)).some(x=>x.kind==="concept")).toBe(false);
  });
  it("adds sourced first-use Subagent terms and reuses them in Multi-agent",()=>{
    for(const [module,topic] of [["G4",7],["G5",1],["G5",2]] as const){
      const terms=getLessonTerms(module,topic);
      const segments=segmentTechnicalText("Parent Agent giao nhiệm vụ cho Subagent. Context và Delegation.",terms);
      for(const term of ["Parent Agent","Subagent","Context","Delegation"])expect(segments.some(s=>s.kind==="concept"&&s.concept.term===term)).toBe(true);
    }
  });
  it("separates A02 Plan and Durable state but retains their explanatory sentence", () => {
    const rows = splitReadingPassage(beginner.G4[1].explanation);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatch(/^Plan là/);
    expect(rows[1]).toMatch(/^Durable state là.*Trong lập trình, nó/u);
    const terms = getLessonTerms("G4",2);
    expect(segmentTechnicalText(rows[0],terms).some(x=>x.kind==="concept"&&x.concept.term==="Plan")).toBe(true);
    expect(segmentTechnicalText(rows[1],terms).some(x=>x.kind==="concept"&&x.concept.term==="Durable state")).toBe(true);
    expect(rows.join(" ")).toBe(beginner.G4[1].explanation);
    expect(splitReadingPassage("Skill là gói hướng dẫn. Nó lưu metadata. Hook là phần thực thi.")).toEqual(["Skill là gói hướng dẫn. Nó lưu metadata.", "Hook là phần thực thi."]);
    expect(segmentTechnicalText("Plan là bản kế hoạch.")[0]).toEqual({kind:"definition",text:"Plan"});
  });
  it("separates independent stop values at semicolons without rewriting technical names or quoted clauses", () => {
    const card = anthropic.cards.find(card=>card.title==="Stop reason của Claude không phải trạng thái hoàn thành nghiệp vụ")!;
    const rows=splitReadingPassage(card.what);
    expect(rows.some(row=>row.startsWith("end_turn"))).toBe(true);
    expect(rows.some(row=>row.startsWith("max_tokens"))).toBe(true);
    expect(rows.join(" ")).toBe(card.what.replace(/\s+/g," "));
    expect(splitReadingPassage('Ví dụ: "read_logs; max_tokens là nhãn".')).toEqual(['Ví dụ: "read_logs; max_tokens là nhãn".']);
    expect(splitReadingPassage("Skill dùng SKILL.md làm entry point. Nó giữ metadata.").join(" ")).toBe("Skill dùng SKILL.md làm entry point. Nó giữ metadata.");
  });
  it("does not drop or reorder any beginner or supplemental reading text across all modules", () => {
    const passages = [...Object.values(beginner).flatMap(lessons=>lessons.flatMap(lesson=>[lesson.explanation,lesson.walkthrough,lesson.answer])), ...Object.values(theoryLessons).flatMap(x=>[x.nature,...x.why,...x.mechanism,x.example,x.whenUse,x.whenAvoid,x.limits,...x.misconceptions.flatMap(m=>[m.mistake,m.correction])]), ...Object.values(worked).flatMap(x=>[x.scenario,x.question,x.hint,x.risk,...x.steps,x.check,x.advanced,x.transfer.question,x.transfer.answer]), ...anthropic.cards.flatMap(card=>[card.what,card.example,card.answer,card.lab])];
    const normalize=(text:string)=>text.replace(/\s+/g," ").trim();
    for(const passage of passages) expect(normalize(splitReadingPassage(passage).join(" "))).toBe(normalize(passage));
  });
  it("keeps authored independent rows separate even when the next idea begins with a continuation word", () => {
    expect(splitReadingPassage("Harness kiểm budget.\nTuy nhiên, chi phí thực vẫn phải đo.")).toEqual(["Harness kiểm budget.", "Tuy nhiên, chi phí thực vẫn phải đo."]);
    expect(splitReadingPassage("Đọc log; xác thực quyền; chạy gate.")).toEqual(["Đọc log;", "xác thực quyền;", "chạy gate."]);
    expect(splitReadingPassage('Ví dụ: "read_logs; max_tokens là nhãn".')).toHaveLength(1);
    expect(splitReadingPassage("Kiểm `a;b` trước; không thay mã.")).toEqual(["Kiểm `a;b` trước;", "không thay mã."]);
  });
  it("preserves the specialized Attention explanation instead of matching a contained generic term", () => {
    const input = "Attention (cơ chế chú ý) không kiểm chứng sự thật.";
    expect(segmentTechnicalText(input,getLessonTerms("00",1),new Set(),"Attention (cơ chế chú ý)")[0]).toEqual({kind:"attention",text:"Attention (cơ chế chú ý)"});
  });
});
