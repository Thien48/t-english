import { describe, expect, it } from "vitest";
import { phase1Tasks, phase2Tasks, speakingTasks } from "@/features/speaking/exam-speaking-tasks";
import { criteriaFor, isIelts, PRACTICE_CAP_SECONDS, READ_INFO_SECONDS, speakingTaskTypes, stepCount, timingFor, validateSpeakingTasks } from "@/features/speaking/exam-speaking";
import { photoSceneIds } from "@/features/listening/components/photo-scenes";

describe("SPEAKING-003 task volume and shape (AC1, AC2)", () => {
  it("has at least 12 A2 tasks for Phase 1 and 24 B1–B2 tasks for Phase 2", () => {
    expect(phase1Tasks.length).toBeGreaterThanOrEqual(12);
    expect(phase2Tasks.length).toBeGreaterThanOrEqual(24);
    for (const task of phase1Tasks) { expect(task.level).toBe("A2"); expect(task.phase).toBe(1); }
    for (const task of phase2Tasks) { expect(["B1", "B2"]).toContain(task.level); expect(task.phase).toBe(2); }
  });
  it("covers every task type in both phases that the exam uses, with prompts, original model answers and phrases", () => {
    for (const kind of speakingTaskTypes) expect(speakingTasks.some(task => task.kind === kind), kind).toBe(true);
    for (const kind of ["read-aloud", "describe-picture", "respond-questions", "respond-info", "opinion", "ielts-part1", "ielts-part2"] as const) expect(phase1Tasks.some(task => task.kind === kind), `phase 1 ${kind}`).toBe(true);
    for (const task of speakingTasks) { expect(task.modelAnswers.every(answer => answer.length > 20), task.id).toBe(true); expect(task.phrases.length, task.id).toBeGreaterThanOrEqual(4); }
  });
  it("passes the validator (ids, shape, scenes, model answers that fit their response time)", () => expect(validateSpeakingTasks(speakingTasks, photoSceneIds)).toEqual([]));
  it("validator catches a long model answer, a missing scene and a wrong question count", () => {
    const base = structuredClone(phase1Tasks.find(task => task.kind === "respond-questions")!);
    base.modelAnswers[0] = "word ".repeat(80); base.questions.pop();
    const picture = { ...structuredClone(phase1Tasks.find(task => task.kind === "describe-picture")!), scene: "missing" };
    expect(validateSpeakingTasks([base, picture], photoSceneIds).map(issue => issue.message)).toEqual([
      "needs 3 questions", expect.stringContaining("model answer 1 has 80 words"), "describe-picture needs a known scene"]);
  });
});

describe("official timings (AC1, checked 2026-12-02)", () => {
  it("matches the TOEIC Speaking format page", () => {
    expect(timingFor("read-aloud", 0)).toEqual({ prep: 45, response: 45, official: true });
    expect(timingFor("describe-picture", 0)).toEqual({ prep: 45, response: 30, official: true });
    expect([0, 1, 2].map(index => timingFor("respond-questions", index))).toEqual([{ prep: 3, response: 15, official: true }, { prep: 3, response: 15, official: true }, { prep: 3, response: 30, official: true }]);
    expect([0, 1, 2].map(index => timingFor("respond-info", index).response)).toEqual([15, 15, 30]);
    expect(READ_INFO_SECONDS).toBe(45);
    expect(timingFor("opinion", 0)).toEqual({ prep: 45, response: 60, official: true });
  });
  it("matches IELTS Part 2 and marks Parts 1 and 3 as practice guides without an official per-answer limit", () => {
    expect(timingFor("ielts-part2", 0)).toEqual({ prep: 60, response: 120, official: true });
    expect(timingFor("ielts-part1", 0).official).toBe(false);
    expect(timingFor("ielts-part3", 0).official).toBe(false);
    expect(PRACTICE_CAP_SECONDS).toBeGreaterThanOrEqual(120);
  });
});

describe("self-check criteria (AC4)", () => {
  it("uses the four public IELTS areas for IELTS and task-specific areas for TOEIC", () => {
    for (const kind of speakingTaskTypes) {
      if (isIelts(kind)) expect(criteriaFor[kind]).toEqual(["fluency", "lexis", "grammar", "pronunciation"]);
      else expect(criteriaFor[kind].length).toBeGreaterThanOrEqual(3);
    }
    expect(stepCount(speakingTasks.find(task => task.kind === "respond-questions")!)).toBe(3);
    expect(stepCount(speakingTasks.find(task => task.kind === "ielts-part2")!)).toBe(1);
  });
});
