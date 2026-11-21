"use client";

import { useSyncExternalStore } from "react";

/**
 * Lessons finished in this browser (UI-011), keyed "section:lessonId". A per-viewer convenience for the "finished"
 * mark on lesson cards and the TOEIC path. It never reaches the server itself; the streak credit for signed-in
 * learners is sent by useLessonCompletion (PROGRESS-005). With storage blocked the marks last for this page view.
 */
export type LessonSection = "listening" | "reading" | "writing" | "speaking";
const storageKey = "tenglish.finishedLessons";
const changeEvent = "tenglish-finished-lessons-change";
const empty: Record<string, true> = {};
const cache: { raw: string | null; value: Record<string, true>; memory: string | null; blocked: boolean } = { raw: null, value: empty, memory: null, blocked: false };

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => { if (event.key === null || event.key === storageKey) onChange(); };
  window.addEventListener("storage", onStorage);
  window.addEventListener(changeEvent, onChange);
  return () => { window.removeEventListener("storage", onStorage); window.removeEventListener(changeEvent, onChange); };
}
function readRaw() {
  if (cache.blocked) return cache.memory;
  try { return localStorage.getItem(storageKey); } catch { cache.blocked = true; return cache.memory; }
}
function snapshot() {
  const raw = readRaw();
  if (raw === cache.raw) return cache.value;
  let value = empty;
  try { const parsed = raw ? JSON.parse(raw) : null; if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) value = parsed; } catch { /* corrupt: start fresh */ }
  cache.raw = raw; cache.value = value;
  return value;
}

export const lessonKey = (section: LessonSection, id: string) => `${section}:${id}`;

export function markLessonFinished(section: LessonSection, id: string) {
  const current = snapshot(); const key = lessonKey(section, id);
  if (current[key]) return;
  const raw = JSON.stringify({ ...current, [key]: true });
  cache.memory = raw;
  try { localStorage.setItem(storageKey, raw); } catch { cache.blocked = true; }
  window.dispatchEvent(new Event(changeEvent));
}

export function useFinishedLessons() {
  const finished = useSyncExternalStore(subscribe, snapshot, () => empty);
  return { isFinished: (section: LessonSection, id: string) => Boolean(finished[lessonKey(section, id)]), finished };
}

/** Test hook. */
export function resetFinishedLessons() { cache.raw = null; cache.value = empty; cache.memory = null; cache.blocked = false; }
