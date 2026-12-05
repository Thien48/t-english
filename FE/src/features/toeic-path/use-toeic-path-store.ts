"use client";

import { useSyncExternalStore } from 'react';
import { remapToeicPathDone, TOEIC_PATH_VERSION } from '@/features/word-sets/relevel-remap';

// Per-viewer progress for the TOEIC path (start week and tasks marked done). Lives in this browser only; when storage
// is blocked it lasts for this page view.
type Stored = { start?: number; done: Record<string, boolean> };
const storageKey = 'tenglish.toeicPath';
const changeEvent = 'tenglish-toeic-path-change';
const empty: Stored = { done: {} };
const cache: { raw: string | null; value: Stored; memory: string | null; blocked: boolean } = { raw: null, value: empty, memory: null, blocked: false };

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => { if (event.key === null || event.key === storageKey) onChange(); };
  window.addEventListener('storage', onStorage);
  window.addEventListener(changeEvent, onChange);
  return () => { window.removeEventListener('storage', onStorage); window.removeEventListener(changeEvent, onChange); };
}
function readRaw() {
  if (cache.blocked) return cache.memory;
  try { return localStorage.getItem(storageKey); } catch { cache.blocked = true; return cache.memory; }
}
function snapshot(): Stored {
  const raw = readRaw();
  if (raw === cache.raw) return cache.value;
  let value: Stored = empty;
  try {
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === 'object') value = {
      start: Number.isInteger(parsed.start) && parsed.start >= 1 && parsed.start <= 52 ? parsed.start : undefined,
      // CONTENT-010: word-set task marks saved before the CEFR re-level referred to other sets and are dropped.
      done: parsed.done && typeof parsed.done === 'object' ? ((parsed.version ?? 1) < TOEIC_PATH_VERSION ? remapToeicPathDone(parsed.done) : parsed.done) : {},
    };
  } catch { /* corrupt value: start fresh */ }
  cache.raw = raw; cache.value = value;
  return value;
}
function write(next: Stored) {
  const raw = JSON.stringify({ ...next, version: TOEIC_PATH_VERSION });
  cache.memory = raw;
  try { localStorage.setItem(storageKey, raw); } catch { cache.blocked = true; }
  window.dispatchEvent(new Event(changeEvent));
}

/** `ready` is false during server rendering and hydration, so the page can avoid flashing the start picker. */
export function useToeicPathStore() {
  const stored = useSyncExternalStore(subscribe, snapshot, () => null);
  return {
    ready: stored !== null,
    start: stored?.start,
    done: stored?.done ?? empty.done,
    setStart: (start: number | undefined) => write({ ...snapshot(), start }),
    toggle: (taskId: string, value: boolean) => { const current = snapshot(); const done = { ...current.done }; if (value) done[taskId] = true; else delete done[taskId]; write({ ...current, done }); },
  };
}

/** Test hook. */
export function resetToeicPathStore() { cache.raw = null; cache.value = empty; cache.memory = null; cache.blocked = false; }
