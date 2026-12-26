"use client";
import { useEffect, useRef, useState } from "react";
import { ApiError, apiWrite } from "@/lib/api-client";
import { feedbackPath, type FeedbackRequest, type FeedbackResponse } from "./feedback-contract";

/** A little longer than the 120 s the orchestrator allows itself, so its own answer arrives first. */
const timeoutMs = 130_000;

export type FeedbackState =
  | { kind: "idle" | "loading" | "cancelled" }
  | { kind: "result"; value: FeedbackResponse; submittedText: string }
  | { kind: "error"; status: number };

export function useWritingFeedback() {
  const [state, setState] = useState<FeedbackState>({ kind: "idle" });
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);

  function cancel() {
    controller.current?.abort();
    controller.current = null;
    setState({ kind: "cancelled" });
  }

  async function submit(request: FeedbackRequest) {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setState({ kind: "loading" });
    try {
      const value = await apiWrite<FeedbackResponse>("POST", feedbackPath, request, { signal: current.signal, timeoutMs });
      if (controller.current === current) { setState({ kind: "result", value, submittedText: request.text }); return value; }
    } catch (error) {
      if (controller.current !== current || current.signal.aborted) return;
      setState({ kind: "error", status: error instanceof ApiError ? error.status : 0 });
    } finally {
      if (controller.current === current) controller.current = null;
    }
  }
  return { state, submit, cancel };
}
