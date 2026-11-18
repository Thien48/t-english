import { describe, expect, it } from "vitest";
import { checkAnswer, normalize, tokens } from "@/features/writing/check";
import { writingLessons } from "@/features/writing/lessons";

const issues = (answer: string, accepted: string[]) => {
  const result = checkAnswer(answer, accepted);
  if (result.status !== "incorrect") throw new Error(`Expected incorrect, got ${result.status}`);
  return result.issues;
};

describe("writing answer normalization", () => {
  it("ignores case, punctuation, spacing and apostrophe style", () => {
    expect(normalize("  My NAME is   Lan!! ")).toBe("my name is lan");
    expect(normalize("I’m from Viet-Nam.")).toBe("i am from viet nam");
    expect(normalize("“Hello,” she said.")).toBe("hello she said");
  });

  it("expands contractions in answers and accepted forms alike", () => {
    expect(normalize("I'm, you're, we've, they'll, she'd")).toBe("i am you are we have they will she would");
    expect(normalize("isn't, won't, can't, cannot")).toBe("is not will not can not can not");
    expect(normalize("It's there's what's let's")).toBe("it is there is what is let us");
    // A possessive 's after a noun is kept.
    expect(tokens("Lan's book")).toEqual(["lan's", "book"]);
  });
});

describe("writing answer checking", () => {
  it("accepts any listed form after normalization", () => {
    expect(checkAnswer("i'm a student", ["I am a student."])).toEqual({ status: "correct", accepted: "I am a student." });
    expect(checkAnswer("There isn’t any milk in the fridge", ["There is no milk in the fridge.", "There is not any milk in the fridge."]))
      .toEqual({ status: "correct", accepted: "There is not any milk in the fridge." });
    expect(checkAnswer("She said she'd call me after work", ["She said she would call me after work."]).status).toBe("correct");
    expect(checkAnswer("   ", ["Hi."])).toEqual({ status: "empty" });
  });

  it("names missing, extra and wrong articles", () => {
    expect(issues("I am student", ["I am a student."])).toEqual([{ kind: "article", expected: "a" }]);
    expect(issues("There is a apple on the table", ["There is an apple on the table."])).toEqual([{ kind: "article", expected: "an", found: "a" }]);
    expect(issues("She goes to the work by bus", ["She goes to work by bus."])).toEqual([{ kind: "article", found: "the" }]);
  });

  it("separates noun plurals from verb agreement and tense", () => {
    expect(issues("I bought two book yesterday", ["I bought two books yesterday."])).toEqual([{ kind: "plural", expected: "books", found: "book" }]);
    expect(issues("How many childs were at the party?", ["How many children were at the party?"])).toEqual([{ kind: "word-choice", expected: "children", found: "childs" }]);
    expect(issues("How many child were at the party", ["How many children were at the party?"])).toEqual([{ kind: "plural", expected: "children", found: "child" }]);
    expect(issues("She go to work by bus", ["She goes to work by bus."])).toEqual([{ kind: "verb-form", expected: "goes", found: "go" }]);
    expect(issues("Yesterday I buy two books", ["I bought two books yesterday.", "Yesterday I bought two books."])).toEqual([{ kind: "verb-form", expected: "bought", found: "buy" }]);
    expect(issues("We visit our grandparents last Sunday", ["We visited our grandparents last Sunday."])).toEqual([{ kind: "verb-form", expected: "visited", found: "visit" }]);
    expect(issues("I have live in Hanoi for three years", ["I have lived in Hanoi for three years."])).toEqual([{ kind: "verb-form", expected: "lived", found: "live" }]);
  });

  it("detects word order when the words are right but the order is not", () => {
    expect(issues("Where your brother does work?", ["Where does your brother work?"])).toEqual([{ kind: "word-order" }]);
  });

  it("reports spelling, missing and extra words, and other word choices", () => {
    expect(issues("My parants live in a small town", ["My parents live in a small town."])).toEqual([{ kind: "spelling", expected: "parents", found: "parants" }]);
    expect(issues("We have English Monday", ["We have English on Monday."])).toEqual([{ kind: "missing-word", expected: "on" }]);
    expect(issues("I am come from Vietnam", ["I come from Vietnam.", "I am from Vietnam."])).toEqual([{ kind: "extra-word", found: "am" }]);
    expect(issues("She goes to work by car", ["She goes to work by bus."])).toEqual([{ kind: "word-choice", expected: "bus", found: "car" }]);
  });

  it("compares with the nearest accepted form", () => {
    const result = checkAnswer("The report must submitted by Friday", ["The report has to be submitted before Friday.", "The report must be submitted by Friday."]);
    expect(result).toEqual({ status: "incorrect", accepted: "The report must be submitted by Friday.", issues: [{ kind: "missing-word", expected: "be" }] });
  });
});

describe("writing lesson data", () => {
  const tasks = writingLessons.flatMap(lesson => lesson.tasks);

  it("has unique ids, one lesson per level A0 to B1 and all three task kinds in each", () => {
    expect(new Set(tasks.map(task => task.id)).size).toBe(tasks.length);
    expect(new Set(writingLessons.map(lesson => lesson.id)).size).toBe(writingLessons.length);
    expect(writingLessons.map(lesson => lesson.level)).toEqual(["A0", "A1", "A2", "B1"]);
    for (const lesson of writingLessons) expect(new Set(lesson.tasks.map(task => task.kind))).toEqual(new Set(["order", "translate", "dictation"]));
  });

  it("accepts each listed form, and each accepted form is distinct after normalization", () => {
    for (const task of tasks) {
      const normalized = task.accepted.map(normalize);
      expect(new Set(normalized).size, task.id).toBe(normalized.length);
      for (const form of task.accepted) expect(checkAnswer(form, task.accepted).status, `${task.id}: ${form}`).toBe("correct");
    }
  });

  it("gives word-order tiles that build every accepted sentence exactly", () => {
    for (const task of tasks) if (task.kind === "order") {
      const tiles = task.words.map(word => normalize(word)).sort().join(" ");
      for (const form of task.accepted) expect(tokens(form).sort().join(" "), `${task.id}: ${form}`).toBe(tiles);
      // Tiles are shuffled: the stored order is never already an accepted answer.
      expect(checkAnswer(task.words.join(" "), task.accepted).status, task.id).toBe("incorrect");
    }
  });

  it("has complete localized titles, focus notes, meanings and glosses", () => {
    for (const lesson of writingLessons) for (const locale of ["en", "vi", "es"] as const) {
      expect(lesson.title[locale].trim()).not.toBe("");
      expect(lesson.focus[locale].trim()).not.toBe("");
    }
    for (const task of tasks) {
      if (task.kind === "order") { expect(task.meaning.vi.trim()).not.toBe(""); expect(task.meaning.es.trim()).not.toBe(""); }
      if (task.kind === "translate") { expect(task.source.trim()).not.toBe(""); expect(task.gloss.es.trim()).not.toBe(""); }
    }
  });
});
