"use client";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
export const SPEAKING_DURATION_MS = 60_000;
export const SPEAKING_MAX_BYTES = 8 * 1024 * 1024;
type State = "idle" | "requesting" | "recording" | "ready";
type Failure = "unsupported" | "denied" | "interrupted" | "tooLarge" | "playback";
/** `maxSeconds` bounds one take (default 60 s); SPEAKING-003 passes each task's response time or the practice cap. */
export function useSpeakingRecorder(audioRef: RefObject<HTMLAudioElement | null>, maxSeconds = SPEAKING_DURATION_MS / 1000) {
  const [state, setState] = useState<State>("idle"), [error, setError] = useState<Failure>(), [url, setUrl] = useState<string>(), [playing, setPlaying] = useState(false), [seconds, setSeconds] = useState(0);
  const mounted = useRef(false), pending = useRef(false), version = useRef(0), playVersion = useRef(0), playingRef = useRef(false);
  const recorder = useRef<MediaRecorder | null>(null), stream = useRef<MediaStream | null>(null), objectUrl = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null), ticker = useRef<ReturnType<typeof setInterval> | null>(null);
  const release = useCallback(() => { stream.current?.getTracks().forEach(track => track.stop()); stream.current = null; if (timer.current) clearTimeout(timer.current); if (ticker.current) clearInterval(ticker.current); timer.current = null; ticker.current = null; }, []);
  const finishPlayback = useCallback(() => { playVersion.current++; playingRef.current = false; if (mounted.current) setPlaying(false); }, []);
  const pause = useCallback(() => { audioRef.current?.pause(); finishPlayback(); }, [finishPlayback, audioRef]);
  const invalidatePending = useCallback(() => { version.current++; playVersion.current++; }, []);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false; invalidatePending();
      const current = recorder.current; if (current) { current.ondataavailable = null; current.onstop = null; current.onerror = null; if (current.state === "recording") current.stop(); }
      release(); if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    };
  }, [release, invalidatePending]);
  useEffect(() => { const node = audioRef.current; return () => node?.pause(); }, [url, audioRef]);
  async function start() {
    if (pending.current || recorder.current?.state === "recording") return;
    pause(); setError(undefined);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") { setError("unsupported"); return; }
    pending.current = true; const attempt = ++version.current; setState("requesting");
    try {
      const capture = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current || attempt !== version.current) { capture.getTracks().forEach(track => track.stop()); return; }
      stream.current = capture; const current = new MediaRecorder(capture); recorder.current = current;
      let chunks: Blob[] = [], bytes = 0, invalid = false;
      current.ondataavailable = event => {
        if (!mounted.current || recorder.current !== current || invalid || !event.data.size) return;
        bytes += event.data.size;
        if (bytes > SPEAKING_MAX_BYTES) { invalid = true; chunks = []; setError("tooLarge"); setState(objectUrl.current ? "ready" : "idle"); if (current.state === "recording") current.stop(); release(); return; }
        chunks.push(event.data);
      };
      current.onerror = () => { if (!mounted.current || recorder.current !== current) return; invalid = true; chunks = []; setError("interrupted"); setState(objectUrl.current ? "ready" : "idle"); if (current.state === "recording") current.stop(); release(); };
      current.onstop = () => {
        if (!mounted.current || recorder.current !== current || attempt !== version.current) return;
        release(); if (invalid) return;
        if (!bytes || !chunks.length) { setError("interrupted"); setState(objectUrl.current ? "ready" : "idle"); return; }
        try {
          const blob = new Blob(chunks, { type: current.mimeType || "audio/webm" }); chunks = [];
          const next = URL.createObjectURL(blob); if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
          objectUrl.current = next; setUrl(next); setState("ready");
        } catch { setError("interrupted"); setState(objectUrl.current ? "ready" : "idle"); }
      };
      current.start(250); setSeconds(0); setState("recording");
      ticker.current = setInterval(() => setSeconds(value => Math.min(maxSeconds, value + 1)), 1000);
      timer.current = setTimeout(() => { if (current.state === "recording") { setSeconds(maxSeconds); current.stop(); } }, maxSeconds * 1000);
    } catch { release(); if (mounted.current && attempt === version.current) { setError("denied"); setState(objectUrl.current ? "ready" : "idle"); } }
    finally { if (attempt === version.current) pending.current = false; }
  }
  function stop() { if (recorder.current?.state === "recording") recorder.current.stop(); }
  async function play() {
    if (!audioRef.current || playingRef.current || state === "recording" || pending.current) return;
    const attempt = ++playVersion.current; playingRef.current = true; setPlaying(true); setError(undefined);
    try { audioRef.current.currentTime = 0; await audioRef.current.play(); }
    catch { if (mounted.current && attempt === playVersion.current) { finishPlayback(); setError("playback"); } }
  }
  function failPlayback() { pause(); if (mounted.current) setError("playback"); }
  function remove() { if (pending.current || recorder.current?.state === "recording") return; pause(); if (objectUrl.current) URL.revokeObjectURL(objectUrl.current); objectUrl.current = null; setUrl(undefined); setError(undefined); setSeconds(0); setState("idle"); }
  return { state, error, url, playing, seconds, start, stop, play, pause, remove, finishPlayback, failPlayback };
}
