"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export type Segment = { text: string; speaker?: "man" | "woman" | "narrator" };
type State = "idle" | "starting" | "playing" | "ended";

/**
 * Speaks a short script segment by segment with the browser's speech synthesis. Two speakers get different
 * English voices when the device offers them, otherwise the same voice at a different pitch. Nothing is
 * recorded or sent anywhere; one script plays at a time and unmounting cancels it.
 */
export function useScriptSpeech() {
  const [state, setState] = useState<State>("idle");
  const [playing, setPlaying] = useState<string | null>(null);
  const [error, setError] = useState<"unsupported" | "failed" | null>(null);
  const run = useRef(0); const timer = useRef<number | undefined>(undefined);
  const cancel = useCallback(() => {
    run.current++; window.clearTimeout(timer.current);
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);
  useEffect(() => cancel, [cancel]);
  const stop = useCallback(() => { cancel(); setPlaying(null); setState("idle"); }, [cancel]);
  function speak(id: string, segments: readonly Segment[], rate: number) {
    setError(null);
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) { setError("unsupported"); return; }
    cancel(); const token = run.current;
    const english = window.speechSynthesis.getVoices().filter(voice => voice.lang.toLowerCase().startsWith("en"));
    const first = english.find(voice => voice.lang.toLowerCase() === "en-gb") ?? english[0] ?? null;
    const second = english.find(voice => voice !== first) ?? null;
    const fail = () => { if (run.current !== token) return; cancel(); setPlaying(null); setState("idle"); setError("failed"); };
    const next = (index: number) => {
      if (run.current !== token) return;
      window.clearTimeout(timer.current);
      if (index >= segments.length) { setPlaying(null); setState("ended"); return; }
      const segment = segments[index];
      try {
        const utterance = new SpeechSynthesisUtterance(segment.text);
        utterance.lang = "en-GB"; utterance.rate = rate;
        utterance.voice = segment.speaker === "woman" && second ? second : first;
        utterance.pitch = segment.speaker === "woman" && !second ? 1.25 : segment.speaker === "man" && !second ? 0.85 : 1;
        utterance.onstart = () => { if (run.current === token) { window.clearTimeout(timer.current); setState("playing"); timer.current = window.setTimeout(fail, 60_000); } };
        utterance.onend = () => next(index + 1);
        utterance.onerror = fail;
        timer.current = window.setTimeout(fail, 12_000);
        window.speechSynthesis.speak(utterance);
      } catch { fail(); }
    };
    setPlaying(id); setState("starting"); next(0);
  }
  return { state, playing, error, speak, stop };
}
