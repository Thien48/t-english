"use client";

import { useEffect, useRef } from "react";
import { useGuest } from "@/features/guest/guest-context";
import { missedItemKey, type MissedItemKind } from "@/lib/review-item-key";
import { resolveMissedItem } from "./item-catalog";
import { reportMissedItem } from "./missed-items-api";

/**
 * REVIEW-001: when a graded multiple-choice lesson is submitted, tell the server which questions the learner missed so
 * they come back in spaced review. This is the single attach point for every renderer (`$horizontal-rollout`): a
 * renderer passes its lesson, its questions and the chosen indexes, nothing else. Guests have no account and report
 * nothing, and a lesson whose key the catalogs do not know (exam sets that share a renderer) is skipped before any request.
 * Reports go one after another, run once per submit, and a failure stays silent (the lesson result still shows).
 */
export function useReportMisses(kind: MissedItemKind, lessonId: string, questions: readonly { id: string; correctIndex: number }[], answers: Readonly<Record<string, number>>, submitted: boolean) {
  const guest = useGuest();
  const reported = useRef(false);
  useEffect(() => {
    if (!submitted) { reported.current = false; return; }
    if (reported.current || guest) return;
    reported.current = true;
    const missed = questions.filter(question => answers[question.id] !== undefined && answers[question.id] !== question.correctIndex);
    const send = async (key: string) => { if (await resolveMissedItem(key)) await reportMissedItem(key); };
    void missed.reduce((chain, question) => chain.then(() => send(missedItemKey(kind, lessonId, question.id))).then(() => undefined, () => undefined), Promise.resolve());
  }, [submitted, guest, kind, lessonId, questions, answers]);
}
