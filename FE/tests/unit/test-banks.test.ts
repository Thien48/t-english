import { describe, expect, it } from "vitest";
import { allGrammarPoints } from "@/features/grammar/points";
import { buildCheckpoint, buildMockSection } from "@/features/tests/test-banks";
import { checkpointRange, checkpointUnits, isCorrect, marksWrongPart, optionLabel, stemText, type TestQuestion } from "@/features/tests/test-logic";

// TEST-001-AC1/AC2: what a checkpoint and each short mock section is made of.
function wellFormed(question: TestQuestion) {
  expect(question.prompt.trim(), question.id).not.toBe("");
  if (question.kind === "choice") {
    expect(question.options!.length, question.id).toBeGreaterThanOrEqual(2);
    expect(new Set(question.options).size, question.id).toBe(question.options!.length);
    expect(question.answer, question.id).toBeGreaterThanOrEqual(0);
    expect(question.answer, question.id).toBeLessThan(question.options!.length);
    expect(isCorrect(question, question.answer), question.id).toBe(true);
    expect(isCorrect(question, (question.answer! + 1) % question.options!.length), question.id).toBe(false);
  } else {
    expect(question.accepted!.length, question.id).toBeGreaterThan(0);
    expect(isCorrect(question, question.accepted![0]), question.id).toBe(true);
    expect(isCorrect(question, "zzz qqq xxx yyy"), question.id).toBe(false);
  }
}

describe("checkpoint composition", () => {
  for (const unit of checkpointUnits) {
    it(`unit ${unit}: 12 grammar and 8 vocabulary questions from units ${checkpointRange(unit).join("–")}`, async () => {
      const [from, to] = checkpointRange(unit);
      const questions = await buildCheckpoint(unit);
      expect(questions).toHaveLength(20);
      expect(questions.filter(question => question.part === "grammar")).toHaveLength(12);
      expect(questions.filter(question => question.part === "vocabulary")).toHaveLength(8);
      expect(new Set(questions.map(question => question.id)).size).toBe(20);
      for (const question of questions) {
        wellFormed(question);
        expect(question.review.unit, question.id).toBeGreaterThanOrEqual(from);
        expect(question.review.unit, question.id).toBeLessThanOrEqual(to);
      }
      // Every unit of the checkpoint is tested.
      expect(new Set(questions.map(question => question.review.unit))).toEqual(new Set(Array.from({ length: 4 }, (_, index) => from + index)));
    });
  }

  it("mixes item types: choice, gap and error-correction grammar items across the checkpoints", async () => {
    const modes = new Set<string>();
    for (const unit of checkpointUnits) for (const question of await buildCheckpoint(unit)) if (question.part === "grammar") modes.add(question.kind);
    expect(modes).toEqual(new Set(["choice", "gap"]));
    const pointUnits = allGrammarPoints.filter(point => point.unit <= 24).map(point => point.unit);
    expect(new Set(pointUnits).size).toBeGreaterThanOrEqual(20);
  });
});

describe("checkpoint items a learner can read", () => {
  it("asks vocabulary in the learner's language, with meanings in that language and the word in English", async () => {
    for (const unit of checkpointUnits) for (const question of await buildCheckpoint(unit)) if (question.part === "vocabulary") {
      const word = /“(.+)”/.exec(question.prompt)![1];
      expect(stemText(question, "vi").text, question.id).toBe(`“${word}” nghĩa là gì?`);
      expect(stemText(question, "es").text, question.id).toBe(`¿Qué significa “${word}”?`);
      expect(stemText(question, "en")).toEqual({ text: question.prompt, lang: "en" });
      expect(question.optionText, question.id).toHaveLength(question.options!.length);
      for (const content of ["en", "vi", "es"] as const) {
        const labels = question.options!.map((_, at) => optionLabel(question, at, content));
        expect(new Set(labels.map(label => label.text)).size, `${question.id} ${content}`).toBe(labels.length);
        for (const label of labels) { expect(label.lang).toBe(content); expect(label.text.trim()).not.toBe(""); }
      }
      expect(optionLabel(question, question.answer!, "en").text).toBe(question.options![question.answer!]);
    }
  });

  it("explains error finding and leaves out items whose mistake is a missing word", async () => {
    expect(marksWrongPart(["He", "teacher", "at my school."], 1, "He is a teacher at my school.")).toBe(false);
    expect(marksWrongPart(["My parents", "is", "very kind."], 1, "My parents are very kind.")).toBe(true);
    expect(marksWrongPart(["My mother", "cook", "dinner every evening."], 1, "My mother cooks dinner every evening.")).toBe(true);
    for (const unit of checkpointUnits) for (const question of await buildCheckpoint(unit)) {
      const error = question.evidence !== undefined && question.part === "grammar";
      expect(!!question.instruction, question.id).toBe(error || question.kind === "gap");
      if (question.kind === "gap") for (const content of ["en", "vi", "es"] as const) expect(question.instruction![content].length, question.id).toBeGreaterThan(10);
      if (error) {
        expect(question.instruction!.vi).toBe("Chọn phần sai trong câu.");
        expect(marksWrongPart(question.options!, question.answer!, question.evidence!), question.id).toBe(true);
      }
    }
  });
});

describe("short mock sections", () => {
  it("builds a TOEIC Listening form from Parts 2, 3 and 4 with audio", () => {
    const questions = buildMockSection("toeic", "listening");
    const parts = (id: string) => questions.filter(question => question.part === id).length;
    expect(parts("toeic-l2")).toBe(8);
    expect(parts("toeic-l3")).toBe(3);
    expect(parts("toeic-l4")).toBe(3);
    for (const question of questions) { wellFormed(question); expect(question.audio?.length, question.id).toBeGreaterThan(0); expect(question.skill).toBe("listening"); }
  });

  it("builds a TOEIC Reading form from Parts 5, 6 and 7", () => {
    const questions = buildMockSection("toeic", "reading");
    const parts = (id: string) => questions.filter(question => question.part === id).length;
    expect(parts("toeic-r5")).toBe(8);
    expect(parts("toeic-r6")).toBe(4);
    expect(parts("toeic-r7")).toBeGreaterThanOrEqual(2);
    for (const question of questions) { wellFormed(question); expect(question.skill).toBe("reading"); }
    for (const question of questions.filter(entry => entry.part === "toeic-r6")) expect(question.context?.join(" ")).toMatch(/\(1\) ____/);
  });

  it("builds IELTS Listening (form completion with word limits) and Reading (True/False/Not Given)", () => {
    const listening = buildMockSection("ielts", "listening");
    expect(listening.length).toBeGreaterThanOrEqual(8);
    for (const question of listening) { wellFormed(question); expect(question.kind).toBe("gap"); expect(question.limit).toBeDefined(); expect(question.audio?.length).toBeGreaterThan(0); }
    const reading = buildMockSection("ielts", "reading");
    expect(reading.length).toBeGreaterThanOrEqual(8);
    for (const question of reading) { wellFormed(question); expect(question.options).toEqual(["True", "False", "Not Given"]); expect(question.context?.length).toBeGreaterThan(0); }
  });

  it("varies the questions between attempts", () => {
    const ids = (random: () => number) => buildMockSection("toeic", "reading", random).map(question => question.id).join();
    let seed = 1; const lcg = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    expect(new Set([ids(Math.random), ids(Math.random), ids(lcg), ids(lcg)]).size).toBeGreaterThan(1);
  });
});
