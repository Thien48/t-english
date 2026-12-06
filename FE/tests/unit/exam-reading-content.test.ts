import { describe, expect, it } from "vitest";
import { starterReadingSets as examReadingSets, noticeSets, part5Sets, part6Sets, part7Sets, tfngSets } from "@/features/reading/exam-reading-sets";
import { blankSentence, fillPart5, grammarPoints, passageText, renderBlanks, validateExamReading } from "@/features/reading/exam-reading";

// READING-004-AC1: every set is checked, not a hand-picked one.
describe("READING-004 content volume and tagging (AC1)", () => {
  it("meets the minimum numbers", () => {
    expect(part5Sets.flatMap(set => set.items)).toHaveLength(120);
    expect(part6Sets).toHaveLength(8);
    for (const set of part6Sets) expect(set.blanks).toHaveLength(4);
    expect(part7Sets).toHaveLength(10);
    expect(noticeSets).toHaveLength(8);
    expect(tfngSets).toHaveLength(6);
  });
  it("tags every set A1–A2+ with unique ids and passes the validator", () => {
    const ids = examReadingSets.map(set => set.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const set of examReadingSets) expect(["A1", "A2", "A2+"], set.id).toContain(set.level);
    for (const level of ["A1", "A2", "A2+"]) expect(examReadingSets.some(set => set.level === level), level).toBe(true);
    expect(validateExamReading(examReadingSets)).toEqual([]);
  });
});

describe("Part 5 tagged by tested point", () => {
  const items = part5Sets.flatMap(set => set.items);
  it("covers word form, tense, prepositions, conjunctions and pronouns equally", () => {
    for (const point of ["word-form", "tense", "preposition", "conjunction", "pronoun"] as const) expect(items.filter(item => item.point === point), point).toHaveLength(24);
    for (const item of items) expect(grammarPoints).toContain(item.point);
  });
  it("has four different options, one blank and answer letters spread over A–D", () => {
    const positions = new Map<number, number>();
    for (const item of items) { expect(new Set(item.options).size, item.id).toBe(4); expect(item.sentence.split("____")).toHaveLength(2); positions.set(item.correctIndex, (positions.get(item.correctIndex) ?? 0) + 1); }
    expect(positions.size).toBe(4);
    for (const count of positions.values()) expect(count).toBeGreaterThan(items.length * 0.15);
  });
  it("fills the blank with the chosen option", () => {
    const item = part5Sets[0].items[0];
    expect(fillPart5(item.sentence, item.options[item.correctIndex])).not.toContain("____");
    expect(fillPart5(item.sentence, null)).toBe(item.sentence);
  });
  it("gives each set ten items with two per tested point", () => {
    for (const set of part5Sets) { expect(set.items).toHaveLength(10); for (const point of ["word-form", "tense", "preposition", "conjunction", "pronoun"]) expect(set.items.filter(item => item.point === point), `${set.id} ${point}`).toHaveLength(2); }
  });
});

describe("Part 6 text completion", () => {
  it("marks four blanks, finds each blank's sentence and renders them", () => {
    for (const set of part6Sets) {
      const text = set.paragraphs.join(" ");
      for (let n = 1; n <= 4; n++) { expect(text, `${set.id} [${n}]`).toContain(`[${n}]`); expect(blankSentence(set.paragraphs, n), `${set.id} ${n}`).toContain(`[${n}]`); }
    }
    const set = part6Sets[0];
    expect(renderBlanks(set.paragraphs[0])).toContain("(1) ____");
    expect(renderBlanks(set.paragraphs[0], set.blanks.map(blank => blank.options[blank.correctIndex]))).toContain("(1) will have");
  });
});

describe("evidence (AC2)", () => {
  it("quotes passage text for every answer except Not Given, which names no evidence", () => {
    for (const set of [...part7Sets, ...noticeSets, ...tfngSets]) {
      const text = passageText(set);
      for (const question of set.questions) {
        const answer = question.options[question.correctIndex];
        if (set.variant === "tfng" && answer === "Not Given") { expect(question.evidence, `${set.id}/${question.id}`).toBeNull(); expect(question.explanation.en).toMatch(/Not Given/); }
        else { expect(text, `${set.id}/${question.id}`).toContain(question.evidence); expect(question.explanation.en).toContain(question.evidence); }
      }
    }
  });
  it("has True, False and Not Given in every T/F/NG set and True and False in every notice set", () => {
    for (const set of tfngSets) for (const answer of ["True", "False", "Not Given"]) expect(set.questions.some(question => question.options[question.correctIndex] === answer), `${set.id} ${answer}`).toBe(true);
    for (const set of noticeSets) for (const answer of ["True", "False"]) expect(set.questions.some(question => question.options[question.correctIndex] === answer), `${set.id} ${answer}`).toBe(true);
  });
  it("validator catches a missing evidence quote and a bad answer", () => {
    const bad = structuredClone(part7Sets[0]); bad.questions[0].evidence = "this text is not in the passage"; bad.questions[1].correctIndex = 9;
    expect(validateExamReading([bad]).map(issue => issue.message)).toEqual(["evidence is not in the passage", "answer out of range"]);
  });
});
