"use client";

import Link from 'next/link';
import { ArrowRight, Check, Route } from 'lucide-react';
import { AppCard } from '@/components/app-card';
import { useWordSetStore } from '@/features/word-sets/use-word-set-store';
import { useFinishedLessons } from '@/components/use-finished-lessons';
import { useLocale } from '@/i18n/locale-provider';
import { toeicPathCopy } from '@/i18n/toeic-path';
import { guideLang } from './guide';
import { buildSchedule, currentWeek, isTaskDone, stageOf, TOTAL_WEEKS } from './schedule';
import { taskLabel } from './task-label';
import { useToeicPathStore } from './use-toeic-path-store';
import styles from './toeic-path.module.css';

/**
 * English home entry to the path ("what to study today"): this week's progress and the next three tasks, each
 * opening its lesson. Before a start week is chosen it invites the learner to start.
 */
export function ToeicPathCard({ base }: { base: '/home' | '/guest' }) {
  const { locale } = useLocale();
  const t = toeicPathCopy[locale];
  const lang = guideLang(locale);
  const store = useToeicPathStore();
  const words = useWordSetStore();
  const { finished } = useFinishedLessons();
  const started = store.ready && store.start;
  const week = started ? currentWeek(store.start!, store.done, words.progress, finished) : null;
  const tasks = week ? buildSchedule()[week - 1] : [];
  const done = tasks.filter(task => isTaskDone(task, store.done, words.progress, finished)).length;
  const upcoming = tasks.filter(task => !isTaskDone(task, store.done, words.progress, finished)).slice(0, 3);
  const href = (task: (typeof tasks)[number]) => task.link ? `${base}/${task.link.section}?${task.link.param}=${encodeURIComponent(task.link.value)}` : `${base}/toeic-path`;
  return <AppCard as="article" className={styles.homeCard} aria-labelledby="toeic-path-card-title">
    <span className={styles.homeIcon} aria-hidden="true"><Route size={26} /></span>
    <div className={styles.homeText}>
      <h2 id="toeic-path-card-title">{t.title}</h2>
      <p>{week ? `${t.weekOf(week, TOTAL_WEEKS)} · ${stageOf(week).title[lang]} · ${t.progress(done, tasks.length)}` : t.intro}</p>
      {week && <div className={styles.homeBar} aria-hidden="true"><span style={{ width: `${tasks.length ? done / tasks.length * 100 : 0}%` }} /></div>}
      {upcoming.length > 0 && <ol className={styles.homeTasks} aria-label={t.tasksTitle}>{upcoming.map(task => <li key={task.id}>
        <Link href={href(task)}><span className={styles.homeKind}>{t.kinds[task.kind]} · {t.time(task.minutes)}</span><span lang={task.kind === 'listening' || task.kind === 'reading' || task.kind === 'speaking' ? 'en' : lang}>{taskLabel(task, t, lang)}</span><ArrowRight size={16} aria-hidden="true" /></Link>
      </li>)}</ol>}
      {week && !upcoming.length && <p className={styles.success}><Check size={18} aria-hidden="true" /> {t.weekDone}</p>}
      <Link className={`${styles.button} ${styles.primary}`} href={`${base}/toeic-path`}>{week ? t.continueTo(t.week(week)) : t.startTitle}<ArrowRight size={18} aria-hidden="true" /></Link>
    </div>
  </AppCard>;
}
