import { describe, expect, it } from "vitest";
import { englishCourse } from "@/features/course/content";
import { validateCourse } from "@/features/course/validate";
import { allGrammarPoints, grammarPoints, phase2GrammarPoints } from "@/features/grammar/points";
import { isReviewed, scramble, type Drill } from "@/features/grammar/model";
import { checkDrill, expectedAnswer, normalizeAnswer } from "@/features/grammar/check";

// GRAMMAR-002-AC1/AC2: the B1–B2 inventory, its drills and the COURSE-002 validator. The owner reviewed every drill on 2026-12-04 (GRAMMAR-002-V3).
const locales = ["en", "vi", "es"] as const;

/** The tile indexes that spell `accepted[0]`, handling repeated words (each tile is used once). */
function tilesFor(drill: Drill): number[] {
  const body = drill.item.body; if (body.kind !== "order") throw new Error("not an order drill");
  const used = new Set<number>();
  return body.accepted[0].map(word => { const index = body.tokens.findIndex((token, at) => token === word && !used.has(at)); used.add(index); return index; });
}

describe("phase 2 grammar content (GRAMMAR-002)", () => {
  it("has at least 24 B1–B2 points in unit order after the A1–A2 points", () => {
    expect(phase2GrammarPoints.length).toBeGreaterThanOrEqual(24);
    expect(phase2GrammarPoints.map(point => point.unit)).toEqual(phase2GrammarPoints.map((_, index) => grammarPoints.length + 3 + index)); // units 29–52
    const order = { B1: 1, B2: 2 } as const;
    phase2GrammarPoints.forEach((point, index) => {
      expect(["B1", "B2"], point.id).toContain(point.cefr);
      if (index) expect(order[point.cefr as "B1" | "B2"], point.id).toBeGreaterThanOrEqual(order[phase2GrammarPoints[index - 1].cefr as "B1" | "B2"]);
    });
    expect(new Set(allGrammarPoints.map(point => point.id)).size).toBe(allGrammarPoints.length);
  });

  it("records the Core Inventory level and says plainly when a point is editorial", () => {
    for (const point of phase2GrammarPoints) {
      expect(point.coreInventory.wording.trim(), point.id).not.toBe("");
      expect(["B1", "B2"], point.id).toContain(point.coreInventory.level);
    }
    const editorial = phase2GrammarPoints.filter(point => point.coreInventory.wording.startsWith("Editorial")).map(point => point.id);
    expect(editorial).toEqual(["grammar.b2.gerund-infinitive", "grammar.b2.participle-clauses", "grammar.b2.nominalisation"]);
  });

  it("explains every point in EN/VI/ES with forms, examples and learner errors", () => {
    for (const point of phase2GrammarPoints) {
      for (const locale of locales) {
        expect(point.title[locale].trim(), `${point.id} title ${locale}`).not.toBe("");
        expect(point.rule[locale].trim().length, `${point.id} rule ${locale}`).toBeGreaterThan(60);
        for (const error of point.errors) expect(error.note[locale].trim(), `${point.id} note ${locale}`).not.toBe("");
        for (const example of point.examples) expect(example[locale].trim(), `${point.id} example ${locale}`).not.toBe("");
      }
      expect(point.forms.length, point.id).toBeGreaterThanOrEqual(3);
      expect(point.examples.length, point.id).toBeGreaterThanOrEqual(3);
      expect(point.errors.length, point.id).toBeGreaterThanOrEqual(2);
      for (const error of point.errors) expect(error.wrong).not.toBe(error.right);
    }
  });

  it("gives each point 10 drills with TOEIC Part 5/6-style items and sentence transformation, explained in EN/VI/ES", () => {
    for (const point of phase2GrammarPoints) {
      expect(point.drills.length, point.id).toBeGreaterThanOrEqual(10);
      expect(new Set(point.drills.map(drill => drill.mode)), point.id).toEqual(new Set(["choice", "gap", "order", "error", "transform"]));
      expect(point.drills.filter(drill => drill.item.exam.exam === "toeic").length, `${point.id} TOEIC`).toBeGreaterThanOrEqual(2);
      expect(point.drills.filter(drill => drill.mode === "transform").length, `${point.id} transformations`).toBeGreaterThanOrEqual(3);
      for (const drill of point.drills) for (const locale of locales) expect(drill.item.explanation[locale].trim(), `${drill.item.id} ${locale}`).not.toBe("");
    }
    expect(phase2GrammarPoints.flatMap(point => point.drills).length).toBeGreaterThanOrEqual(240);
  });

  it("builds well-formed drills", () => {
    const ids = new Set<string>(); const positions = new Map<number, number>();
    for (const point of phase2GrammarPoints) for (const drill of point.drills) {
      const body = drill.item.body; const id = drill.item.id;
      expect(ids.has(id), id).toBe(false); ids.add(id);
      if (body.kind === "gap") { expect(body.prompt, id).toContain("___"); expect(body.accepted.length, id).toBeGreaterThan(0); if (drill.mode === "transform") expect(body.prompt, id).toContain("→"); }
      if (body.kind === "choice" && drill.mode === "choice") { expect(new Set(body.options).size, id).toBe(body.options.length); expect(body.answer, id).toBeLessThan(body.options.length); expect(body.prompt.includes("___"), id).toBe(true); positions.set(body.answer, (positions.get(body.answer) ?? 0) + 1); }
      if (body.kind === "choice" && drill.mode === "error") { expect(body.answer, id).toBeLessThan(body.options.length); expect(body.options.join(" "), id).not.toBe(body.prompt); }
      if (body.kind === "order") { expect(body.tokens.join(" "), id).not.toBe(body.accepted[0].join(" ")); expect([...body.tokens].sort(), id).toEqual([...body.accepted[0]].sort()); }
    }
    expect(positions.size).toBeGreaterThanOrEqual(2);
  });

  it("accepts its own answer key for every drill and rejects a wrong one", () => {
    for (const point of phase2GrammarPoints) for (const drill of point.drills) {
      const body = drill.item.body;
      const answer = body.kind === "choice" ? { kind: "index" as const, value: body.answer }
        : body.kind === "gap" ? { kind: "text" as const, value: body.accepted[0] }
          : { kind: "tiles" as const, value: tilesFor(drill) };
      expect(checkDrill(drill, answer), drill.item.id).toEqual({ status: "correct", expected: expectedAnswer(drill) });
      if (body.kind === "gap") expect(checkDrill(drill, { kind: "text", value: "zzz" }).status, drill.item.id).toBe("incorrect");
      if (body.kind === "choice") expect(checkDrill(drill, { kind: "index", value: (body.answer + 1) % body.options.length }).status, drill.item.id).toBe("incorrect");
    }
    expect(normalizeAnswer("Had ")).toBe("had");
    expect(scramble(["a", "b", "c"])).not.toEqual(["a", "b", "c"]);
  });

  it("is reviewed and published, and still passes the course validator", () => {
    for (const point of phase2GrammarPoints) {
      expect(isReviewed(point), point.id).toBe(true);
      for (const drill of point.drills) expect(drill.item.review, drill.item.id).toMatchObject({ status: "reviewed", reviewer: "Project owner", reviewedOn: "2026-12-04" });
    }
    const lessons = englishCourse.lessons.filter(lesson => phase2GrammarPoints.some(point => point.id === lesson.id));
    expect(lessons).toHaveLength(phase2GrammarPoints.length);
    expect(lessons.every(lesson => lesson.published)).toBe(true);
    expect(validateCourse(englishCourse)).toEqual([]);
  });
});
