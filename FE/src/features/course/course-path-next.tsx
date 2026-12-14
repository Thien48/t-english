"use client";

import { PathNextView, type NextStep } from "@/components/path-next-view";
import { useFinishedLessons } from "@/components/use-finished-lessons";
import { useGuest } from "@/features/guest/guest-context";
import { useWordSetStore } from "@/features/word-sets/use-word-set-store";
import { coursePathCopy } from "@/i18n/course-path";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale } from "@/i18n/messages";
import { toeicPathCopy } from "@/i18n/toeic-path";
import { hrefOf, labelOf } from "./course-links";
import { isLessonDone, useCoursePathStore, useRecordedLessons, type ProgressSources } from "./course-progress";
import { courseUnits, type CourseUnit, type UnitLesson } from "./phase1-units";

/**
 * COURSE-007: the course path's next unfinished lesson after the one just finished (from the learner's start unit), then
 * any unfinished lesson before it. With no match it is the path's first unfinished lesson.
 */
export function nextCourseLesson(units: readonly CourseUnit[], start: number, sources: ProgressSources, section: string, id: string): { unit: CourseUnit; lesson: UnitLesson } | null {
  const entries = units.filter(unit => unit.number >= start).flatMap(unit => unit.lessons.map(lesson => ({ unit, lesson })));
  const here = entries.findIndex(entry => entry.lesson.section === section && entry.lesson.id === id);
  const order = here < 0 ? entries : [...entries.slice(here + 1), ...entries.slice(0, here)];
  return order.find(entry => !isLessonDone(entry.unit, entry.lesson, sources)) ?? null;
}

export function CoursePathNext({ section, id, heading }: { section: string; id: string; heading?: "h2" | "h3" }) {
  const { locale } = useLocale();
  const t = coursePathCopy[locale]; const content = learningContentLocale(locale);
  const ipaLabels = toeicPathCopy[locale].ipaGroups as Record<string, string>; const wordsLabel = toeicPathCopy[locale].wordsLabel;
  const guest = useGuest(); const base = guest ? "/guest" : "/home";
  const store = useCoursePathStore(!guest);
  const { finished } = useFinishedLessons();
  const words = useWordSetStore();
  const { recorded } = useRecordedLessons(!guest);
  if (!store.ready) return null;
  const variant = store.variant ?? "academic";
  const sources: ProgressSources = { finished, recorded, wordProgress: words.progress, marks: store.marks };
  const next = nextCourseLesson(courseUnits(store.focus ?? "toeic", variant), store.start ?? 1, sources, section, id);
  let step: NextStep | null = null;
  if (next) {
    const label = labelOf(next.lesson, next.unit, t, content, ipaLabels, wordsLabel);
    const href = hrefOf(base, next.lesson, variant);
    step = { kind: t.slots[next.lesson.slot], label: label.text, lang: label.lang, href: href.startsWith("#") ? null : href, section: next.lesson.section, id: next.lesson.id };
  }
  return <PathNextView path="course" step={step} pathHref={`${base}/course`} heading={heading} />;
}
