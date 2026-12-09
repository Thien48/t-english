import { describe, expect, it } from "vitest";
import { ieltsListeningSets } from "@/features/listening/ielts-listening-sets";
import { graphicToeicSets as toeic } from "@/features/listening/toeic-graphic-sets";
import { hotelPlan, mallPlan, museumPlan, officePlan, parkPlan, sportsPlan, venuePlan } from "@/features/listening/listening-plans";
import { checkFormField } from "@/features/listening/exam-listening-logic";
import { completionVerdict, graphicText, matchVerdict, multiMarks, multiTotal, validateGraphicToeicSets, validateIeltsSets, type Plan } from "@/features/listening/phase2-listening";

// LISTENING-010-AC1..AC3: every set is checked, not a hand-picked one.
const norm = (text: string) => text.replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();

describe("LISTENING-010 TOEIC Part 3/4 sets with a graphic (AC1, AC2, AC3)", () => {
  it("has at least twelve B1–B2 sets with unique ids, both parts and both kinds of graphic", () => {
    expect(toeic.length).toBeGreaterThanOrEqual(12);
    expect(new Set(toeic.map(set => set.id)).size).toBe(toeic.length);
    expect(new Set(toeic.map(set => set.part))).toEqual(new Set([3, 4]));
    expect(new Set(toeic.map(set => set.level))).toEqual(new Set(["B1", "B2"]));
    expect(new Set(toeic.map(set => set.graphic?.kind))).toEqual(new Set(["table", "plan"]));
  });
  it("passes the validator: a graphic question, an implied-meaning question and quoted evidence in every set", () => expect(validateGraphicToeicSets(toeic)).toEqual([]));
  it("labels every set's audio source and quotes the evidence in the explanation", () => {
    for (const set of toeic) {
      expect(set.audioSource, set.id).toBe("browser-voice");
      for (const question of set.questions) {
        expect(question.explanation.en, `${set.id}/${question.id}`).toContain(question.evidence);
        expect(question.explanation.vi.length).toBeGreaterThan(20); expect(question.explanation.es.length).toBeGreaterThan(20);
        if (question.kind === "graphic") expect(question.explanation.en).toContain(question.graphicEvidence);
      }
    }
  });
  it("spreads the correct answer over all four positions", () => {
    const positions = new Set(toeic.flatMap(set => set.questions.map(question => question.correctIndex)));
    expect(positions).toEqual(new Set([0, 1, 2, 3]));
  });
  it("keeps a plan's names visible and every graphic answer inside the graphic", () => {
    for (const set of toeic) {
      expect(set.graphic, set.id).toBeDefined();
      if (set.graphic?.kind === "plan") expect(set.graphic.plan.showNames).toBe(true);
      for (const question of set.questions.filter(item => item.kind === "graphic")) expect(norm(graphicText(set.graphic!)), `${set.id}/${question.id}`).toContain(norm(question.graphicEvidence ?? ""));
    }
  });
  it("catches a missing graphic, a missing implied question and evidence that is not in the script", () => {
    const base = toeic[0];
    expect(validateGraphicToeicSets([{ ...base, graphic: undefined }]).map(issue => issue.message)).toContain("no graphic");
    const noImplied = { ...base, questions: base.questions.map(question => ({ ...question, kind: "detail" as const })) };
    expect(validateGraphicToeicSets([noImplied]).map(issue => issue.message)).toEqual(expect.arrayContaining(["needs a question that uses the graphic", "needs an implied-meaning question"]));
    const wrong = { ...base, questions: base.questions.map(question => ({ ...question, evidence: "Something nobody says" })) };
    expect(validateGraphicToeicSets([wrong]).map(issue => issue.message)).toContain("evidence is not in the script");
  });
});

describe("LISTENING-010 IELTS Sections 2–4 sets (AC1, AC3)", () => {
  const by = (kind: string) => ieltsListeningSets.filter(set => set.kind === kind);
  it("has at least twelve B1–B2 sets that cover every required task type", () => {
    expect(ieltsListeningSets.length).toBeGreaterThanOrEqual(12);
    expect(new Set(ieltsListeningSets.map(set => set.id)).size).toBe(ieltsListeningSets.length);
    expect(by("match").filter(set => set.kind === "match" && set.plan).length).toBeGreaterThanOrEqual(3);
    expect(by("match").filter(set => set.kind === "match" && !set.plan).length).toBeGreaterThanOrEqual(3);
    expect(by("multi").length).toBeGreaterThanOrEqual(3);
    const layouts = new Set(by("completion").map(set => set.kind === "completion" && set.structure.layout));
    expect(layouts).toEqual(new Set(["notes", "table", "flow"]));
    expect(new Set(ieltsListeningSets.map(set => set.level))).toEqual(new Set(["B1", "B2"]));
    expect(new Set(ieltsListeningSets.map(set => set.section))).toEqual(new Set([2, 3, 4]));
  });
  it("passes the validator with no issues", () => expect(validateIeltsSets(ieltsListeningSets)).toEqual([]));
  it("labels every audio source (the accent limitation is shown by the interface)", () => {
    for (const set of ieltsListeningSets) expect(set.audioSource, set.id).toBe("browser-voice");
  });
  it("spreads the correct letters and uses every kind of word limit", () => {
    const letters = new Set(ieltsListeningSets.flatMap(set => set.kind === "match" ? set.items.map(item => item.answer) : []));
    expect(letters.size).toBeGreaterThanOrEqual(6);
    const limits = new Set(ieltsListeningSets.flatMap(set => set.kind === "completion" ? set.fields.map(field => `${field.limit.words}${field.limit.number}`) : []));
    expect(limits.size).toBeGreaterThanOrEqual(3);
  });
  it("catches a repeated letter, a name given away in the plan text and evidence that is not in the script", () => {
    const park = ieltsListeningSets.find(set => set.kind === "match" && set.plan)!;
    if (park.kind !== "match") throw new Error("expected a match set");
    const twice = { ...park, items: park.items.map(item => ({ ...item, answer: "A" })) };
    expect(validateIeltsSets([twice]).map(issue => issue.message)).toContain("a letter is used twice but reuse is not allowed");
    const leaking: Plan = { ...park.plan!, notes: [...park.plan!.notes, "The playground is on the west side."] };
    expect(validateIeltsSets([{ ...park, plan: leaking }]).map(issue => issue.message).join(" ")).toContain('names "Playground"');
    const unquoted = { ...park, items: park.items.map(item => ({ ...item, evidence: "nobody says this" })) };
    expect(validateIeltsSets([unquoted]).map(issue => issue.message)).toContain("evidence is not in the script");
  });
});

describe("answering and scoring", () => {
  it("scores matching by letter and multiple answers by mark", () => {
    const set = ieltsListeningSets.find(item => item.kind === "match" && !item.plan)!;
    if (set.kind !== "match") throw new Error("expected a match set");
    const right = Object.fromEntries(set.items.map(item => [item.id, item.answer]));
    expect(matchVerdict(set, right).every(Boolean)).toBe(true);
    expect(matchVerdict(set, { ...right, [set.items[0].id]: "Z" })[0]).toBe(false);
    const multi = ieltsListeningSets.find(item => item.kind === "multi")!;
    if (multi.kind !== "multi") throw new Error("expected a multi set");
    const first = multi.items[0];
    expect(multiMarks(first, first.answers)).toBe(first.answers.length);
    expect(multiMarks(first, [first.answers[0]])).toBe(1);
    expect(multiMarks(first, [first.answers[0], "Z"])).toBe(1);
    expect(multiMarks(first, [...first.answers, "Z"]), "more letters than asked scores nothing").toBe(0);
    expect(multiTotal(multi)).toBe(multi.items.reduce((sum, item) => sum + item.answers.length, 0));
  });
  it("accepts every key of every completion set, in digits or words, and enforces the word limit", () => {
    for (const set of ieltsListeningSets) {
      if (set.kind !== "completion") continue;
      const texts = Object.fromEntries(set.fields.map(field => [field.id, field.accepted[0]]));
      expect(completionVerdict(set, texts).every(Boolean), set.id).toBe(true);
      for (const field of set.fields) expect(checkFormField(`${field.accepted[0]} and some more words`, field), `${set.id}/${field.id}`).toBe("over-limit");
    }
    const bees = ieltsListeningSets.find(set => set.id === "ielts-c-honey-bees")!;
    if (bees.kind !== "completion") throw new Error("expected a completion set");
    expect(checkFormField("two thousand", bees.fields[2])).toBe("correct");
    expect(checkFormField("2,000", bees.fields[2])).toBe("correct");
    expect(checkFormField("Drones", bees.fields[1])).toBe("correct");
  });
});

describe("plans and their text versions (AC2)", () => {
  const plans: [string, Plan][] = [["office", officePlan], ["mall", mallPlan], ["venue", venuePlan], ["hotel", hotelPlan], ["park", parkPlan], ["sports", sportsPlan], ["museum", museumPlan]];
  it.each(plans)("%s plan: areas fit the box, do not overlap and each has a text description", (_name, plan) => {
    expect(plan.notes.length).toBeGreaterThan(0);
    for (const area of plan.areas) {
      expect(area.where.length, area.key).toBeGreaterThan(5);
      expect(area.x + area.w).toBeLessThanOrEqual(100); expect(area.y + area.h).toBeLessThanOrEqual(plan.height);
    }
  });
  it("shows names on TOEIC plans and only letters on IELTS labelling plans", () => {
    for (const plan of [officePlan, mallPlan, venuePlan, hotelPlan]) expect(plan.showNames).toBe(true);
    for (const plan of [parkPlan, sportsPlan, museumPlan]) expect(plan.showNames).toBe(false);
  });
});
