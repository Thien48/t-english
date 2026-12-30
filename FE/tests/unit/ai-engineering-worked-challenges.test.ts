import { describe, expect, it } from "vitest";
import guide from "@/features/ai-engineering/content.json";
import worked from "@/features/ai-engineering/worked-challenges.json";

describe("worked question coverage", () => {
  const cases: Record<string, { code:string; scenario:string; question:string; hint:string; risk:string; steps:string[]; check:string; advanced:string; transfer:{question:string;answer:string} }> = worked;
  it("has a complete, distinct scenario and ordered answer for every topic", () => {
    const keys = guide.sections.flatMap(s=>s.cards.map((card,i)=>({key:`${s.n}/${i+1}`,code:card[0]})));
    expect(Object.keys(cases).sort()).toEqual(keys.map(k=>k.key).sort());
    const scenarios = new Set<string>();
    const questions = new Set<string>();
    const transferQuestions = new Set<string>();
    for(const {key,code} of keys) {
      const item = cases[key];
      expect(item.code,key).toBe(code);
      for(const value of [item.scenario,item.question,item.hint,item.risk,item.check,item.advanced,item.transfer.question,item.transfer.answer,...item.steps]){
        expect(value.trim().length,key).toBeGreaterThan(16);
        expect(value,key).not.toMatch(/TODO|placeholder|\uFFFD/);
      }
      expect(item.steps.length,key).toBeGreaterThanOrEqual(3);
      expect(item.question,key).toMatch(/\?|\.$/);
      expect(scenarios.has(item.scenario),key).toBe(false);
      expect(questions.has(item.question),key).toBe(false);
      expect(item.transfer.question,key).not.toBe(item.question);
      expect(item.transfer.answer,key).not.toBe(item.transfer.question);
      expect(transferQuestions.has(item.transfer.question),key).toBe(false);
      transferQuestions.add(item.transfer.question);
      scenarios.add(item.scenario);questions.add(item.question);
    }
  });
  it("distinguishes effects, durable progress, validations and external side effects for the reported case",()=>{
    const recovery=worked["G4/2"];
    expect(recovery.scenario).toContain("Ngày 13 chưa chạy");
    expect(recovery.steps.join(" ")).toContain("idempotency key");
    expect(recovery.steps.join(" ")).toContain("unique");
    expect(recovery.steps.join(" ")).toContain("transaction");
    expect(recovery.steps[2]).toContain("tất cả điều kiện hoàn thành");
    expect(recovery.steps[2]).toContain("tác vụ phụ");
    expect(recovery.steps[3]).toContain("(planId, day)");
    expect(recovery.steps[3]).toContain("đọc lại bản ghi đã commit");
    expect(recovery.steps[4]).toContain("trạng thái bài học (ready)");
    expect(recovery.steps[4]).toContain("checkpoint workflow ngày 12 (completed)");
    expect(recovery.check).toContain("Hai worker");
    expect(recovery.transfer.answer).toContain("Không được đánh dấu completed");
    expect(recovery.advanced).toContain("không ngăn hai worker");
    expect(recovery.check).toContain("trước completed");
    expect(recovery.advanced).toContain("Outbox không tự bảo đảm");
  });
});
