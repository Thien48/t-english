import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import content from "@/features/ai-engineering/content.json";
import data from "@/features/ai-engineering/deep-quiz-bank.json";
import { hasOptionNotes } from "@/lib/option-feedback";
import type { DeepQuizItem } from "@/features/ai-engineering/deep-quiz";

describe("570 deep-dive scenario questions",()=>{
 const bank: Record<string,DeepQuizItem[]>=data;
 it("preserves shuffled option-note relationships from authored source",()=>{
  for(const [key,items] of Object.entries(bank)){
   const rows=readFileSync(resolve("src/features/ai-engineering/quiz-banks",key.replace("/","-")+".tsv"),"utf8").trim().split(/\r?\n/);
   expect(rows,key).toHaveLength(items.length);
   rows.forEach((row,i)=>{
    const [stem,correct,why,d1,n1,d2,n2,d3,n3]=row.split("|").map(value=>value.trim());
    const q=items[i],notes=new Map([[correct,null],[d1,n1],[d2,n2],[d3,n3]]);
    expect(q.question,key).toBe(stem);
    expect(q.options[q.answer],key).toBe(correct);
    expect(q.explanation,key).toBe(why);
    expect(q.optionNotes,key).toEqual(q.options.map(option=>notes.get(option)));
   });
  }
 });
 it("has exactly ten independently authored items for every lesson",()=>{
  const keys=content.sections.flatMap(m=>m.cards.map((_,i)=>m.n+"/"+(i+1)));
  expect(Object.keys(bank).sort()).toEqual(keys.sort());
  const stems=new Set<string>();
  let count=0,shortChars=0,shortWords=0;
  for(const [key,items] of Object.entries(bank)){
   expect(items,key).toHaveLength(10);
   const positions=[0,0,0,0];
   for(const q of items){
    expect(q.question.length,key).toBeGreaterThan(30);
    expect(stems.has(q.question),key).toBe(false);
    stems.add(q.question);
    expect(new Set(q.options).size,key).toBe(4);
    expect(q.answer,key).toBeGreaterThanOrEqual(0);
    expect(q.answer,key).toBeLessThan(4);
    expect(hasOptionNotes(q),key).toBe(true);
    expect(q.explanation.length,key).toBeGreaterThan(15);
    const lengths=q.options.map(s=>Array.from(s).length);
    const words=q.options.map(s=>s.split(/\s+/u).length);
    const distractorLengths=lengths.filter((_,i)=>i!==q.answer);
    const distractorWords=words.filter((_,i)=>i!==q.answer);
    expect(lengths[q.answer],key).toBeLessThanOrEqual(Math.max(...distractorLengths));
    expect(words[q.answer],key).toBeLessThanOrEqual(Math.max(...distractorWords));
    expect(Math.max(...lengths)/Math.min(...lengths),key).toBeLessThanOrEqual(1.8);
    shortChars+=Number(lengths[q.answer]<Math.min(...distractorLengths));
    shortWords+=Number(words[q.answer]<Math.min(...distractorWords));
    positions[q.answer]++;
    count++;
   }
   expect(positions.every(n=>n===2||n===3),key).toBe(true);
  }
  expect(count).toBe(570);
  expect(shortChars/count).toBeLessThanOrEqual(0.3);
  expect(shortWords/count).toBeLessThanOrEqual(0.3);
 });
});
