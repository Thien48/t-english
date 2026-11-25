"use client";

import { useSyncExternalStore } from 'react';
import type { LevelId } from './data-types';
import type { PracticeMode } from './practice';

// Per-viewer convenience only (completion badges and last level). The page works when storage is blocked;
// values then last for this page view.
export type WordSetProgress = Record<string, Partial<Record<PracticeMode, boolean>>>;
/** UI-014: words the learner marked as learned, per set id. VOCAB-012 later moves this to the account. */
export type LearnedWords = Record<string, string[]>;
type Stored = { level?: LevelId; progress: WordSetProgress; learned: LearnedWords };

const storageKey = 'tenglish.wordSets';
const changeEvent = 'tenglish-word-sets-change';
const empty: Stored = { progress: {}, learned: {} };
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

// The snapshot must keep its identity while the stored text is unchanged.
function snapshot(): Stored {
  const raw = readRaw();
  if (raw === cache.raw) return cache.value;
  let value: Stored = empty;
  try {
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === 'object' && parsed.progress && typeof parsed.progress === 'object') {
      const learned: LearnedWords = {};
      if (parsed.learned && typeof parsed.learned === 'object') for (const [id, words] of Object.entries(parsed.learned)) if (Array.isArray(words)) learned[id] = words.filter((word): word is string => typeof word === 'string');
      value = { level: parsed.level, progress: parsed.progress, learned };
    }
  } catch { /* corrupt value: start fresh */ }
  cache.raw = raw; cache.value = value;
  return value;
}

function write(next: Stored) {
  const raw = JSON.stringify(next);
  cache.memory = raw;
  try { localStorage.setItem(storageKey, raw); } catch { cache.blocked = true; }
  window.dispatchEvent(new Event(changeEvent));
}

export function useWordSetStore() {
  const stored = useSyncExternalStore(subscribe, snapshot, () => empty);
  return {
    level: stored.level,
    progress: stored.progress,
    learned: stored.learned,
    toggleLearned: (setId: string, word: string) => {
      const current = snapshot(); const words = current.learned[setId] ?? [];
      const next = words.includes(word) ? words.filter(item => item !== word) : [...words, word];
      write({ ...current, learned: { ...current.learned, [setId]: next } });
    },
    setLevel: (level: LevelId) => write({ ...snapshot(), level }),
    markPassed: (setId: string, mode: PracticeMode) => { const current = snapshot(); write({ ...current, progress: { ...current.progress, [setId]: { ...current.progress[setId], [mode]: true } } }); },
  };
}

/** Test hook: forget cached and in-memory values. */
export function resetWordSetStore() { cache.raw = null; cache.value = empty; cache.memory = null; cache.blocked = false; }
