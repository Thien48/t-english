import { describe, expect, it } from "vitest";
import {
  CHECKPOINT, READINESS, addWrong, autoSubmitsAtZero, canPause, checkpointRange, checkpointUnits, groupLog, isCorrect, mockSections, readiness, scoreTest, submitsWithoutConfirmation, suggestFor,
  tick, timerWarning, type Answers, type TestQuestion,
} from "@/features/tests/test-logic";

const loc = (en: string) => ({ en, vi: en, es: en });
const choice = (id: string, part: TestQuestion["part"], unit?: number, point?: string): TestQuestion => ({
  id, skill: part === "vocabulary" ? "vocabulary" : "grammar", part, kind: "choice", prompt: id, options: ["a", "b", "c", "d"], answer: 1,
  type: loc(part), point: point ? loc(point) : null, review: { section: unit ? "unit-words" : "reading", unit },
});
const gap = (id: string): TestQuestion => ({ id, skill: "listening", part: "ielts-l1", kind: "gap", prompt: id, accepted: ["Tuesday", "Tue"], limit: { words: 1, number: false }, type: loc("form"), point: null, review: { section: "listening" } });

// TEST-001-AC1..AC4: composition rules, scoring, readiness thresholds, timers and error-log grouping.
describe("test scoring", () => {
  it("checks choices by index and gaps by normalized text and word limit", () => {
    expect(isCorrect(choice("q", "grammar"), 1)).toBe(true);
    expect(isCorrect(choice("q", "grammar"), 2)).toBe(false);
    expect(isCorrect(choice("q", "grammar"), undefined)).toBe(false);
    expect(isCorrect(gap("g"), " tuesday ")).toBe(true);
    expect(isCorrect(gap("g"), "next Tuesday")).toBe(false); // over the one-word limit
    expect(isCorrect(gap("g"), "")).toBe(false);
  });

  it("counts correct answers in total and per part, and how many were answered", () => {
    const questions = [choice("a", "grammar"), choice("b", "grammar"), choice("c", "vocabulary")];
    const answers: Answers = { a: 1, b: 0 };
    expect(scoreTest(questions, answers)).toEqual({ correct: 1, total: 3, answered: 2, byPart: [{ part: "grammar", correct: 1, total: 2 }, { part: "vocabulary", correct: 0, total: 1 }] });
  });
});

describe("readiness label", () => {
  it("is not yet below 50%, approaching from 50% and ready from 75% (documented editorial thresholds)", () => {
    expect(READINESS).toEqual({ approachingFrom: 0.5, readyFrom: 0.75 });
    expect(readiness(0, 20)).toBe("not-yet");
    expect(readiness(9, 20)).toBe("not-yet");
    expect(readiness(10, 20)).toBe("approaching");
    expect(readiness(14, 20)).toBe("approaching");
    expect(readiness(15, 20)).toBe("ready");
    expect(readiness(20, 20)).toBe("ready");
    expect(readiness(0, 0)).toBe("not-yet");
  });
});

describe("checkpoints", () => {
  it("come after units 4, 8, 12, 16, 20 and 24 and cover the four units before each", () => {
    expect([...checkpointUnits]).toEqual([4, 8, 12, 16, 20, 24]);
    expect(checkpointUnits.map(unit => checkpointRange(unit))).toEqual([[1, 4], [5, 8], [9, 12], [13, 16], [17, 20], [21, 24]]);
    expect(CHECKPOINT.grammar + CHECKPOINT.vocabulary).toBe(CHECKPOINT.questions);
  });

  it("suggests continuing from 80% correct, otherwise the units with most misses (at most three)", () => {
    const questions = [...[5, 5, 6, 7, 8].map((unit, index) => choice(`q${index}`, "vocabulary", unit)), ...Array.from({ length: 15 }, (_, index) => choice(`ok${index}`, "grammar", 5))];
    const allRight: Answers = Object.fromEntries(questions.map(question => [question.id, 1]));
    expect(suggestFor(questions, allRight)).toEqual({ kind: "continue" });
    expect(suggestFor(questions, { ...allRight, q0: 0 })).toEqual({ kind: "continue" }); // 19/20
    const weak: Answers = { ...allRight, q0: 0, q1: 0, q2: 0, q3: 0, ok0: 0 }; // 15/20 = 75%
    const advice = suggestFor(questions, weak);
    expect(advice).toEqual({ kind: "review", units: [{ unit: 5, wrong: 3 }, { unit: 6, wrong: 1 }, { unit: 7, wrong: 1 }] });
  });
});

describe("timers", () => {
  it("shortens each section for the short mock", () => {
    for (const format of ["toeic", "ielts"] as const) expect(mockSections[format].map(section => section.id)).toEqual(["listening", "reading"]);
  });

  it("warns at half the time, a quarter and the last minute, and not before", () => {
    expect(timerWarning(900, 900)).toBeNull();
    expect(timerWarning(451, 900)).toBeNull();
    expect(timerWarning(450, 900)).toBe("half");
    expect(timerWarning(225, 900)).toBe("quarter");
    expect(timerWarning(60, 900)).toBe("minute");
    expect(timerWarning(0, 900)).toBeNull();
  });

  it("stops while paused, never goes below zero, and only practice mode can pause", () => {
    expect(tick(10, false)).toBe(9);
    expect(tick(10, true)).toBe(10);
    expect(tick(0, false)).toBe(0);
    expect(canPause("practice")).toBe(true);
    expect(canPause("exam")).toBe(false);
  });

  it("submits without confirmation, and automatically at zero, only in exam mode", () => {
    expect(submitsWithoutConfirmation("exam")).toBe(true);
    expect(submitsWithoutConfirmation("practice")).toBe(false);
    expect(autoSubmitsAtZero("exam")).toBe(true);
    expect(autoSubmitsAtZero("practice")).toBe(false);
  });
});

describe("error log", () => {
  const questions = [choice("a", "grammar", 3, "Past simple"), choice("b", "grammar", 3, "Past simple"), choice("c", "vocabulary", 4), choice("d", "grammar", 3, "Articles")];
  it("adds only the wrong answers, once each", () => {
    const first = addWrong([], questions, { a: 0, b: 1, c: 2 }, 100);
    expect(first.map(entry => entry.question.id)).toEqual(["a", "c", "d"]);
    expect(first[0].yourAnswer).toBe(0);
    expect(addWrong(first, questions, { a: 0, b: 1, c: 2 }, 200)).toHaveLength(3);
  });

  it("groups by item type or by grammar point, largest group first", () => {
    const log = addWrong([], questions, {}, 0);
    expect(groupLog(log, "type").map(group => [group.key, group.entries.length])).toEqual([["grammar", 3], ["vocabulary", 1]]);
    expect(groupLog(log, "point").map(group => [group.key, group.entries.length])).toEqual([["Past simple", 2], ["Articles", 1], ["No specific grammar point", 1]]);
  });
});
