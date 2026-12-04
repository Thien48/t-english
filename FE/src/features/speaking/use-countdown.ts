"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * A one-second countdown. `start(seconds, onDone)` begins, `cancel()` stops without calling `onDone`; unmounting cancels too,
 * so no timer outlives the screen. `remaining` is null while idle.
 */
export function useCountdown() {
  const [remaining, setRemaining] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const done = useRef<(() => void) | null>(null);
  const clear = useCallback(() => { if (timer.current) clearInterval(timer.current); timer.current = null; done.current = null; }, []);
  const cancel = useCallback(() => { clear(); setRemaining(null); }, [clear]);
  const start = useCallback((seconds: number, onDone: () => void) => {
    clear(); done.current = onDone; setRemaining(seconds);
    if (seconds <= 0) { done.current = null; setRemaining(null); onDone(); return; }
    let left = seconds;
    timer.current = setInterval(() => {
      left -= 1; setRemaining(left);
      if (left <= 0) { const finish = done.current; clear(); setRemaining(null); finish?.(); }
    }, 1000);
  }, [clear]);
  useEffect(() => clear, [clear]);
  return { remaining, running: remaining !== null, start, cancel };
}
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
