"use client";

import { useEffect, useRef, useState } from 'react';
import { useGuest } from '@/features/guest/guest-context';
import { apiGet, apiWrite } from '@/lib/api-client';
import type { useWordSetStore } from './use-word-set-store';

// VOCAB-012: signed-in learners keep learned words in their account; guests keep them in this browser only
// (tenglish.wordSets), and nothing is merged on sign-in.
const PATH = '/api/v1/me/word-sets/learned';
type Store = ReturnType<typeof useWordSetStore>;
type SetWords = { setId: string; words: string[] };
type LevelCounts = { level: string; counts: Record<string, number> };
type Remote = { key: string; status: 'loading' | 'ready' | 'error'; words: Set<string>; counts: Record<string, number> };

const isSetWords = (value: unknown, setId: string): value is SetWords =>
  typeof value === 'object' && value !== null && (value as SetWords).setId === setId && Array.isArray((value as SetWords).words) && (value as SetWords).words.every(word => typeof word === 'string');
const isCounts = (value: unknown): value is LevelCounts =>
  typeof value === 'object' && value !== null && typeof (value as LevelCounts).counts === 'object' && (value as LevelCounts).counts !== null
  && Object.values((value as LevelCounts).counts).every(count => typeof count === 'number');

export type LearnedWords = {
  /** 'browser' for guests, 'account' when saved to the signed-in account. */
  storage: 'browser' | 'account';
  status: 'loading' | 'ready' | 'error';
  words: ReadonlySet<string>;
  /** Learned words per set id across the level (only sets with at least one). */
  counts: Readonly<Record<string, number>>;
  saving: string | null;
  saveError: boolean;
  toggle: (word: string) => void;
  reload: () => void;
};

export function useLearnedWords(setId: string, levelId: string, store: Store): LearnedWords {
  const guest = useGuest();
  const key = `${levelId}|${setId}`;
  const [remote, setRemote] = useState<Remote | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState<string | null>(null);
  const [saveError, setSaveError] = useState(false);
  const busy = useRef(false);

  useEffect(() => {
    if (guest) return;
    const controller = new AbortController();
    Promise.all([
      apiGet<unknown>(`${PATH}?set=${encodeURIComponent(setId)}`, controller.signal),
      apiGet<unknown>(`${PATH}?level=${encodeURIComponent(levelId)}`, controller.signal),
    ]).then(([set, level]) => {
      if (!isSetWords(set, setId) || !isCounts(level)) throw new Error('Invalid learned words');
      setRemote({ key, status: 'ready', words: new Set(set.words), counts: level.counts });
    }, () => {
      if (!controller.signal.aborted) setRemote({ key, status: 'error', words: new Set(), counts: {} });
    }).catch(() => { if (!controller.signal.aborted) setRemote({ key, status: 'error', words: new Set(), counts: {} }); });
    return () => controller.abort();
  }, [guest, setId, levelId, key, attempt]);

  if (guest) {
    const counts: Record<string, number> = {};
    for (const [id, words] of Object.entries(store.learned)) if (id.startsWith(`${levelId}-`) && words.length) counts[id] = words.length;
    return { storage: 'browser', status: 'ready', words: new Set(store.learned[setId] ?? []), counts, saving: null, saveError: false,
      toggle: word => store.toggleLearned(setId, word), reload: () => undefined };
  }

  const current = remote?.key === key ? remote : null;
  const status = current?.status ?? 'loading';

  async function toggle(word: string) {
    if (!current || current.status !== 'ready' || busy.current) return;
    busy.current = true; setSaving(word); setSaveError(false);
    try {
      const value = await apiWrite<unknown>('PUT', PATH, { setId, word, learned: !current.words.has(word) });
      if (!isSetWords(value, setId)) throw new Error('Invalid learned words');
      setRemote(previous => previous && previous.key === key ? { ...previous, words: new Set(value.words), counts: { ...previous.counts, [setId]: value.words.length } } : previous);
    } catch { setSaveError(true); } finally { busy.current = false; setSaving(null); }
  }

  return { storage: 'account', status, words: current?.words ?? new Set(), counts: current?.counts ?? {}, saving, saveError,
    toggle: word => { void toggle(word); }, reload: () => { setRemote(null); setSaveError(false); setAttempt(value => value + 1); } };
}
