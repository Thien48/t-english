import { describe, expect, it } from "vitest";
import { englishCourse } from "@/features/course/content";
import { validateCourse } from "@/features/course/validate";
import { allGrammarPoints, grammarItems, grammarPoints } from "@/features/grammar/points";
import { isReviewed, scramble } from "@/features/grammar/model";
import { extraDrills } from "@/features/grammar/extra-drills";
import { checkDrill, expectedAnswer } from "@/features/grammar/check";

// GRAMMAR-001-AC1/AC2: the A1–A2 inventory, its drills and the COURSE-002 validator.
describe("grammar content", () => {
  it("keeps Advanced separate from reviewed Easy course drills with unique, answerable IDs", () => {
    const selected = grammarPoints.find(point => point.id === "grammar.a1.prepositions-time")!;
    const advanced = selected.advanced!;
    expect(advanced).toHaveLength(8);
    expect(allGrammarPoints.filter(point => point.advanced?.length)).toEqual([selected]);
    expect(new Set(advanced.map(drill => drill.mode))).toEqual(new Set(["choice", "gap", "order", "error"]));
    const allIds = [...allGrammarPoints.flatMap(point => [...point.drills, ...extraDrills(point), ...(point.advanced ?? [])])].map(drill => drill.item.id);
    expect(new Set(allIds).size).toBe(allIds.length);
    expect(advanced.map(drill => drill.item.id)).toEqual(Array.from({ length: 8 }, (_, index) => `${selected.id}.advanced.${String(index + 1).padStart(2, "0")}`));
    expect(advanced.every(drill => drill.item.cefr === "B2" && drill.item.review.status === "draft")).toBe(true);
    expect(grammarItems.map(item => item.id)).toEqual(allGrammarPoints.flatMap(point => point.drills.map(drill => drill.item.id)));
    const lesson = englishCourse.lessons.find(lesson => lesson.id === selected.id)!;
    expect(lesson.itemIds).toEqual(selected.drills.map(drill => drill.item.id));
    expect(lesson.published).toBe(true);
    expect(englishCourse.items.some(item => item.id.includes(".advanced."))).toBe(false);
    for (const drill of advanced) {
      const body = drill.item.body;
      const answer = body.kind === "choice" ? { kind: "index" as const, value: body.answer }
        : body.kind === "gap" ? { kind: "text" as const, value: body.accepted[0] }
          : body.kind === "order" ? { kind: "tiles" as const, value: body.accepted[0].map(word => body.tokens.indexOf(word)) }
            : undefined;
      expect(checkDrill(drill, answer).status, drill.item.id).toBe("correct");
      if (drill.mode === "choice" && body.kind === "choice") {
        expect(body.optionNotes, drill.item.id).toHaveLength(body.options.length);
        body.optionNotes?.forEach((note, index) => {
          if (index === body.answer) expect(note).toBeNull();
          else {
            expect(note?.by).toBe("ai");
            for (const locale of ["en", "vi", "es"] as const) expect(note?.[locale]?.trim().length, `${drill.item.id} ${index} ${locale}`).toBeGreaterThan(10);
          }
        });
      }
      if (drill.mode === "error" && body.kind === "choice") {
        expect(body.options).toHaveLength(3);
        expect(body.options.every(part => part.trim().split(/\s+/).length >= 2)).toBe(true);
      }
    }
    expect(advanced.filter(drill => drill.mode === "error").map(drill => drill.item.body.kind === "choice" ? drill.item.body.answer : -1)).toEqual([0, 1, 2]);
  });
  it("passes the course validator with every grammar lesson and drill", () => {
    expect(validateCourse(englishCourse)).toEqual([]);
    expect(englishCourse.lessons.filter(lesson => lesson.slot === "grammar")).toHaveLength(allGrammarPoints.length); // A1–A2 (GRAMMAR-001) plus B1–B2 (GRAMMAR-002)
  });

  it("has at least 24 A1–A2 points in unit order with a recorded Core Inventory level", () => {
    expect(grammarPoints.length).toBeGreaterThanOrEqual(24);
    expect(grammarPoints.map(point => point.unit)).toEqual(grammarPoints.map((_, index) => index + 1));
    const order = { A1: 1, A2: 2, B1: 3, B2: 4 } as const;
    grammarPoints.forEach((point, index) => {
      expect(["A1", "A2"]).toContain(point.cefr);
      expect(point.coreInventory.wording.trim()).not.toBe("");
      if (index) expect(order[point.cefr], point.id).toBeGreaterThanOrEqual(order[grammarPoints[index - 1].cefr]);
    });
  });

  it("explains every point in EN/VI/ES with examples and Vietnamese-learner errors", () => {
    for (const point of grammarPoints) {
      for (const locale of ["en", "vi", "es"] as const) {
        expect(point.title[locale].trim(), `${point.id} title ${locale}`).not.toBe("");
        expect(point.rule[locale].trim(), `${point.id} rule ${locale}`).not.toBe("");
        for (const error of point.errors) expect(error.note[locale].trim()).not.toBe("");
      }
      expect(point.examples.length, point.id).toBeGreaterThanOrEqual(2);
      expect(point.errors.length, point.id).toBeGreaterThanOrEqual(1);
      for (const error of point.errors) expect(error.wrong).not.toBe(error.right);
    }
  });

  // A lone preposition or article as the wrong part gives the answer away ("We moved here | on | 2019."): the learner just picks the one function word.
  it("never offers a lone function word as the wrong part of an error-correction drill", () => {
    const lone = new Set(["in", "on", "at", "to", "for", "of", "by", "with", "from", "a", "an", "the"]);
    for (const point of allGrammarPoints) for (const drill of point.drills) {
      if (drill.mode !== "error" || drill.item.body.kind !== "choice") continue;
      const body = drill.item.body;
      expect(lone.has(body.options[body.answer].replace(/[.,]$/, "").toLowerCase()), `${drill.item.id}: ${body.options.join(" | ")}`).toBe(false);
    }
  });

  // Error correction must not be solvable by shape: every part is a phrase the learner has to judge, and the wrong part has no favourite position.
  it("splits error-correction drills into phrases and spreads the wrong part over all positions", () => {
    const drills = allGrammarPoints.flatMap(point => point.drills).filter(drill => drill.mode === "error");
    const positions = [0, 0, 0];
    for (const drill of drills) {
      const body = drill.item.body;
      if (body.kind !== "choice") continue;
      expect(body.options.length, drill.item.id).toBe(3);
      for (const part of body.options) expect(part.trim().split(/\s+/).length, `${drill.item.id}: ${body.options.join(" | ")}`).toBeGreaterThanOrEqual(2);
      positions[body.answer] += 1;
    }
    for (const count of positions) {
      expect(count, positions.join("/")).toBeGreaterThanOrEqual(drills.length * 0.2);
      expect(count, positions.join("/")).toBeLessThanOrEqual(drills.length * 0.45);
    }
  });

  it("gives each point at least 8 drills mixing choice, gap fill, reorder and error correction", () => {
    for (const point of grammarPoints) {
      expect(point.drills.length, point.id).toBeGreaterThanOrEqual(8);
      expect(new Set(point.drills.map(drill => drill.mode)), point.id).toEqual(new Set(["choice", "gap", "order", "error"]));
      for (const drill of point.drills) {
        const body = drill.item.body;
        if (body.kind === "gap") expect(body.prompt, drill.item.id).toContain("___");
        if (drill.mode === "choice" && body.kind === "choice") expect(body.prompt.includes("___") || body.prompt.startsWith("Choose"), drill.item.id).toBe(true);
        if (body.kind === "order") expect(body.tokens.join(" "), drill.item.id).not.toBe(body.accepted[0].join(" "));
      }
    }
    expect(grammarPoints.flatMap(point => point.drills).filter(drill => drill.item.exam.exam === "toeic").length).toBeGreaterThanOrEqual(8);
  });

  it("publishes each lesson only with reviewed drills that name a reviewer and a date (GRAMMAR-001-V3)", () => {
    for (const point of grammarPoints) {
      for (const drill of point.drills) expect(drill.item.review, drill.item.id).toMatchObject({ status: "reviewed", reviewer: "Project owner", reviewedOn: "2026-11-30" });
      expect(isReviewed(point)).toBe(true);
    }
    const grammarLessons = englishCourse.lessons.filter(lesson => lesson.slot === "grammar" && grammarPoints.some(point => point.id === lesson.id)); // GRAMMAR-001 only
    expect(grammarLessons.every(lesson => lesson.published)).toBe(true);
    // A draft drill would make the validator reject the published lesson.
    const [first] = grammarLessons;
    const items = englishCourse.items.map(item => item.id === first.itemIds[0] ? { ...item, review: { status: "draft" as const } } : item);
    expect(validateCourse({ ...englishCourse, items }).map(issue => issue.rule)).toEqual(["unreviewed-published"]);
  });

  it("accepts its own answer key for every drill", () => {
    for (const point of grammarPoints) for (const drill of point.drills) {
      const body = drill.item.body;
      const answer = body.kind === "choice" ? { kind: "index" as const, value: body.answer }
        : body.kind === "gap" ? { kind: "text" as const, value: body.accepted[0] }
          : body.kind === "order" ? { kind: "tiles" as const, value: body.accepted[0].map(word => body.tokens.indexOf(word)) }
            : undefined;
      expect(checkDrill(drill, answer), drill.item.id).toEqual({ status: "correct", expected: expectedAnswer(drill) });
    }
  });

  it("scrambles tiles deterministically and never in the original order", () => {
    const words = ["Is", "your", "teacher", "from", "London?"];
    expect(scramble(words)).toEqual(scramble(words));
    expect(scramble(words)).not.toEqual(words);
    expect(scramble(words).toSorted()).toEqual(words.toSorted());
  });
});
