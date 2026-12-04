import { describe, expect, it } from "vitest";
import { dictationSets, formSets, isExamSet, photoSets, starterListeningSets } from "@/features/listening/exam-starter-sets";
import { starterToeicSets } from "@/features/listening/starter-toeic-sets";
import { checkFormField, matchesExamAnswer, validateExamSets, type ExamListeningSet } from "@/features/listening/exam-listening-logic";
import { photoSceneIds } from "@/features/listening/components/photo-scenes";

// LISTENING-009-AC1/AC2: every set is checked, not a hand-picked one.
const exam = starterListeningSets.filter(isExamSet) as ExamListeningSet[];
const norm = (text: string) => text.replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();

describe("LISTENING-009 content volume and tagging (AC1)", () => {
  it("meets the minimum number of sets per item type", () => {
    expect(dictationSets.length).toBeGreaterThanOrEqual(6);
    expect(photoSets.length).toBeGreaterThanOrEqual(6);
    expect(starterToeicSets.filter(set => set.part === 2).length).toBeGreaterThanOrEqual(10);
    expect(starterToeicSets.filter(set => set.part !== 2).length).toBeGreaterThanOrEqual(6);
    expect(formSets.length).toBeGreaterThanOrEqual(6);
  });
  it("tags every set A1–A2+ and uses unique ids", () => {
    const ids = starterListeningSets.map(set => set.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const set of starterListeningSets) expect(["A1", "A2", "A2+"], set.id).toContain(set.level);
    for (const level of ["A1", "A2", "A2+"]) expect(starterListeningSets.some(set => set.level === level), level).toBe(true);
  });
  it("passes the validator with no issues", () => expect(validateExamSets(exam)).toEqual([]));
  it("labels the audio source of every set", () => {
    for (const set of starterListeningSets) expect(set.audioSource, set.id).toBe("browser-voice");
  });
});

describe("dictation and forms (AC2)", () => {
  it("accepts every key written as digits, words and in alternative forms", () => {
    for (const set of dictationSets) for (const item of set.items) for (const answer of item.accepted) expect(matchesExamAnswer(answer, item.accepted), `${set.id}/${item.id}`).toBe(true);
    const phone = dictationSets[1].items[0];
    expect(matchesExamAnswer("0712 345 678", phone.accepted)).toBe(true);
    expect(matchesExamAnswer("oh seven one two three four five six seven eight", phone.accepted)).toBe(true);
    expect(matchesExamAnswer("0712 345 679", phone.accepted)).toBe(false);
    expect(matchesExamAnswer("twenty five", dictationSets[0].items[2].accepted)).toBe(true);
    expect(matchesExamAnswer("b-r-o-w-n", dictationSets[2].items[0].accepted)).toBe(true);
    expect(matchesExamAnswer("quarter to six", dictationSets[4].items[1].accepted)).toBe(true);
    expect(matchesExamAnswer("23rd June", dictationSets[5].items[2].accepted)).toBe(true);
  });
  it("marks every form key correct and an over-limit variant over the limit", () => {
    for (const set of formSets) for (const field of set.fields) {
      expect(checkFormField(field.accepted[0], field), `${set.id}/${field.id}`).toBe("correct");
      expect(checkFormField(`${field.accepted[0]} extra words here now`, field), `${set.id}/${field.id}`).toBe("over-limit");
    }
  });
  it("quotes evidence that is really in the script", () => {
    for (const set of formSets) {
      const script = norm(set.lines.map(line => line.text).join(" "));
      for (const field of set.fields) expect(script, `${set.id}/${field.id}`).toContain(norm(field.evidence));
    }
  });
});

describe("photographs (Part 1)", () => {
  it("has four distinct statements, a known scene and a spread of answer positions", () => {
    const positions = new Set<number>(), scenes = new Set<string>();
    for (const set of photoSets) for (const item of set.items) {
      expect(new Set(item.statements).size, `${set.id}/${item.id}`).toBe(4);
      expect(photoSceneIds, item.scene).toContain(item.scene); scenes.add(item.scene); positions.add(item.correctIndex);
      for (const text of Object.values(item.description)) expect(text.length).toBeGreaterThan(10);
    }
    expect(positions.size).toBe(4);
    expect(scenes.size).toBeGreaterThanOrEqual(12);
  });
});

describe("Part 2–4 starter sets", () => {
  it("keeps exam shape and quotes script evidence for every Part 3/4 answer", () => {
    const positions = new Set<number>();
    for (const set of starterToeicSets) {
      if (set.part === 2) {
        for (const item of set.items) { expect(item.responses).toHaveLength(3); expect(new Set(item.responses).size, item.id).toBe(3); positions.add(item.correctIndex); for (const text of Object.values(item.explanation)) expect(text.length).toBeGreaterThan(20); }
      } else {
        const script = norm(set.lines.map(line => line.text).join(" "));
        expect(set.questions).toHaveLength(3);
        for (const question of set.questions) {
          expect(question.options).toHaveLength(4); expect(new Set(question.options).size, question.id).toBe(4); positions.add(question.correctIndex);
          expect(question.evidence, `${set.id}/${question.id}`).toBeTruthy(); expect(script, `${set.id}/${question.id}`).toContain(norm(question.evidence ?? ""));
          expect(question.explanation.en).toContain(question.evidence);
        }
      }
    }
    expect(positions.size).toBeGreaterThanOrEqual(3);
  });
});
