import { act, render, screen } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { GuestProvider } from "@/features/guest/guest-context";
import { CoursePath } from "@/features/course/course-path";
import { TestsPractice } from "@/features/tests/tests-practice";
import { resetCoursePathStore } from "@/features/course/course-progress";
import { activityKey, courseUnits, examBridgeUnits, isMock, lessonMark, phase1Units, TOTAL_UNITS, type ExamFocus } from "@/features/course/phase1-units";
import { recordMockResult, resetMockResult } from "@/features/tests/mock-result";
import { collectLessonDocuments } from "@/server/content/lesson-documents";
import { grammarPointById } from "@/features/grammar/points";
import { resetWordSetStore } from "@/features/word-sets/use-word-set-store";
import { resetFinishedLessons } from "@/components/use-finished-lessons";
import { resetLevelCheckMemory } from "@/features/onboarding/use-level-check-record";
import { coursePathCopy } from "@/i18n/course-path";
import { testsCopy } from "@/i18n/tests";

// COURSE-003: stage 1C units 21–28 by focus (AC1), the unit 28 mock and recommendation (AC2), guest use (AC3).
const t = coursePathCopy.vi;
beforeEach(() => { resetCoursePathStore(); resetWordSetStore(); resetFinishedLessons(); resetLevelCheckMemory(); resetMockResult(); localStorage.clear(); window.history.replaceState(null, "", "/"); });
const documents = new Map(collectLessonDocuments().map(document => [document.key, document]));
const rank = { A1: 1, A2: 2, "A2+": 2.5, B1: 3, B2: 4 } as Record<string, number>;
// Plan section 3, stage 1C item types per focus (document formats).
const allowed: Record<ExamFocus, Record<string, RegExp>> = {
  toeic: { listening: /^toeic-part[1-4]$/, reading: /^(exam-part5|exam-part6|exam-part7|toeic)$/, speaking: /^exam-speaking$/, writing: /^exam-writing$/ },
  ielts: { listening: /^(ielts-section1-form|listening-dictation|toeic-part4|ielts-listening-match)$/, reading: /^(exam-tfng|exam-ielts)$/, speaking: /^exam-speaking$/, writing: /^exam-writing$/ },
};

describe("stage 1C units (AC1)", () => {
  for (const focus of ["toeic", "ielts"] as const) it(`${focus}: units 21–28 cover the four skills with 1C item types at A2–B1`, () => {
    const units = examBridgeUnits(focus);
    expect(units.map(unit => unit.number)).toEqual([21, 22, 23, 24, 25, 26, 27, 28]);
    expect(courseUnits(focus).filter(unit => unit.number <= TOTAL_UNITS).map(unit => unit.number)).toEqual(Array.from({ length: TOTAL_UNITS }, (_, index) => index + 1));
    for (const unit of units) {
      const slots = new Set(unit.lessons.map(lesson => lesson.slot));
      expect(slots.has("vocabulary") && slots.has("speaking") && slots.has("writing"), `unit ${unit.number}`).toBe(true);
      if (unit.number < 28) { expect(slots.has("listening") && slots.has("reading") && slots.has("grammar"), `unit ${unit.number}`).toBe(true); }
      else expect(unit.lessons.filter(isMock).map(lesson => lesson.id)).toEqual([`mock-${focus}`]);
      for (const lesson of unit.lessons) {
        const key = activityKey(lesson); if (!key) continue;
        const document = documents.get(key)!; expect(document, key).toBeDefined();
        expect(document.format, `${focus} ${unit.number} ${key}`).toMatch(allowed[focus][lesson.slot]);
        const item = (document.body.set ?? document.body.lesson ?? document.body.task) as { title: string | { en: string }; level?: string };
        expect(typeof item.title === "string" ? item.title : item.title.en).toBe("title" in lesson ? lesson.title : "");
        const level = rank[item.level ?? document.cefr];
        expect(level, key).toBeGreaterThanOrEqual(rank.A2); expect(level, key).toBeLessThanOrEqual(rank.B1);
      }
      for (const lesson of unit.lessons) if (lesson.slot === "grammar") expect(grammarPointById.get(lesson.id), lesson.id).toBeDefined();
    }
    expect(units.find(unit => unit.number === 24)!.checkpoint).toBe(true);
  });
  it("shares units 1–20 and the 1C words and grammar between the two focuses", () => {
    expect(courseUnits("toeic").slice(0, 20)).toEqual(courseUnits("ielts").slice(0, 20));
    const ids = (focus: ExamFocus) => examBridgeUnits(focus).map(unit => unit.lessons.filter(lesson => lesson.slot === "vocabulary" || lesson.slot === "grammar").map(lesson => lesson.id));
    expect(ids("toeic")).toEqual(ids("ielts"));
    expect(phase1Units).toHaveLength(20);
  });
});

describe("the course screen in stage 1C", () => {
  const start = (start: number, extra: Record<string, unknown> = {}) => localStorage.setItem("tenglish.coursePath", JSON.stringify({ start, marks: {}, ...extra }));

  it("switching focus changes units 21–28 and keeps every mark", async () => {
    const unit = examBridgeUnits("toeic")[0]; const grammar = unit.lessons.find(lesson => lesson.slot === "grammar")!;
    start(21, { marks: { [lessonMark(unit, grammar)]: true } });
    const user = userEvent.setup(); render(<LocaleProvider><CoursePath /></LocaleProvider>);
    expect(await screen.findByText(t.focusDefault)).toBeInTheDocument();
    const toeicListening = unit.lessons.find(lesson => lesson.slot === "listening")!;
    expect(screen.getByRole("link", { name: toeicListening.slot === "listening" ? toeicListening.title : "" })).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "IELTS" }));
    const ielts = examBridgeUnits("ielts")[0].lessons.find(lesson => lesson.slot === "listening")!;
    expect(screen.getByRole("link", { name: ielts.slot === "listening" ? ielts.title : "" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: t.markDone(grammarPointById.get(grammar.id)!.title.vi) })).toBeChecked();
    expect(JSON.parse(localStorage.getItem("tenglish.coursePath")!)).toMatchObject({ focus: "ielts", marks: { [lessonMark(unit, grammar)]: true } });
    expect(screen.getByText(t.focusNote)).toBeInTheDocument();
  });

  it("unit 28 opens the mock for the focus and recommends a track without promising a score", async () => {
    start(28, { focus: "ielts" });
    render(<LocaleProvider><CoursePath /></LocaleProvider>);
    expect(await screen.findByRole("heading", { level: 3, name: t.trackTitle })).toBeInTheDocument();
    expect(screen.getByText(t.track.ielts)).toBeInTheDocument();
    expect(screen.getByText(t.mockFirst)).toBeInTheDocument();
    expect(screen.getByText(t.noPromise)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t.mock("ielts") })).toHaveAttribute("href", "/home/tests?mock=ielts");
    act(() => recordMockResult({ format: "ielts", correct: 14, total: 20, readiness: "approaching" }));
    expect(screen.getByText(t.mockResult(14, 20, t.readiness.approaching))).toBeInTheDocument();
    expect(screen.getByText(t.readinessAdvice.approaching)).toBeInTheDocument();
    // A TOEIC result does not speak for the IELTS focus.
    act(() => recordMockResult({ format: "toeic", correct: 19, total: 20, readiness: "ready" }));
    expect(screen.getByText(t.mockFirst)).toBeInTheDocument();
  });

  it("the TOEIC recommendation names TOEIC 650 as about B1 and links its track", async () => {
    start(28, { focus: "toeic" });
    render(<LocaleProvider><CoursePath /></LocaleProvider>);
    expect(await screen.findByText(t.track.toeic)).toBeInTheDocument();
    expect(t.track.toeic).toMatch(/B1/); expect(t.track.ielts).toMatch(/B2/);
    expect(screen.getAllByRole("link", { name: t.examPaths })[0]).toHaveAttribute("href", "/home/toeic-path");
  });

  it("guests choose a focus for this page view only", async () => {
    const user = userEvent.setup(); render(<LocaleProvider><GuestProvider><CoursePath /></GuestProvider></LocaleProvider>);
    await user.click(await screen.findByRole("button", { name: /Unit 21/ }));
    await user.click(screen.getByRole("radio", { name: "IELTS" }));
    expect(screen.getByRole("radio", { name: "IELTS" })).toBeChecked();
    expect(localStorage.getItem("tenglish.coursePath")).toBeNull();
  });
});

it("the tests page opens the mock tab for ?mock=ielts", async () => {
  window.history.replaceState(null, "", "/home/tests?mock=ielts");
  render(<LocaleProvider><TestsPractice /></LocaleProvider>);
  expect(await screen.findByRole("heading", { level: 2, name: testsCopy.vi.tabs.mock })).toBeInTheDocument();
  expect(screen.getByRole("radio", { name: testsCopy.vi.mock.formats.ielts })).toBeChecked();
});
