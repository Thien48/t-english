"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { levelCheckStorageKey, parseLevelCheckRecord, type LevelCheckRecord } from "./level-check";

const changeEvent = "tenglish-level-check-change";

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => { if (event.key === null || event.key === levelCheckStorageKey) onChange(); };
  window.addEventListener("storage", onStorage);
  window.addEventListener(changeEvent, onChange);
  return () => { window.removeEventListener("storage", onStorage); window.removeEventListener(changeEvent, onChange); };
}

const memory: { raw: string | null; blocked: boolean } = { raw: null, blocked: false };

function readRaw() {
  if (memory.blocked) return memory.raw;
  try { return localStorage.getItem(levelCheckStorageKey); } catch { memory.blocked = true; return memory.raw; }
}

/**
 * Local-only level check result. `ready` is false during server rendering and hydration, so callers can reserve
 * space instead of flashing the first-visit offer to someone who already answered it.
 * If storage is blocked, the result lives for this page view only.
 */
export function useLevelCheckRecord() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => undefined);
  const record = useMemo(() => raw === undefined ? null : parseLevelCheckRecord(raw), [raw]);
  const save = useCallback((next: LevelCheckRecord | null) => {
    memory.raw = next ? JSON.stringify(next) : null;
    try {
      if (next) localStorage.setItem(levelCheckStorageKey, memory.raw!);
      else localStorage.removeItem(levelCheckStorageKey);
    } catch { memory.blocked = true; /* Storage is optional; the in-memory copy keeps this visit working. */ }
    window.dispatchEvent(new Event(changeEvent));
  }, []);
  return { ready: raw !== undefined, record, save };
}

/** Test hook: forget the in-memory fallback. */
export function resetLevelCheckMemory() { memory.raw = null; memory.blocked = false; }
