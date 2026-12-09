import { describe, expect, it } from "vitest";
import { buildToeicFullSection, TOEIC_FULL_MINUTES, TOEIC_PART_COUNTS, toeicListeningQuestions, toeicReadingQuestions } from "@/features/tests/full-toeic";
import { toeicListeningForm } from "@/features/tests/full-toeic-listening";
import { toeicReadingForm } from "@/features/tests/full-toeic-reading";
import { photoSceneIds } from "@/features/listening/components/photo-scenes";
import { readiness, scoreTest } from "@/features/tests/test-logic";

// COURSE-004-AC2: one full-length TOEIC-format Listening & Reading form, 200 items in the official part counts.
const listening = toeicListeningQuestions(toeicListeningForm);
const reading = toeicReadingQuestions(toeicReadingForm);
const all = [...listening, ...reading];
const number = (prompt: string) => Number(prompt.split(".")[0]);
const normal = (text: string) => text.replace(/[“”"]/g, "\"").replace(/\s+/g, " ").toLowerCase();

describe("full TOEIC form", () => {
  it("has 200 items numbered 1–200 in the official part counts and timing", () => {
    expect(all.map(question => number(question.prompt))).toEqual(Array.from({ length: 200 }, (_, at) => at + 1));
    const parts = ["toeic-l1", "toeic-l2", "toeic-l3", "toeic-l4", "toeic-r5", "toeic-r6", "toeic-r7"];
    expect(parts.map(part => all.filter(question => question.part === part).length)).toEqual([...TOEIC_PART_COUNTS]);
    expect(TOEIC_FULL_MINUTES).toEqual({ listening: 45, reading: 75 });
    expect(new Set(all.map(question => question.id)).size).toBe(200);
  });

  it("Parts 3 and 4 come in sets of three; Part 6 has four texts of four; Part 7 has 29 single-text items and 25 multi-text items", () => {
    for (const set of [...toeicListeningForm.part3, ...toeicListeningForm.part4]) expect(set.items, set.title).toHaveLength(3);
    expect(toeicReadingForm.part6.map(text => text.items.length)).toEqual([4, 4, 4, 4]);
    const single = toeicReadingForm.part7.filter(set => set.documents.length === 1), double = toeicReadingForm.part7.filter(set => set.documents.length === 2), triple = toeicReadingForm.part7.filter(set => set.documents.length === 3);
    expect(single.flatMap(set => set.items)).toHaveLength(29);
    expect(double.map(set => set.items.length)).toEqual([5, 5]);
    expect(triple.map(set => set.items.length)).toEqual([5, 5, 5]);
  });

  it("every item has a valid key, distinct options and evidence; Part 2 has three options, the rest four", () => {
    for (const question of all) {
      const n = number(question.prompt);
      expect(question.options, `${n}`).toHaveLength(question.part === "toeic-l2" ? 3 : 4);
      expect(new Set(question.options).size, `${n}`).toBe(question.options!.length);
      expect(question.answer! >= 0 && question.answer! < question.options!.length, `${n}`).toBe(true);
      expect(question.evidence?.length, `${n}`).toBeGreaterThan(5);
    }
  });

  it("answer keys are spread over the letters (no letter under 15% or over 35% in a section)", () => {
    for (const section of [listening.filter(question => question.part !== "toeic-l2"), reading]) {
      const counts = [0, 1, 2, 3].map(letter => section.filter(question => question.answer === letter).length / section.length);
      for (const share of counts) { expect(share).toBeGreaterThanOrEqual(0.15); expect(share).toBeLessThanOrEqual(0.35); }
    }
    const two = listening.filter(question => question.part === "toeic-l2");
    for (const letter of [0, 1, 2]) expect(two.filter(question => question.answer === letter).length).toBeGreaterThanOrEqual(7);
  });

  it("Part 1 uses existing pictures and reads the four statements; Part 2 reads the question and three responses", () => {
    for (const item of toeicListeningForm.part1) expect(photoSceneIds).toContain(item.scene);
    for (const question of listening.slice(0, 6)) { expect(question.scene).toBeDefined(); expect(question.audio).toHaveLength(5); expect(question.options).toEqual(["(A)", "(B)", "(C)", "(D)"]); }
    for (const question of listening.slice(6, 31)) expect(question.audio).toHaveLength(5);
  });

  it("quoted listening evidence is said in the script, and graphic questions have a graphic", () => {
    for (const set of [...toeicListeningForm.part3, ...toeicListeningForm.part4]) {
      const script = normal(set.lines.map(line => line.text).join(" "));
      for (const item of set.items) {
        if (/look at the graphic/i.test(item.prompt)) expect(set.graphic, `${item.n}`).toBeDefined();
        // Evidence is a quote, or quotes joined by "..." and speaker tags, with an optional graphic note in brackets.
        const quotes = item.evidence.replace(/\(.*?\)$/, "").replace(/\b[WM]: /g, "").split(/\.\.\.|…/).map(part => normal(part).trim().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "")).filter(part => part.length > 8);
        for (const quote of quotes) expect(script, `${item.n}: ${quote}`).toContain(quote);
      }
    }
  });

  it("Part 6 marks each blank in its text and Part 7 insertion items name the [1]–[4] positions", () => {
    for (const text of toeicReadingForm.part6) for (const item of text.items) expect(text.paragraphs.join(" "), `${item.n}`).toContain(`-- (${item.n}) --`);
    for (const set of toeicReadingForm.part7) for (const item of set.items.filter(entry => entry.options[0] === "[1]")) {
      const body = set.documents.flat().join(" ");
      for (const mark of ["[1]", "[2]", "[3]", "[4]"]) expect(body, `${item.n}`).toContain(mark);
    }
  });

  it("loads each section on demand and scores per part with a readiness label, never a scaled score", async () => {
    const [l, r] = await Promise.all([buildToeicFullSection("listening"), buildToeicFullSection("reading")]);
    expect(l).toHaveLength(100); expect(r).toHaveLength(100);
    const answers = Object.fromEntries([...l, ...r].map(question => [question.id, question.answer]));
    const score = scoreTest([...l, ...r], answers);
    expect(score.byPart.map(part => [part.part, part.total])).toEqual([["toeic-l1", 6], ["toeic-l2", 25], ["toeic-l3", 39], ["toeic-l4", 30], ["toeic-r5", 30], ["toeic-r6", 16], ["toeic-r7", 54]]);
    expect(readiness(score.correct, score.total)).toBe("ready");
  });
});
