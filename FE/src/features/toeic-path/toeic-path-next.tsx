"use client";

import { PathNextView, type NextStep } from '@/components/path-next-view';
import { useFinishedLessons } from '@/components/use-finished-lessons';
import { useGuest } from '@/features/guest/guest-context';
import { useWordSetStore } from '@/features/word-sets/use-word-set-store';
import { useLocale } from '@/i18n/locale-provider';
import { toeicPathCopy } from '@/i18n/toeic-path';
import { guideLang } from './guide';
import { buildSchedule, isTaskDone, taskHref, type PathTask } from './schedule';
import { taskLabel } from './task-label';
import { useToeicPathStore } from './use-toeic-path-store';

/**
 * COURSE-007: the TOEIC path's next unfinished task after the one just finished (from the learner's start week), then
 * any unfinished task before it. With no match (opened from an older schedule) it is the path's first unfinished task.
 */
export function nextToeicTask(start: number, isDone: (task: PathTask) => boolean, section: string, id: string): PathTask | null {
  const tasks = buildSchedule().slice(Math.max(1, start) - 1).flat();
  const here = tasks.findIndex(task => task.link?.section === section && task.link.value === id);
  const order = here < 0 ? tasks : [...tasks.slice(here + 1), ...tasks.slice(0, here)];
  return order.find(task => !isDone(task)) ?? null;
}

export function ToeicPathNext({ section, id, heading }: { section: string; id: string; heading?: 'h2' | 'h3' }) {
  const { locale } = useLocale();
  const t = toeicPathCopy[locale];
  const lang = guideLang(locale);
  const base = useGuest() ? '/guest' : '/home';
  const store = useToeicPathStore();
  const words = useWordSetStore();
  const { finished } = useFinishedLessons();
  if (!store.ready) return null;
  const next = nextToeicTask(store.start ?? 1, task => isTaskDone(task, store.done, words.progress, finished), section, id);
  const english = next?.kind === 'listening' || next?.kind === 'reading' || next?.kind === 'speaking';
  const step: NextStep | null = next && {
    kind: t.kinds[next.kind], label: taskLabel(next, t, lang), lang: english ? 'en' : lang,
    href: taskHref(base, next), section: next.link?.section, id: next.link?.value,
  };
  return <PathNextView path="toeic" step={step} pathHref={`${base}/toeic-path`} heading={heading} />;
}
