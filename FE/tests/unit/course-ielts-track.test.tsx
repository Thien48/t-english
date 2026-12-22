import { render, screen, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { CoursePath } from "@/features/course/course-path";
import { isLessonDone, resetCoursePathStore } from "@/features/course/course-progress";
import { hrefOf, labelOf } from "@/features/course/course-links";
import trackTitles from "@/features/word-sets/data/track-titles.json";
import { activityKey, courseUnits, lessonMark, stagesFor } from "@/features/course/phase1-units";
import { IELTS_LAST_UNIT, ieltsStages, isPractice, isSelfReview } from "@/features/course/ielts-track-units";
import { SPEAKING_DESCRIPTORS_URL, speakingDescriptors, WRITING_DESCRIPTORS_URL, writingDescriptors } from "@/features/course/ielts-descriptors";
import { collectLessonDocuments } from "@/server/content/lesson-documents";
import { grammarPointById } from "@/features/grammar/points";
import { setInfo } from "@/features/toeic-path/schedule";
import { resetWordSetStore } from "@/features/word-sets/use-word-set-store";
import { resetFinishedLessons } from "@/components/use-finished-lessons";
import { resetLevelCheckMemory } from "@/features/onboarding/use-level-check-record";
import { coursePathCopy } from "@/i18n/course-path";

// COURSE-005 part 1: units 29–72 by variant (AC1), descriptor self-review (AC3), localized screen (AC4).
const t = coursePathCopy.vi;
beforeEach(() => { resetCoursePathStore(); resetWordSetStore(); resetFinishedLessons(); resetLevelCheckMemory(); localStorage.clear(); window.history.replaceState(null, "", "/"); });
const documents = new Map(collectLessonDocuments().map(document => [document.key, document]));
const track = (variant: "academic" | "general_training") => courseUnits("ielts", variant).filter(unit => unit.number >= 29);

describe("IELTS 6.5 track units (AC1)", () => {
  it("adds units 29–72 in three stages for IELTS; TOEIC has its own track to unit 52 (COURSE-004)", () => {
    expect(courseUnits("toeic").at(-1)!.number).toBe(52);
    expect(courseUnits("ielts").map(unit => unit.number)).toEqual(Array.from({ length: IELTS_LAST_UNIT }, (_, index) => index + 1));
    expect(ieltsStages.map(stage => stage.units)).toEqual([[29, 48], [49, 64], [65, 72]]);
    expect(stagesFor("ielts").map(stage => stage.id)).toEqual(["1A", "1B", "1C", "2I-a", "2I-b", "2I-c"]);
    expect(stagesFor("toeic").map(stage => stage.id)).toEqual(["1A", "1B", "1C", "2T-a", "2T-b", "2T-c"]);
  });
  for (const variant of ["academic", "general_training"] as const) it(`${variant}: every unit has the plan's skills with IELTS content of the right kind`, () => {
    for (const unit of track(variant)) {
      const slots = unit.lessons.map(lesson => lesson.slot);
      expect(slots, `unit ${unit.number}`).toEqual(expect.arrayContaining(["speaking", "writing"]));
      if (unit.stage === "2I-c") expect(unit.lessons.some(isPractice) && unit.lessons.some(isSelfReview), `unit ${unit.number}`).toBe(true);
      else expect(slots, `unit ${unit.number}`).toEqual(expect.arrayContaining(["grammar", "listening", "reading", "vocabulary"]));
      if (unit.stage === "2I-b") expect(unit.lessons.some(isSelfReview)).toBe(true);
      for (const lesson of unit.lessons) {
        const key = activityKey(lesson);
        if (lesson.slot === "grammar") expect(grammarPointById.get(lesson.id)?.cefr, lesson.id).toBe(unit.stage === "2I-a" ? "B1" : "B2");
        // VOCAB-021: the IELTS track set of the unit number sits beside the general set, units 29–67.
        if (lesson.section === "unit-words") { expect(lesson.id, `unit ${unit.number}`).toBe(`ielts-${unit.number}`); expect(unit.number).toBeLessThanOrEqual(67); expect(trackTitles.ielts[String(unit.number) as keyof typeof trackTitles.ielts], lesson.id).toBeDefined(); }
        else if (lesson.slot === "vocabulary") expect(unit.stage === "2I-a" ? ["b1", "b2"] : ["b2"]).toContain(setInfo.get(lesson.id)?.level);
        if (!key) continue;
        const document = documents.get(key)!; expect(document, key).toBeDefined();
        const item = (document.body.set ?? document.body.lesson ?? document.body.task) as { title: string | { en: string }; format?: { exam: string; task?: number; variant?: string }; kind?: string };
        expect(typeof item.title === "string" ? item.title : item.title.en, key).toBe("title" in lesson ? lesson.title : "");
        if (lesson.slot === "listening") expect(document.format).toMatch(/^ielts-listening-/);
        if (lesson.slot === "speaking") expect(item.kind).toMatch(/^ielts-part[123]$/);
        if (lesson.slot === "reading") { expect(["exam-ielts", "ielts"]).toContain(document.format); expect(lesson.id).not.toMatch(variant === "academic" ? /-gt-/ : /-ac-/); }
        if (lesson.slot === "writing") {
          expect(item.format?.exam).toBe("ielts");
          if (item.format?.task === 1) expect(item.format.variant).toBe(variant);
        }
      }
    }
  });
  it("opens one IELTS word set per unit 29–67 on the unit-words page and ticks it by hand (VOCAB-021)", () => {
    for (const variant of ["academic", "general_training"] as const) for (const unit of track(variant)) {
      const sets = unit.lessons.filter(lesson => lesson.section === "unit-words");
      expect(sets.map(lesson => lesson.id), `unit ${unit.number}`).toEqual(unit.number <= 67 ? [`ielts-${unit.number}`] : []);
      for (const lesson of sets) {
        expect(labelOf(lesson, unit, coursePathCopy.en, "en", {}, (topic: string, n: number) => `${topic} · Set ${n}`).text, lesson.id).toContain(trackTitles.ielts[String(unit.number) as keyof typeof trackTitles.ielts].en);
        expect(hrefOf("/home", lesson, variant)).toBe(`/home/unit-words?unit=${lesson.id}`);
        expect(isLessonDone(unit, lesson, { finished: {}, recorded: new Set(), wordProgress: {}, marks: {} })).toBe(false);
        expect(isLessonDone(unit, lesson, { finished: {}, recorded: new Set(), wordProgress: {}, marks: { [lessonMark(unit, lesson)]: true } })).toBe(true);
      }
    }
  });
  it("switching variant changes only reading and Task 1 and keeps the other marks", () => {
    const academic = track("academic"), general = track("general_training");
    academic.forEach((unit, index) => {
      const other = general[index];
      const keep = (list: typeof unit.lessons) => list.filter(lesson => lesson.slot !== "reading" && lesson.slot !== "writing").map(lesson => lessonMark(unit, lesson));
      expect(keep(unit.lessons)).toEqual(keep(other.lessons));
      const essays = (list: typeof unit.lessons) => list.filter(lesson => lesson.slot === "writing" && lesson.id.startsWith("w3-essay")).map(lesson => lesson.id);
      expect(essays(unit.lessons)).toEqual(essays(other.lessons));
    });
  });
});

describe("band descriptor self-review (AC3)", () => {
  it("paraphrases four writing and four speaking criteria for bands 5–7 in EN, VI and ES and links the public descriptors", () => {
    expect(writingDescriptors.map(item => item.id)).toEqual(["task", "coherence", "lexical", "grammar"]);
    expect(speakingDescriptors.map(item => item.id)).toEqual(["fluency", "lexical", "grammar", "pronunciation"]);
    for (const item of [...writingDescriptors, ...speakingDescriptors]) for (const band of [5, 6, 7] as const) for (const locale of ["en", "vi", "es"] as const) expect(item.bands[band][locale].length, `${item.id} ${band} ${locale}`).toBeGreaterThan(30);
    expect(WRITING_DESCRIPTORS_URL).toMatch(/^https:\/\/ielts\.org\//); expect(SPEAKING_DESCRIPTORS_URL).toMatch(/^https:\/\//);
  });
});

describe("the course screen on the IELTS track", () => {
  const start = (unit: number, extra: Record<string, unknown> = {}) => localStorage.setItem("tenglish.coursePath", JSON.stringify({ start: unit, focus: "ielts", marks: {}, ...extra }));

  it("asks for the variant, swaps the reading on switch and keeps the grammar tick", async () => {
    const unit = track("academic")[0]; const grammar = unit.lessons.find(lesson => lesson.slot === "grammar")!;
    start(29, { marks: { [lessonMark(unit, grammar)]: true } });
    const user = userEvent.setup(); render(<LocaleProvider><CoursePath /></LocaleProvider>);
    expect(await screen.findByText(t.variantDefault)).toBeInTheDocument();
    const reading = (variant: "academic" | "general_training") => { const lesson = track(variant)[0].lessons.find(lesson => lesson.slot === "reading"); return lesson && "title" in lesson ? lesson.title : ""; };
    expect(screen.getByRole("link", { name: reading("academic") })).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "General Training" }));
    expect(screen.getByRole("link", { name: reading("general_training") })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: t.markDone(grammarPointById.get(grammar.id)!.title.vi) })).toBeChecked();
    expect(JSON.parse(localStorage.getItem("tenglish.coursePath")!)).toMatchObject({ variant: "general_training" });
  });

  it("a test-stage unit links the timed practice and opens the descriptor self-review, which never gives a band", async () => {
    start(65);
    const user = userEvent.setup(); render(<LocaleProvider><CoursePath /></LocaleProvider>);
    expect(await screen.findByRole("link", { name: t.practiceTest })).toHaveAttribute("href", "/home/tests?full=academic");
    await user.click(screen.getByText(t.descriptorsTitle));
    expect(screen.getByText(t.noBand)).toBeInTheDocument();
    const writing = screen.getByRole("region", { name: t.descriptorsWriting });
    expect(within(writing).getByText(writingDescriptors[0].bands[6].vi)).toBeInTheDocument();
    expect(within(writing).getByRole("link", { name: t.descriptorsLink.writing })).toHaveAttribute("href", WRITING_DESCRIPTORS_URL);
    expect(screen.getByRole("link", { name: t.selfReviewLabel })).toHaveAttribute("href", "#course-self-review");
  });

  it("unit 28 now points IELTS learners to unit 29 in this course", async () => {
    start(28);
    render(<LocaleProvider><CoursePath /></LocaleProvider>);
    expect(await screen.findByText(t.ieltsTrackHere)).toBeInTheDocument();
  });
});
