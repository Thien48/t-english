"use client";
import { useEffect, useRef, useState } from "react";
import { useGuest } from "@/features/guest/guest-context";
import { getIpaCompletions, IpaCompletionError, setIpaCompletion } from "./completion-api";

type Status = "loading" | "ready" | "error" | "unauthenticated" | "forbidden";
function failure(error: unknown): Status {
  return error instanceof IpaCompletionError && error.status === 401 ? "unauthenticated"
    : error instanceof IpaCompletionError && error.status === 403 ? "forbidden" : "error";
}
export function useIpaCompletions() {
  const guest = useGuest();
  const [completed, setCompleted] = useState<Set<string> | null>(() => guest ? new Set() : null);
  const [status, setStatus] = useState<Status>(guest ? "ready" : "loading");
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [saveError, setSaveError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const mounted = useRef(false);
  const busy = useRef(false);
  const revision = useRef(0);
  const saveController = useRef<AbortController | null>(null);

  useEffect(() => {
    if (guest) return;
    mounted.current = true;
    let active = true;
    let request: AbortController | undefined;
    async function load() {
      if (busy.current) return;
      request?.abort();
      const generation = revision.current;
      const current = new AbortController();
      request = current;
      try {
        const found = await getIpaCompletions(AbortSignal.any([current.signal, AbortSignal.timeout(10_000)]));
        if (active && !current.signal.aborted && generation === revision.current) { setCompleted(found); setStatus("ready"); }
      } catch (error) {
        if (active && !current.signal.aborted && generation === revision.current) {
          const state = failure(error);
          if (state === "unauthenticated" || state === "forbidden") setCompleted(null);
          setStatus(state);
        }
      }
    }
    void load();
    const refresh = () => { if (!busy.current) { setCompleted(null); setStatus("loading"); void load(); } };
    window.addEventListener("focus", refresh);
    return () => {
      active = false; mounted.current = false; request?.abort(); saveController.current?.abort();
      window.removeEventListener("focus", refresh);
    };
  }, [attempt, guest]);

  async function toggle(key: string) {
    if (guest || status !== "ready" || !completed || busy.current) return;
    busy.current = true;
    revision.current++;
    setSavingKey(key); setSaveError(false);
    const desired = !completed.has(key);
    const controller = new AbortController();
    saveController.current = controller;
    try {
      await setIpaCompletion(key, desired, AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]));
      if (mounted.current && !controller.signal.aborted) setCompleted(current => {
        const next = new Set(current ?? []);
        if (desired) next.add(key); else next.delete(key);
        return next;
      });
    } catch (error) {
      if (mounted.current && !controller.signal.aborted) {
        const state = failure(error);
        if (state === "unauthenticated") { setCompleted(null); setStatus(state); }
        else setSaveError(true);
      }
    } finally {
      busy.current = false;
      if (mounted.current) setSavingKey(null);
    }
  }
  function reload() { if (!guest && !busy.current) { setStatus("loading"); setSaveError(false); setAttempt(value => value + 1); } }
  return { completed, status, savingKey, saveError, toggle, reload };
}
