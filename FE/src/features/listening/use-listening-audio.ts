"use client";
import { useEffect, useRef, useState, type RefObject } from "react";

// One media element per mounted exercise. No speech fallback or remote provider.
export function useListeningAudio(ref: RefObject<HTMLAudioElement | null>) {
  const [state, setState] = useState<"idle" | "starting" | "playing" | "ended">("idle");
  const [error, setError] = useState<"failed" | null>(null);
  const [position, setPosition] = useState<{ start: number; end: number } | null>(null);
  const [currentTime, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const operation = useRef(0), active = useRef<{ start: number; end: number } | null>(null);
  const pendingSeek = useRef<number | null>(null);
  const waiting = useRef<ReturnType<typeof setTimeout> | null>(null);
  function clearWait() { if (waiting.current) clearTimeout(waiting.current); waiting.current = null; }
  function stop() {
    operation.current++; clearWait(); active.current = null; pendingSeek.current = null;
    ref.current?.pause(); setState("idle");
  }
  function fail() { stop(); setError("failed"); }
  useEffect(() => {
    const audio = ref.current;
    const counter = operation;
    if (!audio) return;
    function metadata() {
      if (audio && Number.isFinite(audio.duration)) {
        setDuration(audio.duration);
        if (pendingSeek.current !== null && active.current) { audio.currentTime = pendingSeek.current; pendingSeek.current = null; }
      }
    }
    function tick() {
      if (!audio) return;
      const range = active.current;
      if (range && audio.currentTime >= range.end) {
        audio.pause(); audio.currentTime = range.end; active.current = null; clearWait(); setState("ended");
      }
      setTime(audio.currentTime);
    }
    function playing() { if (active.current) { clearWait(); setState("playing"); } }
    function ended() { clearWait(); active.current = null; setState("ended"); }
    function failed() { operation.current++; clearWait(); active.current = null; pendingSeek.current = null; audio?.pause(); setError("failed"); setState("idle"); }
    audio.addEventListener("loadedmetadata", metadata); audio.addEventListener("durationchange", metadata);
    audio.addEventListener("timeupdate", tick); audio.addEventListener("playing", playing);
    audio.addEventListener("ended", ended); audio.addEventListener("error", failed);
    metadata(); const timer = setInterval(tick, 40);
    return () => {
      counter.current++; clearWait(); clearInterval(timer); active.current = null; audio.pause();
      audio.removeEventListener("loadedmetadata", metadata); audio.removeEventListener("durationchange", metadata);
      audio.removeEventListener("timeupdate", tick); audio.removeEventListener("playing", playing);
      audio.removeEventListener("ended", ended); audio.removeEventListener("error", failed);
    };
  }, [ref]);
  function play(start: number, end: number, speed: number) {
    const audio = ref.current;
    if (!audio || !Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start || ![0.75, 1].includes(speed)) return;
    if (active.current?.start === start && active.current.end === end) return;
    stop(); const token = operation.current; const range = { start, end };
    active.current = range; setPosition(range); setError(null); setState("starting");
    try {
      if (audio.error) audio.load();
      pendingSeek.current = audio.readyState === 0 ? start : null;
      audio.playbackRate = speed; audio.currentTime = start; setTime(start);
      waiting.current = setTimeout(() => { if (operation.current === token) fail(); }, 12_000);
      // Keep play() in the initiating click stack for mobile user activation.
      void audio.play().catch(() => { if (operation.current === token) fail(); });
    } catch { if (operation.current === token) fail(); }
  }
  function scrub(time: number) {
    if (!Number.isFinite(time) || time < 0 || time > duration) return;
    stop(); setPosition(null); setError(null);
    if (ref.current) ref.current.currentTime = time;
    setTime(time);
  }
  return { state, error, position, currentTime, duration, play, seek: play, stop, scrub };
}
export type ListeningAudio = ReturnType<typeof useListeningAudio>;
export function audioTime(value: number) { const seconds = Math.floor(value); return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`; }
