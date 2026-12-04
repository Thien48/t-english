import { describe, expect, it } from "vitest";
import { checkFormField, countAnswerParts, limitText, matchesExamAnswer, normalizeExamAnswer, validateExamSets, withinWordLimit, type ExamListeningSet, type FormField } from "@/features/listening/exam-listening-logic";

describe("normalizeExamAnswer", () => {
  it("turns number words into digits and keeps spoken digit strings together", () => {
    expect(normalizeExamAnswer("twenty-five")).toBe("25");
    expect(normalizeExamAnswer("one hundred and ten")).toBe("110");
    expect(normalizeExamAnswer("two thousand five hundred")).toBe("2500");
    expect(normalizeExamAnswer("oh seven one two")).toBe("0712");
    expect(normalizeExamAnswer("zero seven")).toBe("07");
    expect(normalizeExamAnswer("1,250")).toBe("1250");
  });
  it("joins spelled letters in any separator and ignores case", () => {
    expect(normalizeExamAnswer("B-R-O-W-N")).toBe("brown");
    expect(normalizeExamAnswer("b r o w n")).toBe("brown");
    expect(normalizeExamAnswer("Brown")).toBe("brown");
  });
  it("reads times in digit and word forms", () => {
    for (const form of ["2:30", "2.30", "two thirty", "half past two", "2:30 "]) expect(normalizeExamAnswer(form)).toBe("2:30");
    expect(normalizeExamAnswer("quarter to four")).toBe("3:45");
    expect(normalizeExamAnswer("ten past nine")).toBe("9:10");
    expect(normalizeExamAnswer("seven o'clock")).toBe("7:00");
    expect(normalizeExamAnswer("9 pm")).toBe("9:00 pm");
  });
  it("reads dates with ordinal words or suffixes", () => {
    expect(normalizeExamAnswer("14th March")).toBe("14 march");
    expect(normalizeExamAnswer("March the fourteenth")).toBe("march 14");
    expect(normalizeExamAnswer("the third of May")).toBe("3 may");
  });
  it("matches accepted alternatives and rejects blanks and near misses", () => {
    expect(matchesExamAnswer("Twenty five", ["25"])).toBe(true);
    expect(matchesExamAnswer("grey", ["gray", "grey"])).toBe(true);
    expect(matchesExamAnswer("", ["25"])).toBe(false);
    expect(matchesExamAnswer("26", ["25"])).toBe(false);
    expect(matchesExamAnswer("x".repeat(300), ["x"])).toBe(false);
  });
});

describe("word limits", () => {
  it("counts a number as one number and a hyphenated word as one word", () => {
    expect(countAnswerParts("blue-green door")).toEqual({ words: 2, numbers: 0 });
    expect(countAnswerParts("room 12")).toEqual({ words: 1, numbers: 1 });
    expect(countAnswerParts("twenty five dollars")).toEqual({ words: 1, numbers: 1 });
    expect(countAnswerParts("10:30")).toEqual({ words: 0, numbers: 1 });
  });
  it("enforces NO MORE THAN n WORDS AND/OR A NUMBER", () => {
    const limit = { words: 2, number: true };
    expect(withinWordLimit("red car 5", limit)).toBe(true);
    expect(withinWordLimit("big red car", limit)).toBe(false);
    expect(withinWordLimit("5 6", limit)).toBe(false);
    expect(withinWordLimit("5", { words: 1, number: false })).toBe(false);
    expect(limitText(limit)).toBe("NO MORE THAN TWO WORDS AND/OR A NUMBER");
    expect(limitText({ words: 1, number: false })).toBe("NO MORE THAN ONE WORD");
    expect(limitText({ words: 0, number: true })).toBe("A NUMBER");
  });
  it("reports an over-limit answer even when it contains the key", () => {
    const field: FormField = { id: "f", label: "Name", accepted: ["Smith"], limit: { words: 1, number: false }, evidence: "Smith" };
    expect(checkFormField("Smith", field)).toBe("correct");
    expect(checkFormField("Mr Smith", field)).toBe("over-limit");
    expect(checkFormField("Jones", field)).toBe("incorrect");
    expect(checkFormField("  ", field)).toBe("blank");
  });
});

describe("validateExamSets", () => {
  const loc = { en: "Label", vi: "Nhãn", es: "Etiqueta" };
  const good: ExamListeningSet[] = [
    { id: "d", level: "A1", kind: "dictation", title: "t", audioSource: "browser-voice", items: [
      { id: "1", kind: "number", label: loc, say: "The code is two five.", accepted: ["25"] },
      { id: "2", kind: "spelling", label: loc, say: "Brown. That is B, R, O, W, N.", accepted: ["Brown"] },
      { id: "3", kind: "time", label: loc, say: "It starts at half past two.", accepted: ["2:30"] },
      { id: "4", kind: "date", label: loc, say: "It is on the fourteenth of March.", accepted: ["14 March"] },
    ] },
  ];
  it("accepts well-formed sets", () => expect(validateExamSets(good)).toEqual([]));
  it("flags a key that the speech does not contain", () => {
    const bad = structuredClone(good); if (bad[0].kind !== "dictation") throw new Error("fixture");
    bad[0].items[0].accepted = ["26"]; bad[0].items[1].say = "Brown. That is B, R, O, W, M.";
    expect(validateExamSets(bad).map(issue => issue.id)).toEqual(["d/1", "d/2"]);
  });
  it("flags form evidence that is not in the script and accepted answers over the limit", () => {
    const form: ExamListeningSet = { id: "f", level: "A2", kind: "form", title: "t", audioSource: "browser-voice", lines: [{ text: "My name is Anna Smith and my room is twelve." }],
      fields: ["a", "b", "c", "d"].map(id => ({ id, label: id, accepted: ["Smith"], limit: { words: 1, number: false }, evidence: "Smith" })).concat([{ id: "e", label: "e", accepted: ["Anna Smith"], limit: { words: 1, number: false }, evidence: "Anna Jones" }]) };
    expect(validateExamSets([form]).map(issue => issue.message)).toEqual(["evidence is not in the script", expect.stringContaining("exceeds the word limit")]);
  });
});
