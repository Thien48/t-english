import { describe, expect, it } from "vitest";
import guide from "@/features/ai-engineering/content.json";
import beginner from "@/features/ai-engineering/beginner-content.json";
import lessons from "@/features/ai-engineering/theory-lessons.json";
import {groupLessonParts,lessonGroupDefinitions,lessonPartPurposes} from "@/features/ai-engineering/lesson-navigation";
const entries:Record<string,{code:string;nature:string;mechanism:string[];example:string;misconceptions:{mistake:string;correction:string}[]}>=lessons;

describe("four-part theory",()=>{
  it("covers all 57 topics with concise, unique teaching examples and mechanisms",()=>{
    const keys=guide.sections.flatMap(s=>s.cards.map((c,i)=>({key:`${s.n}/${i+1}`,module:s.n,i,code:c[0]})));
    expect(Object.keys(entries).sort()).toEqual(keys.map(k=>k.key).sort());
    const examples=new Set<string>();
    const misconceptions=new Set<string>();
    const words=(s:string)=>s.trim().split(/\s+/u).length;
    for(const {key,module,i,code} of keys){
      const x=entries[key], terms=beginner[module as keyof typeof beginner][i].explanation;
      expect(x.code,key).toBe(code);
      expect(x.mechanism.length,key).toBeGreaterThanOrEqual(3);
      for(const block of [x.nature,terms,x.mechanism.join(" "),x.example]){
        expect(words(block),key).toBeGreaterThan(12);
        expect(words(block),key).toBeLessThanOrEqual(150);
        expect(block,key).not.toMatch(/TODO|placeholder|\uFFFD/);
      }
      expect(x.misconceptions.length,key).toBeGreaterThanOrEqual(1);
      expect(x.misconceptions.length,key).toBeLessThanOrEqual(2);
      for(const item of x.misconceptions){
        expect(words(item.mistake),key).toBeGreaterThan(3);
        expect(words(item.correction),key).toBeGreaterThan(8);
        expect(words(item.mistake+" "+item.correction),key).toBeLessThanOrEqual(100);
        expect(item.mistake,key).not.toBe(item.correction);
        expect(misconceptions.has(item.mistake),key).toBe(false);
        misconceptions.add(item.mistake);
      }
      const sentenceCount=[...new Intl.Segmenter("vi",{granularity:"sentence"}).segment(x.example)].length;
      expect(sentenceCount,key).toBeGreaterThanOrEqual(2);
      expect(sentenceCount,key).toBeLessThanOrEqual(4);
      expect(examples.has(x.example),key).toBe(false);
      examples.add(x.example);
    }
  });
  it("explains evaluation terms through one observable task and grades the actual outcome",()=>{
    const x=lessons["G4/3"];
    expect(x.example).toContain("Grader");
    expect(x.example).toContain("outcome");
    expect(x.example.split(/(?<=\.) +/u).length).toBeLessThanOrEqual(4);
    expect(x.example).toContain("DB chỉ có 8 câu");
    expect(x.example).toContain("fail");
    expect(x.mechanism.join(" ")).toContain("Grader");
    expect(x.misconceptions[0].correction).toContain("8/10");
    expect(beginner.G4[2].explanation).toContain("file đã tạo");
    expect(beginner.G4[2].explanation).toContain("Model tự tuyên bố thành công không phải là outcome");
  });
  it("groups every part exactly once in learning order, including optional and future panels",()=>{
    const all=lessonGroupDefinitions.flatMap(g=>[...g.parts]).map(id=>({id}));
    expect(new Set(all.map(x=>x.id)).size).toBe(all.length);
    const grouped=groupLessonParts([...all.reverse(),{id:"future-section"}]);
    expect(grouped.map(g=>g.id)).toEqual(["understand","apply","deep","evaluate"]);
    expect(grouped[0].parts.map(p=>p.id)).toEqual(["ai-scenario","ai-theory","ai-example"]);
    expect(grouped[1].parts.map(p=>p.id)).toEqual(["ai-steps","ai-practice","ai-best-practice"]);
    expect(grouped[3].parts.map(p=>p.id)).toContain("ai-module-sources");
    expect(Object.keys(lessonPartPurposes).sort()).toEqual(all.map(p=>p.id).sort());
    expect(grouped.flatMap(g=>g.parts).length).toBe(all.length+1);
    expect(grouped.find(g=>g.id==="deep")?.parts).toContainEqual({id:"future-section"});
  });
});
