"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export type PrompterStatus = "ready" | "playing" | "paused" | "ended";
export function useTeleprompter(script: string, fontSize: number, speed: number) {
  const viewport = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<PrompterStatus>("ready");
  const [progress, setProgress] = useState(0);
  const [canScroll, setCanScroll] = useState(false);
  const frame = useRef<number | undefined>(undefined);
  const running = useRef(false);
  const pixelsPerSecond = useRef(speed);
  useEffect(() => { pixelsPerSecond.current = speed; }, [speed]);

  const cancel = useCallback(() => {
    running.current = false;
    if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    frame.current = undefined;
  }, []);
  const pause = useCallback(() => {
    if (!running.current) return;
    cancel(); setStatus("paused");
  }, [cancel]);
  const sync = useCallback(() => {
    const node = viewport.current;
    if (!node) return;
    const maximum = Math.max(0, node.scrollHeight - node.clientHeight);
    setCanScroll(maximum > 1);
    const percent = maximum > 1 ? Math.min(100, Math.max(0, Math.round(node.scrollTop / maximum * 100))) : 0;
    setProgress(percent);
    if (!running.current) setStatus(maximum > 1 && node.scrollTop >= maximum - 1 ? "ended" : node.scrollTop > 0 ? "paused" : "ready");
  }, []);
  const restart = useCallback(() => {
    cancel();
    if (viewport.current) viewport.current.scrollTop = 0;
    setProgress(0); setStatus("ready");
  }, [cancel]);

  // Reset after the new text metrics are committed, before the next paint.
  // A deferred reset can race with a user starting or scrolling immediately.
  useLayoutEffect(() => { if (viewport.current) viewport.current.scrollTop = 0; }, [script, fontSize]);

  useEffect(() => {
    const initial = requestAnimationFrame(sync);
    const observer = new ResizeObserver(() => { pause(); sync(); });
    if (viewport.current) {
      observer.observe(viewport.current);
      if (viewport.current.firstElementChild) observer.observe(viewport.current.firstElementChild);
    }
    const visibility = () => { if (document.hidden) pause(); };
    document.addEventListener("visibilitychange", visibility);
    return () => { cancelAnimationFrame(initial); observer.disconnect(); document.removeEventListener("visibilitychange", visibility); cancel(); };
  }, [script, fontSize, sync, pause, cancel]);

  function play() {
    const node = viewport.current;
    if (!node || running.current || !script.trim() || node.scrollHeight - node.clientHeight <= 1) return;
    if (node.scrollTop >= node.scrollHeight - node.clientHeight - 1) node.scrollTop = 0;
    running.current = true; setStatus("playing");
    let previous: number | undefined;
    let position = node.scrollTop;
    const tick = (now: number) => {
      if (!running.current) return;
      const maximum = Math.max(0, node.scrollHeight - node.clientHeight);
      if (previous !== undefined) position += Math.min(100, Math.max(0, now - previous)) / 1000 * pixelsPerSecond.current;
      previous = now;
      node.scrollTop = Math.min(maximum, position);
      setProgress(maximum > 1 ? Math.min(100, Math.round(node.scrollTop / maximum * 100)) : 0);
      if (maximum <= 1 || position >= maximum - 1) {
        node.scrollTop = maximum; cancel(); setProgress(maximum > 1 ? 100 : 0); setStatus(maximum > 1 ? "ended" : "ready"); return;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }
  return { viewport, status, progress, canScroll, play, pause, restart, sync };
}
