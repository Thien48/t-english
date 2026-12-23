import { describe, expect, it } from "vitest";
import { englishCourse } from "@/features/course/content";
import { validateCourse } from "@/features/course/validate";
import { allGrammarPoints, grammarPoints } from "@/features/grammar/points";
import { isReviewed, scramble } from "@/features/grammar/model";
import { checkDrill, expectedAnswer } from "@/features/grammar/check";

// GRAMMAR-001-AC1/AC2: the A1–A2 inventory, its drills and the COURSE-002 validator.
describe("grammar content", () => {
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
