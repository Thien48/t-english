import { describe, expect, it } from "vitest";
import guide from "@/features/ai-engineering/content.json";
import cases from "@/features/ai-engineering/practical-examples.json";
import theory from "@/features/ai-engineering/theory-lessons.json";
import labs from "@/features/ai-engineering/production-labs.json";
import { hasProductionLab } from "@/features/ai-engineering/production-labs";

type Case = { title:string; scenario:string; steps:string[]; input:string; output:string; why:string; wrong:string; observation?:string };
const entries:Record<string,Case> = cases;
const lessons:Record<string,{example:string}> = theory;
describe("practical examples",()=>{
  it("covers every topic with distinct case, processing, expected result, rationale and failure",()=>{
    const keys=guide.sections.flatMap(s=>s.cards.map((_,i)=>`${s.n}/${i+1}`));
    expect(Object.keys(entries).sort()).toEqual(keys.sort());
    expect(keys).toHaveLength(57);
    const titles=new Set<string>();
    for(const key of keys){
      const item=entries[key];
      expect(item.steps,key).toHaveLength(3);
      for(const block of [item.title,item.scenario,item.input,item.output,...item.steps,item.why,item.wrong]){
        expect(block.trim().length,key).toBeGreaterThan(10);
        expect(block,key).not.toMatch(/TODO|placeholder|\uFFFD/);
      }
      expect(item.scenario,key).not.toBe(lessons[key].example);
      expect(titles.has(item.title),key).toBe(false);
      titles.add(item.title);
    }
  });
  it("separates expected from observed evaluation and verifies memory isolation",()=>{
    const evaluation=entries["G4/3"];
    expect(evaluation.output).toContain("10 câu");
    expect(evaluation.observation).toContain("8 câu");
    expect(evaluation.observation).toContain("trial FAIL");
    expect(evaluation.steps.join(" ")).toContain("grader");
    const memory=entries["G4/5"];
    expect(memory.steps.join(" ")).toContain("session đã xác thực");
    expect(memory.steps.join(" ")).toContain("Transcript của A");
    expect(memory.output).toContain("Không có profile hay transcript của B");
    expect(memory.wrong).toContain("lỗi cô lập dữ liệu");
  });
  it("keeps the existing ten production labs available, without inventing labs for other topics",()=>{
    const eligible=Object.keys(entries).filter(k=>{const [m,t]=k.split("/");return hasProductionLab(m,Number(t));});
    expect(eligible.sort()).toEqual(labs.labs.map(l=>`${l.module}/${l.topic}`).sort());
    expect(eligible).toHaveLength(10);
  });
});
