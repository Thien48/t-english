"use client";

import { AppCard } from "@/components/app-card";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "@/i18n/locale-provider";
import type { ExerciseAttemptPage } from "../types";
import styles from "./progress-panel.module.css";

type Load = { locale: string; page: number; status: "ready" | "error" | "unauthenticated"; data?: ExerciseAttemptPage };

export function ExerciseHistory() {
  const { locale, t } = useLocale();
  const [page, setPage] = useState(0);
  const [retry, setRetry] = useState(0);
  const [loaded, setLoaded] = useState<Load | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetch(`/api/v1/me/exercise-attempts?page=${page}&size=10&locale=${locale}`, {
      credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" }, signal: controller.signal,
    }).then(async response => {
      if (response.status === 401) return setLoaded({ locale, page, status: "unauthenticated" });
      if (!response.ok) return setLoaded({ locale, page, status: "error" });
      const data = await response.json() as ExerciseAttemptPage;
      data.items = Array.isArray(data.items)
        ? data.items.filter(item => typeof item.id === "string" && typeof item.submittedAt === "string"
          && typeof item.score === "number" && typeof item.prompt === "string")
        : [];
      setLoaded({ locale, page, status: "ready", data });
    }).catch(() => { if (!controller.signal.aborted) setLoaded({ locale, page, status: "error" }); });
    return () => controller.abort();
  }, [locale, page, retry]);

  const result = loaded?.locale === locale && loaded.page === page ? loaded : null;
  return <section className={styles.history} aria-labelledby="exercise-history-title" aria-busy={!result}>
    <h2 id="exercise-history-title">{t.historyTitle}</h2>
    {!result && <p className={styles.message} role="status">{t.historyLoading}</p>}
    {result?.status === "error" && <div className={styles.message} role="alert"><p>{t.historyLoadFailed}</p>
      <button className={styles.secondaryButton} type="button" onClick={() => setRetry(value => value + 1)}>{t.progressRetry}</button></div>}
    {result?.status === "unauthenticated" && <div className={styles.message} role="alert"><p>{t.progressUnauthenticated}</p>
      <Link className={styles.secondaryButton} href="/login">{t.login}</Link></div>}
    {result?.status === "ready" && result.data?.items.length === 0 && <p className={styles.message}>{t.historyEmpty}</p>}
    {result?.status === "ready" && result.data && result.data.items.length > 0 && <>
      <div className={styles.list}>{result.data.items.map(item => <AppCard className={styles.card} key={item.id}>
        <div className={styles.cardHeader}><div><p className="eyebrow">{item.contentKey} · v{item.exerciseVersion}</p><h3>{item.prompt}</h3></div>
          <strong className={styles.score}>{t.historyScore}: {item.score}%</strong></div>
        <time dateTime={item.submittedAt}>{new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.submittedAt))}</time>
      </AppCard>)}</div>
      <nav className={styles.pagination} aria-label={t.historyTitle}>
        <button className={styles.secondaryButton} type="button" disabled={page === 0} onClick={() => setPage(value => value - 1)}>{t.historyPrevious}</button>
        <button className={styles.secondaryButton} type="button" disabled={!result.data.hasMore} onClick={() => setPage(value => value + 1)}>{t.historyNext}</button>
      </nav>
    </>}
  </section>;
}
