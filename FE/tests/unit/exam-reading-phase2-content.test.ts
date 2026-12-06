import { describe, expect, it } from "vitest";
import { b1Part5Sets, b1b2Part6Sets, ieltsSets, multiSets, phase2ReadingSets, starterReadingSets } from "@/features/reading/exam-reading-sets";
import {
  blankEvidence, contextText, groupOptions, officialPace, passageText, questionCount, renderBlanks, timedMinutes, validateExamReading,
  type IeltsGroup, type IeltsSet, type MultiSet, type Part6Set, type TextItem,
} from "@/features/reading/exam-reading";
import { matchesExamAnswer, withinWordLimit } from "@/features/listening/exam-listening-logic";

// READING-005: every set is checked, not a hand-picked one.
describe("READING-005 content volume and levels (AC1)", () => {
  it("meets the minimum numbers", () => {
    expect(b1Part5Sets.flatMap(set => set.items).length).toBeGreaterThanOrEqual(150);
    expect(b1b2Part6Sets.length).toBeGreaterThanOrEqual(12);
    expect(multiSets.length).toBeGreaterThanOrEqual(10);
    expect(ieltsSets.length).toBeGreaterThanOrEqual(12);
  });
  it("tags every Phase 2 set B1 or B2, Part 5 at B1, with unique ids, and passes the validator", () => {
    const ids = [...starterReadingSets, ...phase2ReadingSets].map(set => set.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const set of phase2ReadingSets) expect(["B1", "B2"], set.id).toContain(set.level);
    for (const set of b1Part5Sets) expect(set.level).toBe("B1");
    for (const sets of [b1b2Part6Sets, multiSets, ieltsSets]) for (const level of ["B1", "B2"]) expect(sets.some(set => set.level === level), level).toBe(true);
    expect(validateExamReading(phase2ReadingSets)).toEqual([]);
  });
});

describe("Part 5 at B1", () => {
  const items = b1Part5Sets.flatMap(set => set.items);
  it("tests each of the ten points 15 times, once per set of ten", () => {
    const points = ["word-form", "tense", "preposition", "conjunction", "pronoun", "vocabulary", "passive", "relative-clause", "gerund-infinitive", "comparison"] as const;
    for (const point of points) expect(items.filter(item => item.point === point), point).toHaveLength(15);
    for (const set of b1Part5Sets) { expect(set.items).toHaveLength(10); expect(new Set(set.items.map(item => item.point)).size, set.id).toBe(10); }
  });
  it("spreads the answer letters over A–D and never repeats a sentence", () => {
    const counts = [0, 0, 0, 0]; for (const item of items) counts[item.correctIndex]++;
    for (const count of counts) expect(count).toBeGreaterThan(items.length * 0.18);
    expect(new Set(items.map(item => item.sentence)).size).toBe(items.length);
  });
});

describe("Part 6 with sentence insertion", () => {
  it("has four blanks per text, exactly one of them a whole sentence", () => {
    for (const set of b1b2Part6Sets) {
      expect(set.blanks, set.id).toHaveLength(4);
      expect(set.blanks.filter(blank => blank.point === "sentence"), set.id).toHaveLength(1);
    }
  });
  it("highlights the inserted sentence alone and fills it into the text after checking", () => {
    for (const set of b1b2Part6Sets) {
      const n = set.blanks.findIndex(blank => blank.point === "sentence") + 1;
      const answers = set.blanks.map(blank => blank.options[blank.correctIndex]);
      expect(blankEvidence(set, n)).toBe(`[${n}]`);
      expect(set.paragraphs.map(paragraph => renderBlanks(paragraph, answers)).join(" ")).toContain(renderBlanks(`[${n}]`, answers));
    }
  });
  it("validator rejects a sentence blank inside a sentence", () => {
    const bad: Part6Set = structuredClone(b1b2Part6Sets[0]);
    const n = bad.blanks.findIndex(blank => blank.point === "sentence") + 1;
    bad.paragraphs = bad.paragraphs.map(paragraph => paragraph.replace(`[${n}]`, `and [${n}] also`));
    expect(validateExamReading([bad]).map(issue => issue.message)).toContain("a sentence blank must stand alone between sentences");
  });
});

describe("Part 7 double and triple passages (AC2: feedback names the text)", () => {
  it("uses two or three texts, includes triple sets and links two texts in every set", () => {
    expect(multiSets.filter(set => set.passages.length === 3).length).toBeGreaterThanOrEqual(3);
    for (const set of multiSets) {
      expect(set.questions.some(question => new Set(question.evidence.map(ref => ref.passage)).size === 2), set.id).toBe(true);
      for (const [index] of set.passages.entries()) expect(set.questions.some(question => question.evidence.some(ref => ref.passage === index)), `${set.id} text ${index + 1}`).toBe(true);
    }
  });
  it("finds every quote in the text it names", () => {
    for (const set of multiSets) for (const question of set.questions) for (const ref of question.evidence) expect(passageText(set.passages[ref.passage]), `${set.id}/${question.id}`).toContain(ref.text);
  });
  it("validator rejects a quote attributed to the wrong text", () => {
    const bad: MultiSet = structuredClone(multiSets[0]);
    const question = bad.questions.find(item => item.evidence.length === 1)!;
    question.evidence[0].passage = question.evidence[0].passage === 0 ? 1 : 0;
    expect(validateExamReading([bad]).some(issue => issue.message.startsWith("evidence is not in text"))).toBe(true);
  });
});

describe("IELTS sets", () => {
  const groups = ieltsSets.flatMap(set => set.groups.map(group => ({ set, group })));
  it("covers both modules and every required task type", () => {
    for (const kind of ["academic", "general"]) expect(ieltsSets.some(set => set.module === kind), kind).toBe(true);
    const kinds = new Set(groups.map(({ group }) => group.type === "completion" ? group.form : group.type));
    for (const kind of ["tfng", "ynng", "headings", "information", "features", "sentence", "summary", "table", "flow-chart", "short-answer"]) expect(kinds, kind).toContain(kind);
  });
  it("proves matching answers in the right paragraph and keeps accepted answers within the word limit", () => {
    for (const { set, group } of groups) {
      if (group.type === "completion") for (const item of group.items as TextItem[]) {
        for (const answer of item.accepted) expect(withinWordLimit(answer, group.limit), `${set.id}/${item.id} ${answer}`).toBe(true);
        expect(set.paragraphs.join("\n")).toContain(item.evidence);
      }
      if (group.type === "information") for (const item of group.items) expect(set.paragraphs[item.answer], `${set.id}/${item.id}`).toContain(item.evidence);
      if (group.type === "headings") for (const item of group.items) expect(set.paragraphs[item.paragraph], `${set.id}/${item.id}`).toContain(item.evidence);
    }
  });
  it("has True/False/Not Given and Yes/No/Not Given answers in every such group, with no quote for Not Given", () => {
    for (const { set, group } of groups) if (group.type === "tfng" || group.type === "ynng") {
      const options = groupOptions(set, group);
      for (const option of options) expect(group.items.some(item => options[item.answer] === option), `${set.id} ${option}`).toBe(true);
      for (const item of group.items) expect(item.evidence === null, `${set.id}/${item.id}`).toBe(options[item.answer] === "Not Given");
    }
  });
  it("numbers context gaps in order and marks spans that are identical or apart, never half-overlapping", () => {
    for (const { set, group } of groups) if (group.type === "completion" && group.context) expect(contextText(group.context).match(/\[\d\]/g), set.id).toHaveLength(group.items.length);
    for (const set of ieltsSets) for (const paragraph of set.paragraphs) {
      const spans = [...new Set(set.groups.flatMap(group => group.items.map(item => item.evidence)).filter((text): text is string => !!text && paragraph.includes(text)))]
        .map(text => ({ at: paragraph.indexOf(text), end: paragraph.indexOf(text) + text.length, text })).sort((a, b) => a.at - b.at);
      for (let i = 1; i < spans.length; i++) expect(spans[i].at >= spans[i - 1].end, `${set.id}: “${spans[i - 1].text}” / “${spans[i].text}”`).toBe(true);
    }
  });
  it("accepts reasonable variants and rejects wrong or over-long answers (typed grading)", () => {
    expect(matchesExamAnswer("Colour", ["colour", "color"])).toBe(true);
    expect(matchesExamAnswer("COLOR.", ["colour", "color"])).toBe(true);
    expect(matchesExamAnswer("10 degrees", ["10°C", "10 degrees", "10 degrees C"])).toBe(true);
    expect(matchesExamAnswer("6 months", ["six months", "6 months"])).toBe(true);
    expect(matchesExamAnswer("size", ["colour", "color"])).toBe(false);
    expect(withinWordLimit("the colour of the glass", { words: 2, number: false })).toBe(false);
  });
  it("validator rejects a heading proved from another paragraph and an over-limit key", () => {
    const bad: IeltsSet = structuredClone(ieltsSets.find(set => set.groups.some(group => group.type === "headings"))!);
    const group = bad.groups.find(item => item.type === "headings") as Extract<IeltsGroup, { type: "headings" }>;
    group.items[0].paragraph = (group.items[0].paragraph + 1) % bad.paragraphs.length;
    const completion = bad.groups.find(item => item.type === "completion") as Extract<IeltsGroup, { type: "completion" }>;
    (completion.items[0] as TextItem).accepted = ["one two three four"];
    const messages = validateExamReading([bad]).map(issue => issue.message);
    expect(messages).toContain("evidence is not in the named paragraph");
    expect(messages.some(message => message.includes("breaks the word limit"))).toBe(true);
  });
});

describe("timed mode (AC2)", () => {
  it("scales the official pace to the set and rounds up", () => {
    expect(officialPace).toEqual({ toeic: 0.75, ielts: 1.5 });
    const part5 = b1Part5Sets[0]; expect(timedMinutes(part5)).toBe(Math.ceil(questionCount(part5) * 0.75));
    expect(timedMinutes(b1b2Part6Sets[0])).toBe(3); // 4 × 0.75 = 3 exactly
    const ielts = ieltsSets[0]; expect(timedMinutes(ielts)).toBe(Math.ceil(questionCount(ielts) * 1.5));
    for (const set of phase2ReadingSets) expect(timedMinutes(set), set.id).toBeGreaterThan(0);
  });
});
