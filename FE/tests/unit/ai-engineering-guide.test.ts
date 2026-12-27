import { describe, expect, it } from "vitest";
import { guideHref, resolveGuide } from "@/features/ai-engineering/guide";
import content from "@/features/ai-engineering/content.json";
import deep from "@/features/ai-engineering/deep-content.json";
import diagrams from "@/features/ai-engineering/diagrams.json";

describe("AI engineering guide", () => {
  it("preserves every topic and source with a bookmarkable link", () => {
    expect(content.sections).toHaveLength(11);
    expect(content.refs).toHaveLength(34);
    expect(content.sections.flatMap(section => section.cards)).toHaveLength(57);
    const ids = new Set(content.refs.map(ref => ref[0]));
    for (const section of content.sections) {
      const moduleId = section.n as keyof typeof deep;
      expect(deep[moduleId]).toHaveLength(section.cards.length);
      expect(diagrams[moduleId].width).toBeGreaterThan(0);
      expect(diagrams[moduleId].alt).toContain("Nhánh lỗi");
      for (const id of section.src.split(" · ")) expect(ids.has(id)).toBe(true);
      section.cards.forEach((card, i) => {
        expect(card).toHaveLength(5);
        const lesson = deep[moduleId][i];
        expect(lesson.code).toBe(card[0]);
        expect(lesson.steps.length).toBeGreaterThanOrEqual(3);
        expect(lesson.concept.length).toBeGreaterThan(50);
        expect(lesson.input && lesson.output && lesson.check).toBeTruthy();
        expect(card.every(Boolean)).toBe(true);
        expect(resolveGuide({ module: section.n, topic: String(i + 1) })?.topic).toBe(i + 1);
      });
    }
    expect(content.refs.every(ref => new URL(ref[2]).protocol === "https:")).toBe(true);
  });
  it("returns index by default and rejects unknown or invalid pages", () => {
    expect(resolveGuide({})).toBeNull();
    expect(resolveGuide({ module: "G1" })?.topic).toBe(1);
    for (const search of [{ module: "unknown" }, { module: "G1", topic: "0" }, { module: "G1", topic: "100" }, { module: "G1", topic: ["1", "2"] }, { topic: "1" }]) expect(resolveGuide(search)).toBeUndefined();
    expect(guideHref("/guest", "G9", 2)).toBe("/guest/ai-engineering?module=G9&topic=2");
  });
});
