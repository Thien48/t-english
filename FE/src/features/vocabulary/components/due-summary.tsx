"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck, ListChecks } from "lucide-react";
import { useGuest } from "@/features/guest/guest-context";
import { useLessonParam } from "@/components/use-lesson-param";
import { useLocale } from "@/i18n/locale-provider";
import { missedReviewCopy } from "@/i18n/missed-review";
import { wordDueReviewCopy } from "@/i18n/word-due-review";
import { useReviewOverview } from "@/features/review/use-review-overview";
import { getReviewSummary, isReviewSummary, type ReviewSummary } from "../word-notes-api";
import { DueReview } from "./due-review";
import styles from "./due-summary.module.css";

type State = { status: "loading" } | { status: "ready"; summary: ReviewSummary } | { status: "error" } | { status: "hidden" };

/** Loads today's due count. 401/403 or an unexpected payload hides the widget instead of showing a wrong number. */
function useReviewSummary(refresh: number, enabled = true) {
  const [state, setState] = useState<State>({ status: enabled ? "loading" : "hidden" });
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    getReviewSummary(controller.signal).then(value => setState(isReviewSummary(value) ? { status: "ready", summary: value } : { status: "hidden" }))
      .catch(error => { if (!controller.signal.aborted) setState(error?.status === 401 || error?.status === 403 ? { status: "hidden" } : { status: "error" }); });
    return () => controller.abort();
  }, [refresh, enabled]);
  return state;
}

/** Vocabulary page panel (VOCAB-008 AC2): words due today and the due-only review session. `?review=due` opens it. */
export function DueReviewPanel({ onReviewed }: { onReviewed?: () => void }) {
  const { locale } = useLocale();
  const t = wordDueReviewCopy[locale];
  const [refresh, setRefresh] = useState(0);
  const [open, setOpen] = useState(false);
  const state = useReviewSummary(refresh);
  useLessonParam(value => { if (value !== "due") return false; setOpen(true); return true; }, "review");

  if (state.status === "hidden") return null;
  return <section className={styles.panel} aria-labelledby="due-review-title" lang={locale}>
    <CalendarCheck className={styles.icon} size={24} aria-hidden="true" />
    <div className={styles.text}>
      <h3 id="due-review-title">{t.panelTitle}</h3>
      {state.status === "loading" && <p role="status">…</p>}
      {state.status === "error" && <p role="alert">{t.loadError} <button type="button" className={styles.link} onClick={() => setRefresh(value => value + 1)}>{t.retry}</button></p>}
      {state.status === "ready" && <>
        <p className={styles.count} data-testid="due-count">{state.summary.dueToday ? t.due(state.summary.dueToday) : t.none}</p>
        <p className={styles.hint}>{t.saved(state.summary.total)} · {t.privacy}</p>
      </>}
    </div>
    {state.status === "ready" && state.summary.dueToday > 0 && <button type="button" className={styles.primary} onClick={() => setOpen(true)}>{t.start}<ArrowRight size={17} aria-hidden="true" /></button>}
    {open && <DueReview onClose={reviewed => { setOpen(false); setRefresh(value => value + 1); if (reviewed) onReviewed?.(); }} />}
  </section>;
}

/**
 * English home links for signed-in learners: saved words due today (VOCAB-008) and missed questions due today (REVIEW-001),
 * from one combined request. Guests, empty notebooks and nothing-due states show nothing extra.
 */
export function DueWordsLink() {
  const guest = useGuest();
  const { locale } = useLocale();
  const t = wordDueReviewCopy[locale], m = missedReviewCopy[locale];
  const state = useReviewOverview(0, !guest);
  if (state.status !== "ready") return null;
  const { words, missed } = state.overview;
  return <>
    {words.total > 0 && <p className={styles.home} lang={locale}>
      <CalendarCheck size={18} aria-hidden="true" />
      {words.dueToday > 0
        ? <Link href="/home/vocabulary?review=due">{t.home(words.dueToday)}<ArrowRight size={16} aria-hidden="true" /></Link>
        : <span>{t.homeNone}</span>}
    </p>}
    {missed.dueToday > 0 && <p className={styles.home} lang={locale}>
      <ListChecks size={18} aria-hidden="true" />
      <Link href="/home/vocabulary?missed=due">{m.home(missed.dueToday)}<ArrowRight size={16} aria-hidden="true" /></Link>
    </p>}
  </>;
}
