import { describe, expect, it } from "vitest";
import { checkCoachFeedback, coachFeedbackSchema, coachLevels, coachNotes, coachReport, loadCoachCases, markCorrections, nextLevel, parseCoachAnswer, scoreCoach, type CoachCase, type CoachFeedback, type CoachRun } from "@/server/ai/evals/coach";
import { detectLanguage } from "@/server/ai/evals/metrics";
import { getTemplate } from "@/server/ai/prompts/registry";

const [short, guided, shown] = [1, 2, 3].map(version => getTemplate("coach", version)) as [ReturnType<typeof getTemplate>, ReturnType<typeof getTemplate>, ReturnType<typeof getTemplate>];
const examples = [...shown.system.matchAll(/<example_text>(.*)<\/example_text>\n<example_answer>(.*)<\/example_answer>/g)]
  .map(([, text, answer]) => ({ text: text!, answer: coachFeedbackSchema.parse(JSON.parse(answer!)) }));

describe("coach prompts", () => {
  it("differ from v1 by one block each, so a comparison measures that block", () => {
    expect(guided.system.replace(/\n\n<guidance>\n[\s\S]*?\n<\/guidance>/, "")).toBe(short.system);
    expect(shown.system.replace(/\n\n<examples>\n[\s\S]*?\n<\/examples>/, "")).toBe(short.system);
    expect([guided.user, shown.user]).toEqual([short.user, short.user]);
    expect([...short.variables].sort()).toEqual(["explanation_language", "learner_text"]);
  });

  it("show three examples, at A2, B1 and B2, that pass our own checks", () => {
    expect(examples.map(example => example.answer.level)).toEqual(["A2", "B1", "B2"]);
    for (const { text, answer } of examples) {
      expect(checkCoachFeedback(answer, text)).toEqual({ numbered: true, faithful: true, oneStepUp: true, lessonsFound: true });
      for (const note of [answer.level_reason, ...answer.errors.map(error => error.explanation), ...answer.upgrade.lessons.map(lesson => lesson.why)]) expect(detectLanguage(note), note).toBe("vi");
    }
  });

  it("share no five-word run with a case", () => {
    const runs = (text: string) => {
      const words = text.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [];
      return words.slice(4).map((_, index) => words.slice(index, index + 5).join(" "));
    };
    const seen = new Set(examples.flatMap(example => [...runs(example.text), ...runs(example.answer.upgrade.text)]));
    expect(loadCoachCases().flatMap(item => runs(item.text)).filter(run => seen.has(run))).toEqual([]);
  });
});

describe("coach v4 (two harder examples)", () => {
  const added = getTemplate("coach", 4);
  const all = [...added.system.matchAll(/<example_text>(.*)<\/example_text>\n<example_answer>(.*)<\/example_answer>/g)]
    .map(([, text, answer]) => ({ text: text!, answer: coachFeedbackSchema.parse(JSON.parse(answer!)) }));

  it("is v3 plus a C1 and a C2 example, written the same way", () => {
    expect(added.system.startsWith(shown.system.replace(/\n<\/examples>$/, ""))).toBe(true);
    expect(all.map(example => example.answer.level)).toEqual(["A2", "B1", "B2", "C1", "C2"]);
    for (const { text, answer } of all) {
      expect(checkCoachFeedback(answer, text)).toEqual({ numbered: true, faithful: true, oneStepUp: true, lessonsFound: true });
      expect(coachNotes(answer).filter(note => /["“”]/.test(note))).toEqual([]);
    }
  });

  it("shares no five-word run with a case", () => {
    const runs = (text: string) => {
      const words = text.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [];
      return words.slice(4).map((_, index) => words.slice(index, index + 5).join(" "));
    };
    const seen = new Set(all.flatMap(example => [...runs(example.text), ...runs(example.answer.upgrade.text)]));
    expect(loadCoachCases().flatMap(item => runs(item.text)).filter(run => seen.has(run))).toEqual([]);
  });
});

describe("coach cases", () => {
  it("are twelve texts, two for each level", () => {
    const cases = loadCoachCases();
    expect(new Set(cases.map(item => item.id)).size).toBe(12);
    for (const level of coachLevels) expect(cases.filter(item => item.level === level), level).toHaveLength(2);
  });
});

describe("checkCoachFeedback", () => {
  const source = "I go home yesterday. She like it.";
  const good: CoachFeedback = {
    level: "A2", level_reason: "x",
    errors: [{ n: 1, quote: "go", corrected: "went", explanation: "x" }, { n: 2, quote: "like", corrected: "liked", explanation: "x" }],
    corrected_text: "I [1]went[/1] home yesterday. She [2]liked[/2] it.",
    upgrade: { target_level: "B1", text: "When I went home yesterday, she liked it.", lessons: [{ phrase: "When I went home", why: "x" }, { phrase: "she liked it", why: "x" }] },
  };

  it("accepts a correct answer", () => {
    expect(checkCoachFeedback(good, source)).toEqual({ numbered: true, faithful: true, oneStepUp: true, lessonsFound: true });
  });

  it("catches each fault on its own", () => {
    expect(checkCoachFeedback({ ...good, corrected_text: "I [1]went[/1] home yesterday. She [2]really liked[/2] it." }, source).faithful).toBe(false);
    expect(checkCoachFeedback({ ...good, errors: [{ ...good.errors[0]!, quote: "goes" }] }, source).faithful).toBe(false);
    expect(checkCoachFeedback({ ...good, errors: good.errors.map(error => ({ ...error, n: 1 })) }, source).numbered).toBe(false);
    expect(checkCoachFeedback({ ...good, upgrade: { ...good.upgrade, target_level: "B2" } }, source).oneStepUp).toBe(false);
    expect(checkCoachFeedback({ ...good, upgrade: { ...good.upgrade, lessons: [{ phrase: "Although", why: "x" }] } }, source).lessonsFound).toBe(false);
  });

  it("leaves a text without mistakes unchanged, and has no level above C2", () => {
    expect(markCorrections(source, [])).toBe(source);
    expect([nextLevel("A1"), nextLevel("C1"), nextLevel("C2")]).toEqual(["A2", "C2", "C2"]);
  });
});

describe("scoring", () => {
  const item: CoachCase = { id: "coach-01", level: "B1", locale: "vi", text: "I go home yesterday. She like it.", errors: [{ quote: "go", corrected: "went" }, { quote: "like", corrected: "liked" }], levelNote: "x" };
  const feedback: CoachFeedback = {
    level: "A2", level_reason: "x", errors: [{ n: 1, quote: "I go", corrected: "I went", explanation: "x" }, { n: 2, quote: "home", corrected: "back", explanation: "x" }],
    corrected_text: "[1]I went[/1] [2]back[/2] yesterday. She like it.",
    upgrade: { target_level: "B1", text: "a b", lessons: [{ phrase: "a", why: "x" }, { phrase: "b", why: "x" }] },
  };

  it("counts found and extra corrections, and how far the level is off", () => {
    expect(scoreCoach(item, feedback)).toMatchObject({ exact: false, distance: -1, found: 1, extra: 1 });
  });

  it("tolerates a fence but reports it, and refuses other shapes", () => {
    expect(parseCoachAnswer(JSON.stringify(feedback))).toEqual({ feedback, bare: true });
    expect(parseCoachAnswer(`\`\`\`json\n${JSON.stringify(feedback)}\n\`\`\``)).toEqual({ feedback, bare: false });
    for (const bad of ["Sure!", "{}", JSON.stringify({ ...feedback, extra: 1 })]) expect(parseCoachAnswer(bad).feedback).toBeNull();
  });

  it("keeps failed calls out of the scores and counts invalid answers against the prompt", () => {
    const run = (version: number, index: number, answer: string | null): CoachRun => ({ id: item.id, version, run: index, answer, stop: "end_turn", outputTokens: 10, costMicroUsd: 1, ms: 1000 });
    const report = coachReport([item], [run(1, 1, JSON.stringify(feedback)), run(1, 2, "nope"), run(1, 3, null)]);
    expect(report).toContain("| no answer (call failed) | 1 |");
    expect(report).toContain("| valid four-part answer | 1/2 |");
    expect(report).toContain("| planted mistakes found | 1/4 |");
    expect(report).toContain("| coach-01: B1 | A2, invalid, failed |");
  });
});
