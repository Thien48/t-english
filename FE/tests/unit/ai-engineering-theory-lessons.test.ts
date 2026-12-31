import { describe, expect, it } from "vitest";
import guide from "@/features/ai-engineering/content.json";
import beginner from "@/features/ai-engineering/beginner-content.json";
import lessons from "@/features/ai-engineering/theory-lessons.json";
import {groupLessonParts,lessonGroupDefinitions,lessonPartPurposes,expandReadingPages,theoryReadingPages,canonicalReadingPage,pageNeighborsInSection} from "@/features/ai-engineering/lesson-navigation";
const entries:Record<string,{code:string;nature:string;why:string[];mechanism:string[];example:string;whenUse:string;whenAvoid:string;limits:string;misconceptions:{mistake:string;correction:string}[]}>=lessons;

describe("progressive theory teaching sequence",()=>{
  it("covers all 57 topics with concise, unique teaching examples and mechanisms",()=>{
    const keys=guide.sections.flatMap(s=>s.cards.map((c,i)=>({key:`${s.n}/${i+1}`,module:s.n,i,code:c[0]})));
    expect(Object.keys(entries).sort()).toEqual(keys.map(k=>k.key).sort());
    const examples=new Set<string>();
    const misconceptions=new Set<string>();
    const reasons=new Set<string>();
    const words=(s:string)=>s.trim().split(/\s+/u).length;
    for(const {key,module,i,code} of keys){
      const x=entries[key], terms=beginner[module as keyof typeof beginner][i].explanation;
      expect(x.code,key).toBe(code);
      expect(x.mechanism.length,key).toBeGreaterThanOrEqual(3);
      expect(x.why.length,key).toBeGreaterThanOrEqual(2);
      expect(x.why.length,key).toBeLessThanOrEqual(3);
      for(const reason of x.why){
        expect(words(reason),key).toBeGreaterThan(12);
        expect(words(reason),key).toBeLessThanOrEqual(55);
        expect(reasons.has(reason),key).toBe(false);reasons.add(reason);
      }
      expect(x.whenUse,key).not.toBe(x.whenAvoid);
      expect(x.limits,key).not.toBe(x.whenAvoid);
      for(const block of [x.nature,terms,x.mechanism.join(" "),x.example,x.whenUse,x.whenAvoid,x.limits]){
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
  it("teaches Subagent purpose, delegation, independent work, verification and limits",()=>{
    const x=lessons["G4/7"];
    expect(x.nature).toContain("Parent Agent");
    expect(x.nature).toContain("Agent con");
    expect(x.why.join(" ")).toContain("độc lập");
    expect(x.mechanism.at(-1)).toContain("bằng chứng");
    expect(x.limits).toContain("không tự mở rộng quyền");
    expect(x.limits).toContain("không đồng nghĩa giảm tổng chi phí");
    expect(x.whenAvoid).toContain("phụ thuộc");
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
    expect(grouped[1].parts.map(p=>p.id)).toEqual(["ai-practice","ai-best-practice"]);
    expect(grouped[3].parts.map(p=>p.id)).toContain("ai-module-sources");
    expect(Object.keys(lessonPartPurposes).sort()).toEqual(all.map(p=>p.id).sort());
    expect(grouped.flatMap(g=>g.parts).length).toBe(all.length+1);
    expect(grouped.find(g=>g.id==="deep")?.parts).toContainEqual({id:"future-section"});
  });
});

describe("book reading pages",()=>{
  it("expands theory into three ordered pages without duplicating section navigation",()=>{
    const parts=[{id:"ai-scenario",label:"Bài toán"},{id:"ai-theory",label:"Lý thuyết & vận hành",pages:theoryReadingPages},{id:"ai-example",label:"Ví dụ thực tế"}];
    const pages=expandReadingPages(parts);
    expect(pages.map(p=>p.id)).toEqual(["ai-scenario","ai-theory","ai-theory-example","ai-theory-review","ai-example"]);
    expect(pages.slice(1,4).map(p=>p.partId)).toEqual(["ai-theory","ai-theory","ai-theory"]);
    expect(pages.slice(1,4).map(p=>p.position)).toEqual([1,2,3]);
    expect(canonicalReadingPage("ai-steps")).toBe("ai-theory");
    expect(canonicalReadingPage("ai-theory-example")).toBe("ai-theory-example");
    expect(pageNeighborsInSection(pages,pages[0])).toEqual({previous:undefined,next:undefined});
    expect(pageNeighborsInSection(pages,pages[1])).toEqual({previous:undefined,next:pages[2]});
    expect(pageNeighborsInSection(pages,pages[2])).toEqual({previous:pages[1],next:pages[3]});
    expect(pageNeighborsInSection(pages,pages[3])).toEqual({previous:pages[2],next:undefined});
    expect(pageNeighborsInSection(pages,pages[4])).toEqual({previous:undefined,next:undefined});
  });
});
