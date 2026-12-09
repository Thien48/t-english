import { render, screen, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { CoursePath } from "@/features/course/course-path";
import { currentUnit, isLessonDone, resetCoursePathStore, unitDone, type ProgressSources } from "@/features/course/course-progress";
import { activityKey, courseUnits } from "@/features/course/phase1-units";
import { isStrategy, isTimed, TOEIC_LAST_UNIT, toeicStages } from "@/features/course/toeic-track-units";
import { collectLessonDocuments } from "@/server/content/lesson-documents";
import { grammarPointById } from "@/features/grammar/points";
import { buildSchedule } from "@/features/toeic-path/schedule";
import { strategyTips } from "@/features/toeic-path/guide";
import { resetWordSetStore } from "@/features/word-sets/use-word-set-store";
import { resetFinishedLessons } from "@/components/use-finished-lessons";
import { resetLevelCheckMemory } from "@/features/onboarding/use-level-check-record";
import { coursePathCopy } from "@/i18n/course-path";
import { GuestProvider } from "@/features/guest/guest-context";

// COURSE-004 part 1: units 29–52 from the TOEIC path weeks (AC1), optional Speaking & Writing strand (AC3), screen (AC4).
const t = coursePathCopy.vi;
beforeEach(() => { resetCoursePathStore(); resetWordSetStore(); resetFinishedLessons(); resetLevelCheckMemory(); localStorage.clear(); window.history.replaceState(null, "", "/"); });
const documents = new Map(collectLessonDocuments().map(document => [document.key, document]));
const track = () => courseUnits("toeic").filter(unit => unit.number >= 29);
const none: ProgressSources = { finished: {}, recorded: new Set(), wordProgress: {}, marks: {} };

describe("TOEIC 650 track units (AC1)", () => {
  it("has units 29–52 in the plan's three stages", () => {
    expect(track().map(unit => unit.number)).toEqual(Array.from({ length: 24 }, (_, index) => index + 29));
    expect(TOEIC_LAST_UNIT).toBe(52);
    expect(toeicStages.map(stage => [stage.id, ...stage.units])).toEqual([["2T-a", 29, 40], ["2T-b", 41, 48], ["2T-c", 49, 52]]);
  });

  it("unit N carries week N of the TOEIC path: same word sets, lessons, strategy and timed practice, in that order", () => {
    const weeks = buildSchedule();
    for (const unit of track()) {
      const week = weeks[unit.number - 1];
      const ids = (kind: string) => week.filter(task => task.kind === kind).map(task => task.ref);
      expect(unit.lessons.filter(lesson => lesson.slot === "vocabulary").map(lesson => lesson.id), `unit ${unit.number}`).toEqual(ids("words"));
      expect(unit.lessons.filter(lesson => lesson.slot === "listening").map(lesson => lesson.id)).toEqual(ids("listening"));
      expect(unit.lessons.filter(lesson => lesson.slot === "reading").map(lesson => lesson.id)).toEqual(ids("reading"));
      expect(unit.lessons.filter(isStrategy).map(lesson => lesson.id.slice(9))).toEqual(ids("strategy"));
      expect(unit.lessons.filter(isTimed).map(lesson => lesson.id.slice(6))).toEqual(ids("mock"));
      if (unit.lessons.some(isTimed)) expect(isTimed(unit.lessons[0]), `unit ${unit.number} opens with its timed practice`).toBe(true);
      for (const lesson of unit.lessons.filter(isStrategy)) expect(strategyTips[lesson.id.slice(9)]).toBeDefined();
    }
  });

  it("follows the eight-week schedule: diagnostic first (41), timed practice (46), full tests at 48 and 51", () => {
    const timed = track().flatMap(unit => unit.lessons.filter(isTimed).map(lesson => [unit.number, lesson.id]));
    expect(timed).toEqual([[41, "timed-diagnostic"], [46, "timed-timed"], [48, "timed-full"], [51, "timed-full"]]);
  });

  it("2T-a teaches one different B1 grammar point per unit; later stages have none", () => {
    const grammar = track().flatMap(unit => unit.lessons.filter(lesson => lesson.slot === "grammar").map(lesson => [unit.stage, lesson.id]));
    expect(grammar).toHaveLength(12);
    expect(new Set(grammar.map(([, id]) => id)).size).toBe(12);
    for (const [stage, id] of grammar) { expect(stage).toBe("2T-a"); expect(grammarPointById.get(id)?.cefr).toBe("B1"); }
  });

  it("every linked lesson exists with the title shown; repeats from units 1–52 are marked review", () => {
    const seen = new Set<string>();
    for (const unit of courseUnits("toeic")) for (const lesson of [...unit.lessons, ...(unit.strand ?? [])]) {
      const key = activityKey(lesson);
      if (!key) continue;
      if (unit.number < 29) { seen.add(key); continue; }
      const document = documents.get(key)!; expect(document, key).toBeDefined();
      const item = (document.body.set ?? document.body.lesson ?? document.body.task) as { title: string | { en: string } };
      expect(typeof item.title === "string" ? item.title : item.title.en, key).toBe("title" in lesson ? lesson.title : "");
      if (!unit.strand?.includes(lesson)) expect(lesson.review, `${unit.number} ${key}`).toBe(seen.has(key));
      if (!unit.strand?.includes(lesson)) seen.add(key);
    }
  });
});

describe("optional Speaking & Writing strand (AC3)", () => {
  it("each unit has one TOEIC speaking and one TOEIC writing task that never count in the unit's progress", () => {
    for (const unit of track()) {
      expect(unit.strand!.map(lesson => lesson.slot), `unit ${unit.number}`).toEqual(["speaking", "writing"]);
      expect(unit.lessons.some(lesson => lesson.slot === "speaking" || lesson.slot === "writing")).toBe(false);
      const finished = Object.fromEntries(unit.strand!.map(lesson => [activityKey(lesson)!, true as const]));
      expect(unitDone(unit, { ...none, finished })).toBe(unitDone(unit, none));
      for (const lesson of unit.strand!) expect(isLessonDone(unit, lesson, { ...none, finished })).toBe(true);
    }
    // A finished strand never moves the learner past a unit.
    const units = courseUnits("toeic");
    const finished = Object.fromEntries(track().flatMap(unit => unit.strand!.map(lesson => [activityKey(lesson)!, true as const])));
    expect(currentUnit(units, 29, { ...none, finished }).number).toBe(29);
  });
});

describe("the course screen on the TOEIC track (AC4)", () => {
  const start = (unit: number, extra: Record<string, unknown> = {}) => localStorage.setItem("tenglish.coursePath", JSON.stringify({ start: unit, focus: "toeic", marks: {}, ...extra }));

  it("unit 29 shows the source, the strategy panel and the strand with a self-assessment stored apart", async () => {
    start(29);
    const user = userEvent.setup(); render(<LocaleProvider><CoursePath /></LocaleProvider>);
    expect(await screen.findByRole("heading", { level: 2, name: new RegExp(`Unit 29: ${grammarPointById.get(track()[0].lessons.find(lesson => lesson.slot === "grammar")!.id)!.title.vi}`) })).toBeInTheDocument();
    expect(screen.getByText(t.toeicSource, { exact: false })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t.formatLink })).toHaveAttribute("href", expect.stringMatching(/^https:\/\/www\.ets\.org\//));
    const strategy = screen.getByRole("link", { name: t.strategyLabel(strategyTips.part2.title.vi) });
    expect(strategy).toHaveAttribute("href", "#course-strategy");
    await user.click(screen.getByText(t.strategyPanel));
    expect(screen.getByText(strategyTips.part2.tips[0].vi)).toBeInTheDocument();
    const strand = screen.getByRole("region", { name: t.strandTitle });
    expect(within(strand).getByText(t.strandIntro)).toBeInTheDocument();
    expect(within(strand).getByRole("link", { name: track()[0].strand![0].id === "speak-read-b1-office" ? "Read aloud: an office notice" : "" })).toHaveAttribute("href", "/home/speaking?lesson=speak-read-b1-office");
    const check = within(strand).getByRole("checkbox", { name: t.strandChecks.speaking[0] });
    const progress = () => screen.getAllByText(/Xong \d+\/\d+/)[0].textContent;
    const before = progress();
    await user.click(check);
    expect(check).toBeChecked();
    expect(JSON.parse(localStorage.getItem("tenglish.coursePath")!).marks).toEqual({ "u29-sw-speaking-0": true });
    expect(progress()).toBe(before);
  });

  it("timed practice opens the TOEIC mock and says no full test or score is given", async () => {
    start(41);
    render(<LocaleProvider><CoursePath /></LocaleProvider>);
    const links = await screen.findAllByRole("link", { name: new RegExp(t.timed.diagnostic) });
    for (const link of links) expect(link).toHaveAttribute("href", "/home/tests?mock=toeic");
    expect(screen.getByText(t.timedNote)).toBeInTheDocument();
  });

  it("full-test units open the 200-question TOEIC test", async () => {
    start(48);
    render(<LocaleProvider><CoursePath /></LocaleProvider>);
    const links = await screen.findAllByRole("link", { name: name => name.includes(t.timed.full) });
    for (const link of links) expect(link).toHaveAttribute("href", "/home/tests?full=toeic");
  });

  it("unit 28 points TOEIC learners to unit 29 here", async () => {
    start(28);
    render(<LocaleProvider><CoursePath /></LocaleProvider>);
    expect(await screen.findByText(t.toeicTrackHere)).toBeInTheDocument();
  });

  it("guests keep strand ticks in memory only", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><GuestProvider><CoursePath /></GuestProvider></LocaleProvider>);
    await user.click(await screen.findByRole("button", { name: /Unit 28/ }));
    await user.click(await screen.findByRole("button", { name: new RegExp(t.stage("2T-a")) }).catch(() => screen.getByText(new RegExp(t.stage("2T-a")))));
    await user.click(screen.getByRole("button", { name: /^29/ }));
    const strand = screen.getByRole("region", { name: t.strandTitle });
    expect(within(strand).getByRole("link", { name: "Read aloud: an office notice" })).toHaveAttribute("href", "/guest/speaking?lesson=speak-read-b1-office");
    await user.click(within(strand).getByRole("checkbox", { name: t.strandChecks.writing[0] }));
    expect(localStorage.getItem("tenglish.coursePath")).toBeNull();
  });
});
