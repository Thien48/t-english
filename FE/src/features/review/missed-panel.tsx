"use client";

import { useState } from "react";
import { ArrowRight, ListChecks } from "lucide-react";
import { useGuest } from "@/features/guest/guest-context";
import { useLessonParam } from "@/components/use-lesson-param";
import { useLocale } from "@/i18n/locale-provider";
import { missedReviewCopy } from "@/i18n/missed-review";
import styles from "@/features/vocabulary/components/due-summary.module.css";
import { MissedReview } from "./missed-review";
import { useReviewOverview } from "./use-review-overview";

/** Vocabulary page panel (REVIEW-001): missed questions due today and the due-only session. `?missed=due` opens it. */
export function MissedReviewPanel() {
  const guest = useGuest();
  const { locale } = useLocale();
  const t = missedReviewCopy[locale];
  const [refresh, setRefresh] = useState(0);
  const [open, setOpen] = useState(false);
  const state = useReviewOverview(refresh, !guest);
  // Its own parameter: useLessonParam clears the one it reads, so sharing `?review=` with the saved-word panel would let one hide it from the other.
  useLessonParam(value => { if (value !== "due") return false; setOpen(true); return true; }, "missed");

  if (state.status !== "ready" || (state.overview.missed.total === 0 && !open)) return null;
  const { missed } = state.overview;
  return <section className={styles.panel} aria-labelledby="missed-review-title" lang={locale}>
    <ListChecks className={styles.icon} size={24} aria-hidden="true" />
    <div className={styles.text}>
      <h3 id="missed-review-title">{t.panelTitle}</h3>
      <p className={styles.count} data-testid="missed-count">{missed.dueToday ? t.due(missed.dueToday) : t.none}</p>
      <p className={styles.hint}>{t.total(missed.total)} · {t.privacy}</p>
    </div>
    {missed.dueToday > 0 && <button type="button" className={styles.primary} onClick={() => setOpen(true)}>{t.start}<ArrowRight size={17} aria-hidden="true" /></button>}
    {open && <MissedReview onClose={() => { setOpen(false); setRefresh(value => value + 1); }} />}
  </section>;
}
