"use client";

import { useSyncExternalStore } from "react";

/**
 * COURSE-007: which path (if any) opened the lesson on screen. A path link stores "<section>:<id>" for this tab
 * (sessionStorage), and a finish screen shows the path's next step only when it finished that same item, so a lesson
 * opened from the library or another tab never claims to belong to a path. With storage blocked it lasts for this page.
 */
export type PathKind = "toeic" | "course";
type Stored = { path: PathKind; target: string };

const storageKey = "tenglish.pathReturn";
const changeEvent = "tenglish-path-return-change";
/** Same-page "next" links hand their URL (event detail) to the open page's lesson parameter reader (see useLessonParam). */
export const LESSON_PARAM_EVENT = "tenglish-lesson-param";
let memory: string | null = null;

export const pathTarget = (section: string, id: string) => `${section}:${id}`;

function readRaw() {
  try { return sessionStorage.getItem(storageKey); } catch { return memory; }
}
function subscribe(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  return () => window.removeEventListener(changeEvent, onChange);
}
function parse(raw: string | null): Stored | null {
  try {
    const value = raw ? JSON.parse(raw) : null;
    return value && (value.path === "toeic" || value.path === "course") && typeof value.target === "string" ? value : null;
  } catch { return null; }
}

export function rememberPathTarget(path: PathKind, section: string, id: string) {
  const raw = JSON.stringify({ path, target: pathTarget(section, id) } satisfies Stored);
  memory = raw;
  try { sessionStorage.setItem(storageKey, raw); } catch { /* blocked: memory only */ }
  window.dispatchEvent(new Event(changeEvent));
}

/** The path that opened `section:id`, or null. Null during server rendering. */
export function usePathOf(section: string, id: string): PathKind | null {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  const stored = parse(raw);
  return stored && stored.target === pathTarget(section, id) ? stored.path : null;
}

/** Test hook. */
export function resetPathReturn() {
  memory = null;
  try { sessionStorage.removeItem(storageKey); } catch { /* blocked */ }
}
