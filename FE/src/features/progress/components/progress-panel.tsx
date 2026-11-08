"use client";

import { AppCard } from "@/components/app-card";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "@/i18n/locale-provider";
import styles from "./progress-panel.module.css";
import type { CsrfResponse, ProgressItem, ProgressPage, StreakSummary } from "../types";
import { ExerciseHistory } from "./exercise-history";

type LoadResult = {
  locale: string;
  status: "ready" | "error" | "unauthenticated";
  items: ProgressItem[];
};

type StreakLoadResult = {
  locale: string;
  status: "loading" | "ready" | "error" | "unauthenticated";
  summary?: StreakSummary;
};

export function ProgressPanel() {
  const { locale, t } = useLocale();
  const [attempt, setAttempt] = useState(0);
  const [streakAttempt, setStreakAttempt] = useState(0);
  const [loaded, setLoaded] = useState<LoadResult | null>(null);
  const [streakLoaded, setStreakLoaded] = useState<StreakLoadResult | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: "saved" | "conflict" | "error"; lessonId: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      try {
        const response = await fetch(`/api/v1/me/progress?page=0&size=50&locale=${locale}`, {
          credentials: "same-origin",
          cache: "no-store",
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
        if (!active) return;
        if (response.status === 401) {
          setLoaded({ locale, status: "unauthenticated", items: [] });
          return;
        }
        if (!response.ok) {
          setLoaded({ locale, status: "error", items: [] });
          return;
        }
        const page = await response.json() as ProgressPage;
        if (active) setLoaded({ locale, status: "ready", items: page.items });
      } catch {
        if (active && !controller.signal.aborted) setLoaded({ locale, status: "error", items: [] });
      }
    }

    void load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [locale, attempt]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadStreak() {
      try {
        const response = await fetch("/api/v1/me/streak", {
          credentials: "same-origin",
          cache: "no-store",
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
        if (!active) return;
        if (response.status === 401) {
          setStreakLoaded({ locale, status: "unauthenticated" });
          return;
        }
        if (!response.ok) {
          setStreakLoaded({ locale, status: "error" });
          return;
        }
        const summary = await response.json() as StreakSummary;
        if (active) setStreakLoaded({ locale, status: "ready", summary });
      } catch {
        if (active && !controller.signal.aborted) setStreakLoaded({ locale, status: "error" });
      }
    }

    void loadStreak();
    return () => {
      active = false;
      controller.abort();
    };
  }, [locale, streakAttempt]);

  const result = loaded?.locale === locale ? loaded : null;
  const streakResult = streakLoaded?.locale === locale ? streakLoaded : null;

  async function markComplete(item: ProgressItem) {
    setSavingId(item.id);
    setFeedback(null);
    try {
      const csrfResponse = await fetch("/api/v1/auth/csrf", {
        credentials: "same-origin",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (csrfResponse.status === 401) {
        setLoaded({ locale, status: "unauthenticated", items: [] });
        return;
      }
      if (!csrfResponse.ok) throw new Error("csrf");
      const csrf = await csrfResponse.json() as CsrfResponse;
      const response = await fetch(`/api/v1/me/progress/${encodeURIComponent(item.lessonId)}`, {
        method: "PUT",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          [csrf.headerName]: csrf.token,
        },
        body: JSON.stringify({ expectedVersion: item.version, percentage: 100, resumePosition: null }),
      });
      if (response.status === 401) {
        setLoaded({ locale, status: "unauthenticated", items: [] });
        return;
      }
      if (response.status === 409) {
        setFeedback({ kind: "conflict", lessonId: item.id });
        setAttempt(value => value + 1);
        return;
      }
      if (!response.ok) throw new Error("progress");
      const updated = await response.json() as ProgressItem;
      setLoaded(current => current?.locale !== locale ? current : {
        locale,
        status: "ready",
        items: current.items.map(saved => saved.id === item.id ? { ...updated, title: saved.title } : saved),
      });
      setExpandedId(null);
      setFeedback({ kind: "saved", lessonId: item.id });
    } catch {
      setFeedback({ kind: "error", lessonId: item.id });
    } finally {
      setSavingId(null);
    }
  }

  function feedbackText(itemId: string) {
    if (feedback?.lessonId !== itemId) return null;
    if (feedback.kind === "saved") return <p className="progress-feedback" role="status">{t.progressSaved}</p>;
    if (feedback.kind === "conflict") return <p className="progress-feedback" role="status">{t.progressConflict}</p>;
    return <p className="progress-feedback error" role="alert">{t.progressSaveFailed}</p>;
  }

  return <section className={styles.panel} aria-labelledby="progress-title" aria-busy={!result}>
    <header className={styles.heading}>
      <p className="eyebrow">{t.progressEyebrow}</p>
      <h1 id="progress-title">{t.progressTitle}</h1>
      <p>{t.progressDescription}</p>
    </header>

    {result?.status !== "unauthenticated" && <section className={styles.streakCard}
      aria-labelledby="streak-title" aria-busy={!streakResult || streakResult.status === "loading"}>
      <div>
        <p className="eyebrow">{t.streakEyebrow}</p>
        <h2 id="streak-title">{t.streakTitle}</h2>
        {!streakResult || streakResult.status === "loading"
          ? <p className={styles.streakMessage} role="status">{t.streakLoading}</p>
          : streakResult.status === "error"
            ? <div className={styles.streakMessage} role="alert">
              <p>{t.streakLoadFailed}</p>
              <button className={styles.secondaryButton} type="button"
                onClick={() => setStreakAttempt(value => value + 1)}>{t.progressRetry}</button>
            </div>
            : streakResult.status === "unauthenticated"
              ? <p className={styles.streakMessage} role="alert">{t.progressUnauthenticated} <Link href="/login">{t.login}</Link></p>
              : <>
                <dl className={styles.streakStats}>
                  <div><dt>{t.streakCurrent}</dt><dd><strong>{streakResult.summary?.currentStreak ?? 0}</strong><span>{t.streakDays}</span></dd></div>
                  <div><dt>{t.streakLongest}</dt><dd><strong>{streakResult.summary?.longestStreak ?? 0}</strong><span>{t.streakDays}</span></dd></div>
                </dl>
                {streakResult.summary?.timezoneSelected && streakResult.summary.timezone
                  ? <><p className={styles.streakTimezone}>{t.streakTimezone}: <code>{streakResult.summary.timezone}</code></p>
                    <p className={styles.streakMessage}>{t.streakTimezonePolicy}</p></>
                  : <p className={styles.streakMessage}>{t.streakTimezoneMissing} <Link href="/home/profile">{t.streakSetTimezone}</Link></p>}
              </>}
      </div>
    </section>}

    {!result && <p className={styles.message} role="status">{t.progressLoading}</p>}
    {result?.status === "error" && <div className={styles.message} role="alert">
      <p>{t.progressLoadFailed}</p>
      <button className={styles.secondaryButton} type="button" onClick={() => setAttempt(value => value + 1)}>{t.progressRetry}</button>
    </div>}
    {result?.status === "unauthenticated" && <div className={styles.message} role="alert">
      <p>{t.progressUnauthenticated}</p>
      <Link className={styles.secondaryButton} href="/login">{t.login}</Link>
    </div>}
    {result?.status === "ready" && result.items.length === 0 && <p className={styles.message}>{t.progressEmpty}</p>}
    {result?.status === "ready" && result.items.length > 0 && <div className={styles.list}>
      {result.items.map(item => {
        const expanded = expandedId === item.id;
        const busy = savingId === item.id;
        const statusLabel = item.status === "completed" ? t.progressCompleted : t.progressInProgress;
        const checkpointId = `resume-position-${item.id}`;
        return <AppCard className={styles.card} key={item.id}>
          <div className={styles.cardHeader}>
            <div><p className="eyebrow">{item.contentKey}</p><h2>{item.title}</h2></div>
            <span className={`${styles.status} ${styles[item.status]}`}>{statusLabel}</span>
          </div>
          <div className={styles.meter}>
            <div className={styles.meterLabel}><span>{t.progressPercent}</span><strong>{item.percentage}%</strong></div>
            <progress value={item.percentage} max={100} aria-label={`${item.title}: ${t.progressPercent}`} />
          </div>
          <div className={styles.actions}>
            {item.status !== "completed" && <button className={styles.primaryButton} type="button"
              aria-expanded={expanded} aria-controls={checkpointId}
              onClick={() => setExpandedId(expanded ? null : item.id)}>
              {t.progressResume}
            </button>}
            {item.status !== "completed" && <button className={styles.secondaryButton} type="button" disabled={busy}
              onClick={() => void markComplete(item)}>
              {busy ? t.progressSaving : t.progressComplete}
            </button>}
          </div>
          {item.status !== "completed" && expanded && <p className={styles.checkpoint} id={checkpointId} role="status">
            {item.resumePosition
              ? <>{t.progressResumeReady} <strong>{item.resumePosition.stepKey}</strong>
                {item.resumePosition.itemIndex !== null ? ` · ${item.resumePosition.itemIndex + 1}` : ""}</>
              : t.progressNoCheckpoint}
          </p>}
          {feedbackText(item.id)}
        </AppCard>;
      })}
    </div>}
    {result?.status === "ready" && <ExerciseHistory />}
  </section>;
}
