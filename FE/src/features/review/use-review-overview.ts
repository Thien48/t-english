"use client";

import { useEffect, useState } from "react";
import { getReviewOverview, isReviewOverview, type ReviewOverview } from "./missed-items-api";

export type OverviewState = { status: "loading" } | { status: "ready"; overview: ReviewOverview } | { status: "hidden" };

/**
 * One request for the due counts of saved words and missed questions. Any failure, 401/403 or unexpected payload hides
 * the widget instead of showing a wrong number: the counts are a hint and the review screens report their own errors.
 */
export function useReviewOverview(refresh = 0, enabled = true): OverviewState {
  const [state, setState] = useState<OverviewState>({ status: enabled ? "loading" : "hidden" });
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    getReviewOverview(controller.signal).then(value => setState(isReviewOverview(value) ? { status: "ready", overview: value } : { status: "hidden" }))
      .catch(() => { if (!controller.signal.aborted) setState({ status: "hidden" }); });
    return () => controller.abort();
  }, [refresh, enabled]);
  return state;
}
