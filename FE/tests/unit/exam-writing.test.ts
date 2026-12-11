import { describe, expect, it } from "vitest";
import { examWritingTasks as tasks } from "@/features/writing/exam-writing-tasks";
import { checkDraft, checkPictureSentence, commonIssues, countWords, findWord, isLongTask, officialMinimum, paragraphCount, sentenceCount, validateWritingTasks, type LongTask } from "@/features/writing/exam-writing";
import { tokens } from "@/features/writing/check";

describe("WRITING-003 task set (AC4)", () => {
  it("passes the validator: formats, minimums, models within limits and passing their own checks", () => expect(validateWritingTasks(tasks)).toEqual([]));
  it("has at least 8 Phase 1 (A2) and 16 Phase 2 (B1–B2) tasks with unique ids", () => {
    expect(new Set(tasks.map(task => task.id)).size).toBe(tasks.length);
    expect(tasks.filter(task => task.phase === 1 && task.level === "A2").length).toBeGreaterThanOrEqual(8);
    const phase2 = tasks.filter(task => task.phase === 2);
    expect(phase2.length).toBeGreaterThanOrEqual(16);
    expect(new Set(phase2.map(task => task.level))).toEqual(new Set(["B1", "B2"]));
  });
  it("covers every required kind across TOEIC and both IELTS variants", () => {
    const has = (test: (task: (typeof tasks)[number]) => boolean) => expect(tasks.some(test)).toBe(true);
    has(task => task.kind === "message");
    has(task => task.kind === "picture" && task.format.exam === "toeic");
    has(task => task.kind === "email" && task.format.exam === "toeic");
    has(task => task.kind === "essay" && task.format.exam === "toeic" && task.format.questions[0] === 8);
    has(task => task.kind === "letter" && task.format.exam === "ielts" && task.format.variant === "general_training");
    has(task => task.kind === "chart" && task.format.exam === "ielts" && task.format.variant === "academic");
    has(task => task.kind === "essay" && task.format.exam === "ielts" && task.format.task === 2);
    const charts = new Set(tasks.flatMap(task => isLongTask(task) && task.chart ? [task.chart.kind] : []));
    expect(charts).toEqual(new Set(["bar", "table", "process"]));
  });
  it("asks for the public minimum lengths: IELTS 150/250, TOEIC question 8 about 300", () => {
    expect(officialMinimum({ exam: "ielts", task: 1, variant: "academic" })).toBe(150);
    expect(officialMinimum({ exam: "ielts", task: 2, variant: "academic" })).toBe(250);
    expect(officialMinimum({ exam: "toeic", questions: [8, 8] })).toBe(300);
    expect(officialMinimum({ exam: "toeic", questions: [6, 7] })).toBeNull();
    for (const task of tasks.filter(isLongTask)) {
      const official = officialMinimum(task.format);
      if (official !== null) expect(task.minWords, task.id).toBe(official);
    }
  });
  it("catches a model that is too short, a wrong minimum and a picture model without a given word", () => {
    const essay = tasks.find(task => task.id === "w3-essay-ielts-traffic") as LongTask;
    expect(validateWritingTasks([{ ...essay, model: ["Too short."] }]).map(issue => issue.message).join(" ")).toContain("the minimum is 250");
    expect(validateWritingTasks([{ ...essay, minWords: 200 }]).map(issue => issue.message)).toContain("minimum must be 250 words for this format");
    const picture = tasks.find(task => task.kind === "picture")!;
    if (picture.kind !== "picture") throw new Error("expected a picture set");
    const broken = { ...picture, items: picture.items.map((item, index) => index ? item : { ...item, models: ["Somebody is sitting there."] }) };
    expect(validateWritingTasks([broken]).map(issue => issue.message).join(" ")).toContain("must be one sentence with both words");
  });
});

describe("picture sentences (AC1)", () => {
  it("accepts inflected forms of both words and phrases in order", () => {
    expect(findWord(tokens("Two workers are carrying a box"), "carry")).toBe(3);
    expect(findWord(tokens("She carried it"), "carry")).toBe(1);
    expect(findWord(tokens("The boxes are heavy"), "box")).toBe(1);
    expect(findWord(tokens("He went home"), "go")).toBe(1);
    expect(findWord(tokens("They are waiting so that they can leave"), "so that")).toBe(3);
    expect(findWord(tokens("That is so nice"), "so that")).toBe(-1);
    expect(findWord(tokens("She is reading"), "carry")).toBe(-1);
  });
  it("needs both words in one sentence", () => {
    const words = ["wait", "bus"] as const;
    expect(checkPictureSentence("", words)).toEqual({ status: "empty" });
    expect(checkPictureSentence("Two people waited for the bus.", words)).toMatchObject({ found: [true, true], oneSentence: true, pass: true });
    expect(checkPictureSentence("Two people are standing. The bus is coming.", words)).toMatchObject({ found: [false, true], oneSentence: false, pass: false });
    expect(checkPictureSentence("They wait. The bus comes.", words)).toMatchObject({ found: [true, true], oneSentence: false, pass: false });
    expect(sentenceCount("Mr. Lee waits for the 3.5 km bus.")).toBe(1);
  });
  it("flags common errors with the WRITING-001 kinds", () => {
    expect(commonIssues("A man is holding a umbrella.")).toContainEqual({ kind: "article", expected: "an", found: "a" });
    expect(commonIssues("She bought an book.")).toContainEqual({ kind: "article", expected: "a", found: "an" });
    expect(commonIssues("It is an hour away and a university.")).toEqual([]);
    expect(commonIssues("She have a book.")).toContainEqual({ kind: "verb-form", expected: "has", found: "have" });
    expect(commonIssues("They is late.")).toContainEqual({ kind: "verb-form", expected: "are", found: "is" });
    expect(commonIssues("He is carry a box.", ["carry", "box"])).toContainEqual({ kind: "verb-form", expected: "carrying", found: "carry" });
    expect(commonIssues("She has a boxes.", ["box"])).toContainEqual({ kind: "plural", expected: "box", found: "boxes" });
    expect(commonIssues("two people wait")).toEqual([{ kind: "capital" }, { kind: "end-mark" }]);
    expect(commonIssues("Yesterday i waited.")).toContainEqual({ kind: "lowercase-i" });
  });
  it("every model sentence passes and trips no error rule", () => {
    for (const task of tasks) if (task.kind === "picture") for (const item of task.items) for (const model of item.models) {
      const result = checkPictureSentence(model, item.words);
      expect(result, `${task.id}/${item.id}: ${model}`).toMatchObject({ pass: true, issues: [] });
    }
  });
});

describe("word count and draft checks (AC2)", () => {
  it("counts words, not punctuation or spaces", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("  Hello,  world — it's 2024! ")).toBe(4);
    expect(paragraphCount("One.\n\nTwo.\n \nThree.")).toBe(3);
  });
  it("reports minimum, paragraphs, linking, contractions, repetition and capitals", () => {
    const task = { minWords: 150, formal: true, paragraphs: 4 };
    const kinds = (text: string) => checkDraft(text, task).map(check => check.kind);
    expect(checkDraft("", task)).toEqual([]);
    expect(kinds("I think it's good.")).toEqual(expect.arrayContaining(["under-minimum", "paragraphs", "contractions"]));
    const flat = Array.from({ length: 12 }, () => "Students like phones and phones help students.").join(" ");
    expect(kinds(flat)).toEqual(expect.arrayContaining(["linking", "repetition"]));
    expect(kinds("hello there. i agree.")).toEqual(expect.arrayContaining(["capital", "lowercase-i"]));
    expect(checkDraft("Hi there, I'm fine.", { minWords: 1, formal: false, paragraphs: 1 })).toEqual([]);
    expect(checkDraft(Array(90).fill("word").join(" "), { minWords: 40, maxWords: 80, formal: false, paragraphs: 1 }).map(check => check.kind)).toContain("over-maximum");
  });
});

// Cases from the 2026-12-11 content pre-review: correct sentences that were rejected or given a wrong hint.
describe("WRITING-003 pre-review fixes (2026-12-11)", () => {
  const pictures = tasks.flatMap(task => task.kind === "picture" ? task.items : []);
  const past: Record<string, string> = { wait: "waited", reach: "reached", carry: "carried", stand: "stood", push: "pushed", ride: "rode", arrive: "arrived", present: "presented" };

  it("accepts the past form of every given verb and the plural of every given noun", () => {
    const given = pictures.flatMap(item => item.words);
    for (const [verb, form] of Object.entries(past)) {
      expect(given, verb).toContain(verb);
      expect(findWord(tokens(`Yesterday they ${form} it.`), verb), `${verb} → ${form}`).toBeGreaterThanOrEqual(0);
    }
    expect(findWord(tokens("He reached for the books on the shelves."), "shelf")).toBeGreaterThanOrEqual(0);
    expect(checkPictureSentence("People stood on the platform.", ["stand", "platform"])).toMatchObject({ status: "checked", found: [true, true], issues: [], pass: true });
    expect(checkPictureSentence("He rode through the park.", ["ride", "through"])).toMatchObject({ status: "checked", found: [true, true], issues: [], pass: true });
  });

  it("gives no -ing hint when a given word after be is not a verb", () => {
    expect(commonIssues("The cup is beside the book.", ["cup", "beside"])).toEqual([]);
    expect(commonIssues("They eat fruit so that they are healthy.", ["so that", "healthy"])).toEqual([]);
    expect(commonIssues("They are together in the office.", ["carry", "together"])).toEqual([]);
    expect(commonIssues("Colleagues are present at the meeting.", ["present", "colleagues"])).toEqual([]);
    expect(commonIssues("Two people are wait for the bus.", ["wait", "bus"])).toEqual([{ kind: "verb-form", expected: "waiting", found: "wait" }]);
  });

  it("does not read i.e. as a lower-case i", () => {
    expect(commonIssues("They work late, i.e. after six.")).toEqual([]);
    expect(commonIssues("Yesterday i went home.")).toContainEqual({ kind: "lowercase-i" });
  });
});
