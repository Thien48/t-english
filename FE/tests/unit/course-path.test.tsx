import { render, screen, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { GuestProvider } from "@/features/guest/guest-context";
import { CoursePath } from "@/features/course/course-path";
import { currentUnit, isLessonDone, nextLesson, resetCoursePathStore, unitDone, type ProgressSources } from "@/features/course/course-progress";
import { activityKey, COURSE_UNITS, courseStages, lessonMark, phase1Units, startUnitForLevel, unitMinutes } from "@/features/course/phase1-units";
import { checkpointUnits } from "@/features/tests/test-logic";
import { grammarPointById } from "@/features/grammar/points";
import { setInfo } from "@/features/toeic-path/schedule";
import { ipaLessonGroups } from "@/features/ipa/lab-catalog";
import { collectLessonDocuments } from "@/server/content/lesson-documents";
import { resetWordSetStore } from "@/features/word-sets/use-word-set-store";
import { markLessonFinished, resetFinishedLessons } from "@/components/use-finished-lessons";
import { resetLevelCheckMemory } from "@/features/onboarding/use-level-check-record";
import { levelCheckStorageKey } from "@/features/onboarding/level-check";
import { coursePathCopy } from "@/i18n/course-path";

// COURSE-001: path ordering and composition (AC1), start-unit mapping, completion marks (AC2) and guest mode.
const t = coursePathCopy.vi;
beforeEach(() => { resetCoursePathStore(); resetWordSetStore(); resetFinishedLessons(); resetLevelCheckMemory(); localStorage.clear(); });

describe("units 1–20 (AC1)", () => {
  const documents = new Map(collectLessonDocuments().map(document => [document.key, document]));
  const rank = { A0: 0, A1: 1, A2: 2, "A2+": 2.5, B1: 3, B2: 4 } as Record<string, number>;

  it("has stages 1A (units 1–8) and 1B (9–20) in order, with checkpoints every four units", () => {
    expect(phase1Units.map(unit => unit.number)).toEqual(Array.from({ length: COURSE_UNITS }, (_, index) => index + 1));
    expect(courseStages.map(stage => stage.units)).toEqual([[1, 8], [9, 20], [21, 28]]);
    expect(phase1Units.filter(unit => unit.stage === "1A").map(unit => unit.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(phase1Units.filter(unit => unit.checkpoint).map(unit => unit.number)).toEqual(checkpointUnits.filter(n => n <= 20));
    expect(startUnitForLevel).toEqual({ A0: 1, A1: 9, A2: 21, B1: 28 });
  });
  it("gives every unit words, pronunciation, grammar and one lesson per skill, with an estimated time", () => {
    for (const unit of phase1Units) {
      const slots = new Set(unit.lessons.map(lesson => lesson.slot));
      for (const slot of ["vocabulary", "pronunciation", "grammar", "listening", "reading", "speaking", "writing"]) expect(slots.has(slot as never), `unit ${unit.number} ${slot}`).toBe(true);
      expect(unitMinutes(unit), `unit ${unit.number}`).toBeGreaterThanOrEqual(240);
      expect(unitMinutes(unit), `unit ${unit.number}`).toBeLessThanOrEqual(480);
      expect(new Set(unit.lessons.map(lesson => lessonMark(unit, lesson))).size).toBe(unit.lessons.length);
    }
  });
  it("links only to published content at the stage level, with the published title", () => {
    for (const unit of phase1Units) for (const lesson of unit.lessons) {
      const where = `unit ${unit.number} ${lesson.slot} ${lesson.id}`;
      const key = activityKey(lesson);
      if (key) {
        const document = documents.get(key);
        expect(document, where).toBeDefined();
        const item = (document!.body.lesson ?? document!.body.set ?? document!.body.topic ?? document!.body.task) as { title: string | { en: string }; level?: string };
        expect(typeof item.title === "string" ? item.title : item.title.en, where).toBe(lesson.slot === lesson.section && "title" in lesson ? lesson.title : "");
        expect(rank[item.level ?? document!.cefr], where).toBeLessThanOrEqual(unit.stage === "1A" ? rank.A1 : rank["A2+"]);
      }
      if (lesson.slot === "grammar") { const point = grammarPointById.get(lesson.id); expect(point, where).toBeDefined(); expect(["A1", "A2"]).toContain(point!.cefr); }
      if (lesson.slot === "vocabulary") expect(["a1", "a2"]).toContain(setInfo.get(lesson.id)?.level);
      if (lesson.slot === "pronunciation") expect(ipaLessonGroups.map(group => group.slug)).toContain(lesson.id);
    }
  });
  it("uses a new grammar point in every unit and marks a repeated skill lesson as review", () => {
    expect(new Set(phase1Units.map(unit => unit.lessons.find(lesson => lesson.slot === "grammar")!.id)).size).toBe(COURSE_UNITS);
    const seen = new Set<string>();
    for (const unit of phase1Units) for (const lesson of unit.lessons) {
      const key = activityKey(lesson); if (!key) continue;
      expect(lesson.review, `${unit.number} ${key}`).toBe(seen.has(key)); seen.add(key);
    }
  });
});

describe("progress (AC2)", () => {
  const none: ProgressSources = { finished: {}, recorded: new Set(), wordProgress: {}, marks: {} };
  it("marks skill lessons from this browser or from server credits, word sets from practice and the rest from ticks", () => {
    const unit = phase1Units[0];
    const [listening] = unit.lessons.filter(lesson => lesson.slot === "listening");
    const words = unit.lessons.find(lesson => lesson.slot === "vocabulary")!;
    const grammar = unit.lessons.find(lesson => lesson.slot === "grammar")!;
    expect(isLessonDone(unit, listening, none)).toBe(false);
    expect(isLessonDone(unit, listening, { ...none, finished: { [activityKey(listening)!]: true } })).toBe(true);
    expect(isLessonDone(unit, listening, { ...none, recorded: new Set([activityKey(listening)!]) })).toBe(true);
    expect(isLessonDone(unit, words, { ...none, wordProgress: { [words.id]: { easy: true } } })).toBe(true);
    expect(isLessonDone(unit, grammar, { ...none, marks: { [lessonMark(unit, grammar)]: true } })).toBe(true);
  });
  it("the current unit is the first unfinished one from the start; Continue opens its first unfinished lesson", () => {
    expect(currentUnit(phase1Units, 1, none).number).toBe(1);
    expect(currentUnit(phase1Units, 9, none).number).toBe(9);
    const unit9 = phase1Units[8];
    const all = { ...none, marks: Object.fromEntries(unit9.lessons.map(lesson => [lessonMark(unit9, lesson), true])), finished: Object.fromEntries(unit9.lessons.flatMap(lesson => activityKey(lesson) ? [[activityKey(lesson)!, true as const]] : [])), wordProgress: Object.fromEntries(unit9.lessons.filter(lesson => lesson.slot === "vocabulary").map(lesson => [lesson.id, { easy: true }])) };
    expect(unitDone(unit9, all)).toBe(unit9.lessons.length);
    expect(currentUnit(phase1Units, 9, all).number).toBe(10);
    expect(nextLesson(unit9, all)).toBeUndefined();
    expect(nextLesson(unit9, none)).toBe(unit9.lessons[0]);
  });
});

describe("the course screen", () => {
  it("asks for a start unit, follows the level check suggestion and shows the unit with one Continue action", async () => {
    localStorage.setItem(levelCheckStorageKey, JSON.stringify({ version: 1, status: "done", level: "A1", source: "check", updatedAt: "2026-12-06T00:00:00Z" }));
    const user = userEvent.setup(); render(<LocaleProvider><CoursePath /></LocaleProvider>);
    expect(await screen.findByRole("heading", { name: t.startTitle })).toBeInTheDocument();
    expect(screen.getByText(t.suggested("A1"))).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Unit 9/ }));
    const unit = phase1Units[8];
    expect(screen.getByRole("heading", { level: 2, name: `${t.unit(9)}: ${unit.title.vi}` })).toHaveFocus();
    const primary = screen.getAllByRole("link").filter(link => link.dataset.action === "primary");
    expect(primary).toHaveLength(1);
    expect(primary[0]).toHaveAttribute("href", `/home/word-sets?set=${unit.lessons[0].id}`);
    expect(JSON.parse(localStorage.getItem("tenglish.coursePath")!)).toMatchObject({ start: 9 });
  });

  it("ticks grammar by hand, counts finished lessons and lets the learner open another unit from a collapsed stage", async () => {
    localStorage.setItem("tenglish.coursePath", JSON.stringify({ start: 1, marks: {} }));
    const first = phase1Units[0]; const listening = first.lessons.find(lesson => lesson.slot === "listening")!;
    markLessonFinished("listening", listening.id);
    const user = userEvent.setup(); render(<LocaleProvider><CoursePath /></LocaleProvider>);
    const card = await screen.findByRole("region", { name: `${t.unit(1)}: ${first.title.vi}` });
    expect(within(card).getByText(t.doneCount(1, first.lessons.length), { exact: false })).toBeInTheDocument();
    const grammar = first.lessons.find(lesson => lesson.slot === "grammar")!;
    await user.click(screen.getByRole("checkbox", { name: t.markDone(grammarPointById.get(grammar.id)!.title.vi) }));
    expect(within(card).getByText(t.doneCount(2, first.lessons.length), { exact: false })).toBeInTheDocument();
    const stage = screen.getByText(`${t.stage("1B")}: ${courseStages[1].title.vi}`).closest("details")!;
    expect(stage).not.toHaveAttribute("open");
    await user.click(within(stage).getByRole("button", { name: new RegExp(phase1Units[11].title.vi) }));
    expect(screen.getByRole("heading", { level: 2, name: `${t.unit(12)}: ${phase1Units[11].title.vi}` })).toHaveFocus();
    expect(screen.getByText(t.viewing, { exact: false })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: t.backToCurrent }));
    expect(screen.getByRole("heading", { level: 2, name: `${t.unit(1)}: ${first.title.vi}` })).toBeInTheDocument();
  });

  it("marks lessons a signed-in learner finished on another device (server credits)", async () => {
    localStorage.setItem("tenglish.coursePath", JSON.stringify({ start: 1, marks: {} }));
    const reading = phase1Units[0].lessons.find(lesson => lesson.slot === "reading")!;
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ lessonKeys: [activityKey(reading)] }), { status: 200, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    render(<LocaleProvider><CoursePath /></LocaleProvider>);
    const card = screen.getByRole("region", { name: `${t.unit(1)}: ${phase1Units[0].title.vi}` });
    expect(await within(card).findByText(t.doneCount(1, phase1Units[0].lessons.length), { exact: false })).toBeInTheDocument();
    expect(String((fetchMock.mock.calls[0] as unknown[])[0])).toContain("/api/v1/me/lesson-activities");
    vi.unstubAllGlobals();
  });

  it("guests see the path with no request and nothing saved in the browser", async () => {
    const fetchMock = vi.fn(); vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup(); render(<LocaleProvider><GuestProvider><CoursePath /></GuestProvider></LocaleProvider>);
    await user.click(await screen.findByRole("button", { name: /Unit 1(?!\d)/ }));
    expect(screen.getByText(t.guestNote)).toBeInTheDocument();
    expect(screen.getAllByRole("link").find(link => link.dataset.action === "primary")).toHaveAttribute("href", expect.stringMatching(/^\/guest\/word-sets\?set=/));
    await user.click(screen.getAllByRole("checkbox")[0]);
    expect(localStorage.getItem("tenglish.coursePath")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
