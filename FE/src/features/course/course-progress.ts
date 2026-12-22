"use client";
import { useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
import { activityKey, lessonMark, type CourseUnit, type ExamFocus, type IeltsVariant, type UnitLesson } from "./phase1-units";
import { IELTS_LAST_UNIT } from "./ielts-track-units";
import { isSetPassed, type SetPassed } from "@/features/word-sets/set-passed";

/**
 * COURSE-001 progress. A skill lesson is done when it was finished in this browser (UI-011) or, for a signed-in learner,
 * when the server has a completion credit for it (PROGRESS-005, any device). A word set is done from word-set practice.
 * Grammar, pronunciation and checkpoint slots have no completion record, so the learner ticks them on the path.
 */
export type ProgressSources = { finished: Record<string, true>; recorded: ReadonlySet<string>; wordProgress: Record<string, SetPassed>; marks: Record<string, boolean> };

export function isLessonDone(unit: CourseUnit, lesson: UnitLesson, sources: ProgressSources) {
  const key = activityKey(lesson);
  if (key) return Boolean(sources.finished[key]) || sources.recorded.has(key);
  if (lesson.slot === "vocabulary" && lesson.section === "word-sets") return isSetPassed(sources.wordProgress[lesson.id]);
  return Boolean(sources.marks[lessonMark(unit, lesson)]);
}
export const unitDone = (unit: CourseUnit, sources: ProgressSources) => unit.lessons.filter(lesson => isLessonDone(unit, lesson, sources)).length;

/** The first unit from `start` with unfinished work; the last unit when everything is done. */
export function currentUnit(units: readonly CourseUnit[], start: number, sources: ProgressSources): CourseUnit {
  for (const unit of units) if (unit.number >= start && unitDone(unit, sources) < unit.lessons.length) return unit;
  return units[units.length - 1];
}
/** The lesson the Continue action opens: the first unfinished one, skills before ticks. */
export function nextLesson(unit: CourseUnit, sources: ProgressSources): UnitLesson | undefined {
  return unit.lessons.find(lesson => !isLessonDone(unit, lesson, sources));
}

// ---------------------------------------------------------------- local store (start unit and manual ticks)

/** Marks are keyed by unit, slot and lesson, so switching the exam focus keeps every mark (COURSE-003-AC1). */
type Stored = { start?: number; focus?: ExamFocus; variant?: IeltsVariant; marks: Record<string, boolean> };
const storageKey = "tenglish.coursePath";
const changeEvent = "tenglish-course-path-change";
const empty: Stored = { marks: {} };
const cache: { raw: string | null; value: Stored; memory: string | null; blocked: boolean } = { raw: null, value: empty, memory: null, blocked: false };

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => { if (event.key === null || event.key === storageKey) onChange(); };
  window.addEventListener("storage", onStorage);
  window.addEventListener(changeEvent, onChange);
  return () => { window.removeEventListener("storage", onStorage); window.removeEventListener(changeEvent, onChange); };
}
function readRaw(persist: boolean) {
  if (!persist || cache.blocked) return cache.memory;
  try { return localStorage.getItem(storageKey); } catch { cache.blocked = true; return cache.memory; }
}
function snapshotOf(persist: boolean): Stored {
  const raw = readRaw(persist);
  if (raw === cache.raw) return cache.value;
  let value: Stored = empty;
  try {
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === "object") value = {
      start: Number.isInteger(parsed.start) && parsed.start >= 1 && parsed.start <= IELTS_LAST_UNIT ? parsed.start : undefined,
      variant: parsed.variant === "academic" || parsed.variant === "general_training" ? parsed.variant : undefined,
      focus: parsed.focus === "toeic" || parsed.focus === "ielts" ? parsed.focus : undefined,
      marks: parsed.marks && typeof parsed.marks === "object" && !Array.isArray(parsed.marks) ? parsed.marks : {},
    };
  } catch { /* corrupt value: start fresh */ }
  cache.raw = raw; cache.value = value;
  return value;
}
function write(next: Stored, persist: boolean) {
  const raw = JSON.stringify(next);
  cache.memory = raw;
  if (persist) try { localStorage.setItem(storageKey, raw); } catch { cache.blocked = true; }
  window.dispatchEvent(new Event(changeEvent));
}

/** Guests (`persist` false) keep the start unit and ticks for this page view only; nothing is written to the browser. */
export function useCoursePathStore(persist: boolean) {
  const snapshot = () => snapshotOf(persist);
  const stored = useSyncExternalStore(subscribe, snapshot, () => null);
  return {
    ready: stored !== null,
    start: stored?.start,
    focus: stored?.focus,
    setFocus: (focus: ExamFocus) => write({ ...snapshot(), focus }, persist),
    variant: stored?.variant,
    setVariant: (variant: IeltsVariant) => write({ ...snapshot(), variant }, persist),
    marks: stored?.marks ?? empty.marks,
    setStart: (start: number | undefined) => write({ ...snapshot(), start }, persist),
    toggle: (mark: string, value: boolean) => { const current = snapshot(); const marks = { ...current.marks }; if (value) marks[mark] = true; else delete marks[mark]; write({ ...current, marks }, persist); },
  };
}
/** Test hook. */
export function resetCoursePathStore() { cache.raw = null; cache.value = empty; cache.memory = null; cache.blocked = false; }

// ---------------------------------------------------------------- server credits (signed-in learners)

const noKeys: ReadonlySet<string> = new Set();
/** Lessons this learner finished on any device. Off for guests; on failure the path falls back to this browser's marks. */
export function useRecordedLessons(enabled: boolean) {
  const query = useQuery({
    queryKey: ["me", "lesson-activities"],
    enabled,
    staleTime: 60_000,
    retry: false,
    queryFn: async ({ signal }) => {
      const body = await apiGet<{ lessonKeys?: unknown }>("/api/v1/me/lesson-activities", signal);
      return new Set(Array.isArray(body?.lessonKeys) ? body.lessonKeys.filter((key): key is string => typeof key === "string") : []);
    },
  });
  return { recorded: query.data ?? noKeys, failed: query.isError };
}
