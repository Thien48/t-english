"use client";

import { useCallback, useEffect, useRef, useState } from "react";
export type PlaybackState = "idle" | "starting" | "playing" | "ended";
export function useListeningSpeech() {
  const [state, setState] = useState<PlaybackState>("idle");
  const [position, setPosition] = useState<{ start: number; end: number }>();
  const selectedRange = useRef<{ script: string; start: number; end: number } | null>(null);
  const [error, setError] = useState<"unsupported" | "failed" | null>(null);
  const active = useRef<SpeechSynthesisUtterance | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const clear = useCallback(() => {
    const previous = active.current;
    active.current = null;
    window.clearTimeout(timer.current); timer.current = undefined;
    if (previous) {
      previous.onstart = null; previous.onend = null; previous.onerror = null;
      window.speechSynthesis?.cancel();
    }
  }, []);
  useEffect(() => clear, [clear]);
  const stop = useCallback(() => { clear(); selectedRange.current = null; setPosition(undefined); setState("idle"); }, [clear]);

  function begin(script: string, speed: number) {
    setError(null);
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) { setError("unsupported"); return; }
    try {
      const utterance = new SpeechSynthesisUtterance(script);
      utterance.lang = "en-GB"; utterance.rate = speed;
      // Prefer an available British English voice, otherwise let the browser
      // resolve en-GB. Do not pin a provider or claim a human reference accent.
      utterance.voice = window.speechSynthesis.getVoices().find(voice => voice.lang.toLowerCase() === "en-gb") ?? null;
      active.current = utterance;
      const finish = (failed: boolean) => {
        if (active.current !== utterance) return;
        clear(); setState(failed ? "idle" : "ended");
        if (failed) setError("failed");
      };
      utterance.onstart = () => {
        if (active.current !== utterance) return;
        window.clearTimeout(timer.current);
        setState("playing");
        timer.current = window.setTimeout(() => finish(true), 120_000);
      };
      utterance.onend = () => finish(false);
      utterance.onerror = () => finish(true);
      setState("starting");
      timer.current = window.setTimeout(() => finish(true), 12_000);
      window.speechSynthesis.speak(utterance);
    } catch { clear(); setState("idle"); setError("failed"); }
  }
  function play(script: string, speed: number) {
    if (active.current) return;
    selectedRange.current = null; setPosition(undefined); begin(script, speed);
  }
  function seek(script: string, start: number, end: number, speed: number) {
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end <= start || end > script.length || !script.slice(start, end).trim()) return;
    const previous = selectedRange.current;
    if (active.current && previous?.script === script && previous.start === start && previous.end === end) return;
    clear(); // Replace the same lesson player; never queue a second voice over it.
    selectedRange.current = { script, start, end }; setPosition({ start, end });
    begin(script.slice(start, end), speed);
  }
  return { state, error, play, seek, position, stop };
}
