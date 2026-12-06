import { describe, expect, it } from "vitest";
import { canonicalAnswer, checkDrill, sameAnswer } from "@/features/grammar/check";
import { gapHint } from "@/features/grammar/gap-hint";
import { allGrammarPoints } from "@/features/grammar/points";

// A typed gap is marked on meaning-neutral variants (short/full forms) and every bracket tag is explained to the learner.
const typed = allGrammarPoints.flatMap(point => point.drills.filter(drill => drill.item.body.kind === "gap").map(drill => ({ point, drill })));

describe("typed grammar answers", () => {
  it("treats short and full forms as the same answer", () => {
    expect(sameAnswer("are not", "aren't")).toBe(true);
    expect(sameAnswer("I've been painting", "I have been painting")).toBe(true);
    expect(sameAnswer("'ll have finished", "will have finished")).toBe(true);
    expect(sameAnswer("Can't", "cannot")).toBe(true);
    expect(sameAnswer("won't", "will not")).toBe(true);
    expect(canonicalAnswer("mother’s")).toBe("mother's");
  });
  it("does not accept a different answer, a possessive without its apostrophe, or the positive for the negative", () => {
    expect(sameAnswer("are", "aren't")).toBe(false);
    expect(sameAnswer("mothers", "mother's")).toBe(false);
    expect(sameAnswer("teachers", "teachers'")).toBe(false);
    expect(sameAnswer("will", "won't")).toBe(false);
  });
  it("marks every accepted answer correct, in its short and its full form", () => {
    for (const { drill } of typed) {
      const body = drill.item.body; if (body.kind !== "gap") continue;
      for (const accepted of body.accepted) expect(checkDrill(drill, { kind: "text", value: accepted }).status, `${drill.item.id} ${accepted}`).toBe("correct");
    }
    const painting = typed.find(({ drill }) => drill.item.body.kind === "gap" && drill.item.body.accepted.includes("have been painting"))!.drill;
    expect(checkDrill(painting, { kind: "text", value: "'ve been painting" }).status).toBe("correct");
  });
  it("keeps the negative gap wrong when the learner types the positive", () => {
    const shops = typed.find(({ drill }) => drill.item.body.kind === "gap" && drill.item.body.prompt.startsWith("The shops ___"))!.drill;
    expect(checkDrill(shops, { kind: "text", value: "are" }).status).toBe("incorrect");
    expect(checkDrill(shops, { kind: "text", value: "are not" }).status).toBe("correct");
    expect(checkDrill(shops, { kind: "text", value: "aren’t" }).status).toBe("correct");
  });
});

describe("gap hints", () => {
  it("explains every bracket tag in English, Vietnamese and Spanish", () => {
    let tagged = 0;
    for (const { drill } of typed) {
      const body = drill.item.body; if (body.kind !== "gap") continue;
      if (!/\([^()]+\)/.test(body.prompt.replace(/“[^”]*”/g, ""))) continue;
      tagged++;
      const hint = gapHint(body.prompt);
      expect(hint, drill.item.id).not.toBeNull();
      for (const locale of ["en", "vi", "es"] as const) expect(hint![locale].trim().length, `${drill.item.id} ${locale}`).toBeGreaterThan(5);
    }
    expect(tagged).toBeGreaterThan(50);
  });
  it("says what a negative, a frequency and a verb in brackets ask for", () => {
    expect(gapHint("The shops ___ open on Sunday. (negative)")!.vi).toBe("Viết dạng phủ định (có not hoặc n't).");
    expect(gapHint("He ___ (watch) TV every day.")!.vi).toContain("watch");
    expect(gapHint("I ___ (not / see) him since May.")!.en).toContain("negative form of “see”");
    expect(gapHint("We ___ go to the beach. (100%)")!.vi).toContain("lúc nào cũng");
    expect(gapHint("Where ___ you?")).toBeNull();
  });
});
