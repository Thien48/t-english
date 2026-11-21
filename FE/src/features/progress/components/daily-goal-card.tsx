"use client";

import { useEffect, useState } from "react";
import { Check, Target } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { useGuest } from "@/features/guest/guest-context";
import { useLocale } from "@/i18n/locale-provider";
import { dailyGoalCopy } from "@/i18n/daily-goal";
import { apiGet, apiWrite } from "@/lib/api-client";
import styles from "./daily-goal-card.module.css";

/** PROGRESS-006: today's activity goal on the English home. Signed-in only; 401/403 hide it. */
export type DailyGoal = { goal: 1 | 2 | 3 | null; completedToday: number; learningDate: string };
const GOALS = [1, 2, 3] as const;
export const isDailyGoal = (value: unknown): value is DailyGoal => {
  if (!value || typeof value !== "object") return false;
  const body = value as Record<string, unknown>;
  return (body.goal === null || GOALS.includes(body.goal as 1)) && Number.isInteger(body.completedToday) && (body.completedToday as number) >= 0
    && typeof body.learningDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.learningDate);
};

type State = { status: "loading" } | { status: "ready"; value: DailyGoal } | { status: "error" } | { status: "hidden" };

export function DailyGoalCard() {
  const guest = useGuest();
  const { locale } = useLocale(); const t = dailyGoalCopy[locale];
  const [state, setState] = useState<State>({ status: guest ? "hidden" : "loading" });
  const [reload, setReload] = useState(0);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    if (guest) return;
    const controller = new AbortController();
    apiGet<unknown>("/api/v1/me/daily-goal", controller.signal)
      .then(value => setState(isDailyGoal(value) ? { status: "ready", value } : { status: "error" }))
      .catch(error => { if (!controller.signal.aborted) setState(error?.status === 401 || error?.status === 403 ? { status: "hidden" } : { status: "error" }); });
    return () => controller.abort();
  }, [guest, reload]);

  async function save(goal: 1 | 2 | 3 | null) {
    setSaving(true); setSaveError(false);
    try {
      const value = await apiWrite<unknown>("PUT", "/api/v1/me/daily-goal", { goal });
      if (!isDailyGoal(value)) throw new Error("Invalid daily goal");
      setState({ status: "ready", value }); setEditing(false);
    } catch { setSaveError(true); } finally { setSaving(false); }
  }

  if (state.status === "hidden") return null;
  const heading = <h2 id="daily-goal-title"><Target size={20} aria-hidden="true" />{t.title}</h2>;
  if (state.status === "loading") return <AppCard as="section" className={styles.card} aria-labelledby="daily-goal-title" aria-busy="true">{heading}<p role="status" className={styles.muted}>{t.loading}</p></AppCard>;
  if (state.status === "error") return <AppCard as="section" className={styles.card} aria-labelledby="daily-goal-title">{heading}
    <p role="alert">{t.error}</p><button type="button" onClick={() => { setState({ status: "loading" }); setReload(value => value + 1); }}>{t.retry}</button></AppCard>;

  const { goal, completedToday } = state.value;
  const choosing = goal === null || editing;
  return <AppCard as="section" className={styles.card} aria-labelledby="daily-goal-title" lang={locale}>
    {heading}
    {goal !== null && !editing && <>
      <p className={styles.progressText}>{completedToday >= goal ? <><Check size={18} aria-hidden="true" /><strong>{t.reached}</strong></> : <strong>{t.remaining(goal - completedToday)}</strong>}</p>
      <progress className={styles.bar} max={goal} value={Math.min(completedToday, goal)} aria-label={t.progress(completedToday, goal)} />
      <p>{t.progress(completedToday, goal)}</p>
    </>}
    {goal === null && <p>{t.intro} {completedToday > 0 ? t.noGoalToday(completedToday) : ""}</p>}
    {choosing && <div className={styles.choices} role="group" aria-label={t.choose}>
      {GOALS.map(count => <button key={count} type="button" aria-pressed={goal === count} disabled={saving} onClick={() => void save(count)}>{t.option(count)}</button>)}
    </div>}
    <p className={styles.muted}>{t.counts}</p>
    {saving && <p role="status" className={styles.muted}>{t.saving}</p>}
    {saveError && <p role="alert">{t.saveError}</p>}
    {goal !== null && <div className={styles.actions}>
      {editing ? <><button type="button" disabled={saving} onClick={() => void save(null)}>{t.clear}</button><button type="button" disabled={saving} onClick={() => setEditing(false)}>{t.cancel}</button></>
        : <button type="button" onClick={() => setEditing(true)}>{t.change}</button>}
    </div>}
  </AppCard>;
}
