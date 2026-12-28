import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import content from "@/features/ai-engineering/content.json";
import data from "@/features/ai-engineering/best-practices.json";
import { BestPracticeLesson, hasBestPractice } from "@/features/ai-engineering/best-practices";

describe("AI Engineering production best practices",()=>{
  it("has exactly one distinct actionable card for every existing lesson across the 11 modules",()=>{
    const expected=content.sections.flatMap(section=>section.cards.map((card,i)=>({id:`${section.n}/${i+1}`,code:card[0]})));
    const actual=data.cards.map(card=>({id:`${card.module}/${card.topic}`,code:card.code}));
    expect(actual).toEqual(expected);
    expect(actual).toHaveLength(57);
    expect(new Set(data.cards.map(card=>card.title)).size).toBe(57);
    expect(new Set(data.cards.map(card=>card.example)).size).toBe(57);
    expect(new Set(data.cards.map(card=>card.check)).size).toBe(57);
    for(const card of data.cards){
      expect(hasBestPractice(card.module,card.topic)).toBe(true);
      expect(card.action.length).toBeGreaterThan(70);
      expect(card.why.length).toBeGreaterThan(55);
      expect(card.example.length).toBeGreaterThan(45);
      expect(card.check.length).toBeGreaterThan(55);
      expect(card.refs.length).toBeGreaterThan(0);
    }
    expect(hasBestPractice("G4",9)).toBe(false);
    expect(hasBestPractice("unknown",1)).toBe(false);
  });
  it("resolves every source from the bounded checked source manifest without dangling or duplicate URLs",()=>{
    const ids=new Set(data.sources.map(source=>source.id));
    expect(ids.size).toBe(data.sources.length);
    expect(new Set(data.sources.map(source=>source.url)).size).toBe(data.sources.length);
    expect(data.sources).toHaveLength(43);
    for(const source of data.sources){
      expect(new URL(source.url).protocol).toBe("https:");
      expect(source.note.length).toBeGreaterThan(15);
      expect(data.cards.some(card=>card.refs.includes(source.id))).toBe(true);
    }
    for(const card of data.cards)expect(card.refs.every(id=>ids.has(id))).toBe(true);
    expect(data.scope).toContain("không phải");
  });
  it("renders the production guidance, explicit failure example, verification gate and linked sources",()=>{
    const html=renderToStaticMarkup(createElement(BestPracticeLesson,{moduleId:"G4",topic:1}));
    expect(html).toContain('id="ai-best-practice"');
    expect(html).toContain('data-best-practice="G4/1"');
    expect(html).toContain("Cách triển khai nên dùng");
    expect(html).toContain("Vì sao · cơ chế và trade-off");
    expect(html).toContain("Lỗi thường gặp khi đưa vào hệ thống thực");
    expect(html).toContain("Tiêu chí kiểm thử");
    expect(html).toContain("https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons");
    expect(html).toContain("Không phải benchmark hay kết quả đạt DoD.");
    expect(html).toContain("data-reading-row");
    expect(html).toContain('data-inline-term="No progress"');
    expect(renderToStaticMarkup(createElement(BestPracticeLesson,{moduleId:"invalid",topic:1}))).toBe("");
  });
});
