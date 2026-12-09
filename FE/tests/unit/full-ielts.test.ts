import { describe, expect, it } from "vitest";
import { countAnswerParts, textSupportsAnswer, withinWordLimit } from "@/features/listening/exam-listening-logic";
import { FULL_ITEMS, FULL_MINUTES, buildFullSection, fullListeningQuestions, fullReadingQuestions, optionsOf, type FullGroup, type FullItem } from "@/features/tests/full-ielts";
import { fullListeningForm } from "@/features/tests/full-ielts-listening";
import { fullReadingForms } from "@/features/tests/full-ielts-reading";
import { isCorrect, scoreTest } from "@/features/tests/test-logic";

// TEST-002-AC1/AC2: the full-length forms are complete, keyed, supported by their text, and score by part.
const normal = (text: string) => text.replace(/[’']/g, "'").toLowerCase();

function checkGroup(group: FullGroup, source: string, label: string) {
  expect(group.instruction.en && group.instruction.vi && group.instruction.es, label).toBeTruthy();
  for (const item of group.items) checkItem(group, item, source, `${label} ${item.id}`);
}

function checkItem(group: FullGroup, item: FullItem, source: string, label: string) {
  expect(item.prompt.trim(), label).not.toBe("");
  // The evidence is quoted from the script or passage.
  expect(normal(source), label).toContain(normal(item.evidence));
  if (item.kind === "choice") {
    const options = optionsOf(group, item);
    expect(options.length, label).toBeGreaterThanOrEqual(3);
    expect(new Set(options).size, label).toBe(options.length);
    expect(item.answer, label).toBeGreaterThanOrEqual(0);
    expect(item.answer, label).toBeLessThan(options.length);
  } else {
    expect(item.accepted.length, label).toBeGreaterThan(0);
    for (const answer of item.accepted) expect(withinWordLimit(answer, item.limit), `${label} ${answer} ${JSON.stringify(countAnswerParts(answer))}`).toBe(true);
    // The key is said or written in the evidence.
    expect(textSupportsAnswer(item.evidence, item.accepted[0]), label).toBe(true);
  }
}

describe("full Listening form", () => {
  it("has 40 items in 4 parts of 10, numbered 1–40", () => {
    expect(fullListeningForm.parts.map(part => part.groups.flatMap(group => group.items).length)).toEqual([10, 10, 10, 10]);
    const ids = fullListeningForm.parts.flatMap(part => part.groups.flatMap(group => group.items.map(item => item.id)));
    expect(ids).toEqual(Array.from({ length: FULL_ITEMS }, (_, at) => `q${at + 1}`));
  });
  it("every item is keyed and supported by its script", () => {
    for (const part of fullListeningForm.parts) {
      const script = part.lines.map(line => line.text).join(" ");
      for (const group of part.groups) checkGroup(group, script, part.id);
    }
  });
  it("Parts 1 and 2 are social, 3 is a discussion and 4 a monologue", () => {
    const speakers = fullListeningForm.parts.map(part => new Set(part.lines.map(line => line.speaker)).size);
    expect(speakers).toEqual([2, 1, 2, 1]);
  });
});

for (const [variant, form] of Object.entries(fullReadingForms)) describe(`full Reading form: ${variant}`, () => {
  it("has 40 items over 3 sections, numbered 1–40", () => {
    expect(form.variant).toBe(variant);
    expect(form.sections).toHaveLength(3);
    const ids = form.sections.flatMap(section => section.groups.flatMap(group => group.items.map(item => item.id)));
    expect(ids).toEqual(Array.from({ length: FULL_ITEMS }, (_, at) => `q${at + 1}`));
    for (const section of form.sections) expect(section.groups.flatMap(group => group.items).length).toBeGreaterThanOrEqual(13);
  });
  it("every item is keyed and supported by its passage", () => {
    for (const section of form.sections) for (const group of section.groups) checkGroup(group, section.paragraphs.join(" "), section.id);
  });
});

describe("full test questions", () => {
  it("convert to unique test questions that score per part", async () => {
    const listening = fullListeningQuestions(fullListeningForm);
    const reading = fullReadingQuestions(fullReadingForms.academic);
    const all = [...listening, ...reading];
    expect(new Set(all.map(question => question.id)).size).toBe(80);
    for (const question of all) {
      const key = question.kind === "choice" ? question.answer : question.accepted![0];
      expect(isCorrect(question, key), question.id).toBe(true);
    }
    expect(new Set(listening.filter(question => question.part === "ielts-s2").map(question => question.audioKey)).size).toBe(1);
    const answers = Object.fromEntries(listening.filter(question => question.part === "ielts-s1").map(question => [question.id, question.accepted![0]]));
    const score = scoreTest(listening, answers);
    expect(score.byPart).toEqual([{ part: "ielts-s1", correct: 10, total: 10 }, { part: "ielts-s2", correct: 0, total: 10 }, { part: "ielts-s3", correct: 0, total: 10 }, { part: "ielts-s4", correct: 0, total: 10 }]);
    expect((await buildFullSection("general_training", "reading")).map(question => question.part)).toContain("ielts-p3");
  });
  it("uses the official Reading time", () => { expect(FULL_MINUTES.reading).toBe(60); });
  it("over-limit answers are wrong", () => {
    const question = fullListeningQuestions(fullListeningForm)[0];
    expect(isCorrect(question, "Daniel Kowalski")).toBe(false);
  });
});
