"use client";
import { useSyncExternalStore } from "react";
import type { MockFormat, Readiness } from "./test-logic";

/**
 * COURSE-003: the last full Phase 1 mock (both sections) taken in this page view, so the course's unit 28 can word its
 * track recommendation. Memory only: nothing is sent or written to the browser, and a reload forgets it.
 */
export type MockResult = { format: MockFormat; correct: number; total: number; readiness: Readiness };
let last: MockResult | null = null;
const listeners = new Set<() => void>();

export function recordMockResult(result: MockResult) { last = result; for (const listener of listeners) listener(); }
export function useLastMockResult() {
  return useSyncExternalStore(listener => { listeners.add(listener); return () => { listeners.delete(listener); }; }, () => last, () => null);
}
/** Test hook. */
export function resetMockResult() { last = null; }
