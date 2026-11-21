"use client";

import Link from 'next/link';
import { useRef, useState } from 'react';
import { ArrowRight, BookOpen, BookText, Check, ExternalLink, Headphones, Layers, Lightbulb, Mic2, PenLine, Radio, Timer, type LucideIcon } from 'lucide-react';
import { AppCard } from '@/components/app-card';
import { useGuest } from '@/features/guest/guest-context';
import { useLevelCheckRecord } from '@/features/onboarding/use-level-check-record';
import { useWordSetStore } from '@/features/word-sets/use-word-set-store';
import { useFinishedLessons } from '@/components/use-finished-lessons';
import { useLocale } from '@/i18n/locale-provider';
import { toeicPathCopy } from '@/i18n/toeic-path';
import { stageGuides, strategyTips, toeicParts } from './guide';
import { buildSchedule, currentWeek, ETS_FORMAT_URL, grammarFor, isTaskDone, pathStages, setInfo, stageOf, startWeekForLevel, TOTAL_WEEKS, type PathTask, type TaskKind } from './schedule';
import { useToeicPathStore } from './use-toeic-path-store';
import { taskLabel } from './task-label';
import styles from './toeic-path.module.css';

type Copy = typeof toeicPathCopy.vi;
type Lang = 'vi' | 'en';
const icons: Record<TaskKind, LucideIcon> = { words: Layers, pronunciation: Radio, listening: Headphones, reading: BookOpen, writing: PenLine, speaking: Mic2, grammar: BookText, strategy: Lightbulb, mock: Timer };

export function ToeicPath() {
  const { locale } = useLocale();
  const t = toeicPathCopy[locale];
  const lang: Lang = locale === 'vi' ? 'vi' : 'en';
  const base = useGuest() ? '/guest' : '/home';
  const store = useToeicPathStore();
  const words = useWordSetStore();
  const { finished } = useFinishedLessons();
  const levelCheck = useLevelCheckRecord();
  const [viewWeek, setViewWeek] = useState<number | null>(null);
  const [picking, setPicking] = useState(false);
  const cardHeading = useRef<HTMLHeadingElement>(null);
  const weeks = buildSchedule();

  const header = <header className={styles.header}><h1 id="toeic-path-title">{t.title}</h1></header>;
  if (!store.ready) return <section className={styles.page} aria-labelledby="toeic-path-title">{header}</section>;

  const suggested = levelCheck.record?.status === 'done' ? levelCheck.record.level : null;
  if (!store.start || picking) return <section className={styles.page} aria-labelledby="toeic-path-title">
    {header}
    <p className={styles.intro}>{t.intro}</p>
    <AppCard as="section" className={styles.start} aria-labelledby="toeic-start-title">
      <h2 id="toeic-start-title">{t.startTitle}</h2>
      <p className={styles.muted}>{suggested ? t.suggested(suggested) : t.startIntro}</p>
      <div className={styles.startOptions}>
        {t.startOptions.map(option => <button key={option.level} type="button" className={`${styles.startOption} ${option.level === suggested ? styles.suggested : ''}`} aria-pressed={store.start === startWeekForLevel[option.level]}
          onClick={() => { store.setStart(startWeekForLevel[option.level]); setPicking(false); setViewWeek(null); }}>
          <strong>{option.label}{option.level === suggested && <span className={styles.badge}>{t.suggestedBadge}</span>}</strong>
          <span>{option.description}</span>
        </button>)}
      </div>
      <div className={styles.row}>
        {!suggested && <Link className={styles.textLink} href={`${base}/english`}>{t.takeCheck}</Link>}
        {picking && <button type="button" className={styles.button} onClick={() => setPicking(false)}>{t.cancel}</button>}
      </div>
    </AppCard>
    <p className={styles.note}>{t.estimate}</p>
  </section>;

  const done = store.done; const progress = words.progress;
  const current = currentWeek(store.start, done, progress, finished);
  const shown = viewWeek ?? current;
  const tasks = weeks[shown - 1];
  const stage = stageOf(shown);
  const guide = stageGuides[stage.id];
  const doneCount = tasks.filter(task => isTaskDone(task, done, progress, finished)).length;
  const minutes = tasks.reduce((sum, task) => sum + task.minutes, 0);
  const next = tasks.find(task => !isTaskDone(task, done, progress, finished));
  const remaining = weeks.slice(store.start - 1).flat();
  const percent = remaining.length ? Math.round(remaining.filter(task => isTaskDone(task, done, progress, finished)).length / remaining.length * 100) : 0;
  const allDone = percent === 100;
  const hrefOf = (task: PathTask) => task.link ? `${base}/${task.link.section}?${task.link.param}=${encodeURIComponent(task.link.value)}` : null;

  function showWeek(week: number) { setViewWeek(week === current ? null : week); cardHeading.current?.focus(); cardHeading.current?.scrollIntoView({ block: 'start' }); }
  // Guidance tasks have no page to open: the primary action opens their notes in place.
  function openInline(task: PathTask) {
    const details = document.querySelector<HTMLDetailsElement>(`[data-path-task="${task.id}"] details`);
    if (details) { details.open = true; details.querySelector('summary')?.focus(); }
  }

  return <section className={styles.page} aria-labelledby="toeic-path-title">
    {header}
    <p className={styles.summary}>{t.overall(percent, TOTAL_WEEKS - current + 1)}</p>

    <AppCard as="section" className={styles.week} aria-labelledby="toeic-week-title">
      <p className={styles.chips}>
        <span className={styles.chip}>{t.stage(stage.id)} · {stage.title[lang]}</span>
        <span className={styles.chipMuted}>{stage.cefr}</span>
        {viewWeek && <span className={styles.chipMuted}>{t.viewing(shown)}</span>}
      </p>
      <h2 id="toeic-week-title" ref={cardHeading} tabIndex={-1}>{t.weekOf(shown, TOTAL_WEEKS)}</h2>
      <div className={styles.meter}>
        <div className={styles.bar} aria-hidden="true"><span style={{ width: `${tasks.length ? doneCount / tasks.length * 100 : 0}%` }} /></div>
        <p className={styles.muted}>{t.progress(doneCount, tasks.length)} · {t.time(minutes)}</p>
      </div>
      {allDone ? <p className={styles.success}><Check size={18} aria-hidden="true" /> {t.pathDone}</p>
        : !next ? <p className={styles.success}><Check size={18} aria-hidden="true" /> {t.weekDone}</p>
        : !viewWeek && (hrefOf(next)
          ? <Link className={`${styles.button} ${styles.primary} ${styles.cta}`} href={hrefOf(next)!}>{t.continueTo(taskLabel(next, t, lang))}<ArrowRight size={18} aria-hidden="true" /></Link>
          : <button type="button" className={`${styles.button} ${styles.primary} ${styles.cta}`} onClick={() => openInline(next)}>{t.continueTo(taskLabel(next, t, lang))}<ArrowRight size={18} aria-hidden="true" /></button>)}
      {viewWeek && <button type="button" className={styles.button} onClick={() => showWeek(current)}>{t.backToCurrent}</button>}

      <h3 className={styles.tasksTitle}>{t.tasksTitle}</h3>
      <ol className={styles.tasks}>{tasks.map(task => <TaskRow key={task.id} task={task} t={t} lang={lang} href={hrefOf(task)} done={isTaskDone(task, done, progress, finished)} onToggle={value => store.toggle(task.id, value)} />)}</ol>
    </AppCard>

    <details className={styles.panel}>
      <summary>{t.howTo} · {t.stage(stage.id)}</summary>
      <dl className={styles.guide}>
        <div><dt>{t.goal}</dt><dd lang={lang}>{guide.goal[lang]}</dd></div>
        <div><dt>{t.routine}</dt><dd lang={lang}>{guide.routine[lang]}</dd></div>
        <div><dt>{t.focus}</dt><dd><ul lang={lang}>{guide.focus.map(item => <li key={item.en}>{item[lang]}</li>)}</ul></dd></div>
      </dl>
    </details>

    <section className={styles.stages} aria-labelledby="toeic-stages-title">
      <h2 id="toeic-stages-title">{t.stagesTitle}</h2>
      {pathStages.map(item => {
        const range = Array.from({ length: item.weeks[1] - item.weeks[0] + 1 }, (_, index) => item.weeks[0] + index);
        const finishedWeeks = range.filter(week => weeks[week - 1].every(task => isTaskDone(task, done, progress, finished))).length;
        return <details key={item.id} className={styles.stage} open={item.id === stageOf(current).id}>
          <summary>
            <span className={styles.stageId}>{item.id}</span>
            <span className={styles.stageText}><strong lang={lang}>{item.title[lang]}</strong><span lang={lang}>{item.cefr} · {item.target[lang]}</span></span>
            <span className={styles.stageCount}>{finishedWeeks}/{range.length}</span>
          </summary>
          <ul className={styles.weekGrid}>{range.map(week => {
            const list = weeks[week - 1]; const count = list.filter(task => isTaskDone(task, done, progress, finished)).length; const complete = count === list.length;
            return <li key={week}><button type="button" aria-pressed={week === shown} aria-label={t.weekButton(week, count, list.length)}
              className={`${styles.weekButton} ${complete ? styles.weekDone : ''} ${week === current ? styles.weekCurrent : ''} ${week < store.start! ? styles.weekSkipped : ''}`} onClick={() => showWeek(week)}>
              <span aria-hidden="true">{complete ? <Check size={16} /> : week}</span>
            </button></li>;
          })}</ul>
        </details>;
      })}
    </section>

    <details className={styles.panel}>
      <summary>{t.formatTitle}</summary>
      <div className={styles.tableWrap} role="region" aria-label={t.formatTitle} tabIndex={0}>
        <table className={styles.table}>
          <thead><tr><th scope="col">{t.part}</th><th scope="col">{t.section}</th><th scope="col">{t.questions}</th></tr></thead>
          <tbody>{toeicParts.map(part => <tr key={part.part}><th scope="row">{part.part} · <span lang={lang}>{part.name[lang]}</span></th><td>{part.section === 'listening' ? t.listening : t.reading}</td><td>{part.questions}</td></tr>)}</tbody>
        </table>
      </div>
      <p className={styles.muted}>{t.formatNote} <a href={ETS_FORMAT_URL} target="_blank" rel="noreferrer">{t.officialFormat}<ExternalLink size={14} aria-hidden="true" /></a></p>
    </details>

    <footer className={styles.footer}>
      <p>{t.estimate} {t.localNote}</p>
      <p>{t.reviewNote}</p>
      <button type="button" className={styles.button} onClick={() => setPicking(true)}>{t.changeStart}</button>
    </footer>
  </section>;
}

function TaskRow({ task, t, lang, href, done, onToggle }: { task: PathTask; t: Copy; lang: Lang; href: string | null; done: boolean; onToggle: (value: boolean) => void }) {
  const Icon = icons[task.kind];
  const label = taskLabel(task, t, lang);
  const checkId = `path-done-${task.id}`;
  const grammar = task.kind === 'grammar' ? grammarFor(task) : null;
  const strategy = task.kind === 'strategy' ? strategyTips[task.ref] : null;
  const info = task.kind === 'words' ? setInfo.get(task.ref) : null;
  return <li data-path-task={task.id} className={`${styles.task} ${done ? styles.taskDone : ''}`}>
    <span className={styles.taskIcon} aria-hidden="true">{done ? <Check size={18} /> : <Icon size={18} />}</span>
    <div className={styles.taskBody}>
      <p className={styles.taskKind}>{t.kinds[task.kind]}{task.review && <span className={styles.reviewTag}>{t.review}</span>} · {t.time(task.minutes)}{done && <span className={styles.srOnly}> · {t.doneBadge}</span>}</p>
      <p className={styles.taskTitle} lang={task.kind === 'listening' || task.kind === 'reading' || task.kind === 'speaking' ? 'en' : lang}>{label}</p>
      {info && <p className={styles.muted} lang="en">{info.preview.join(', ')}…</p>}
      {grammar && <details className={styles.inline}><summary>{t.showGuide}</summary><p lang={lang}>{grammar.rule[lang]}</p>{grammar.example !== '—' && <p lang="en" className={styles.example}>{grammar.example}</p>}</details>}
      {strategy && <details className={styles.inline}><summary>{t.showGuide}</summary><ul lang={lang}>{strategy.tips.map(tip => <li key={tip.en}>{tip[lang]}</li>)}</ul></details>}
      {task.kind === 'mock' && <details className={styles.inline}><summary>{t.showGuide}</summary><p>{t.mockNote}</p><a href={task.external} target="_blank" rel="noreferrer">{t.officialFormat}<ExternalLink size={14} aria-hidden="true" /></a></details>}
    </div>
    <div className={styles.taskActions}>
      {href && <Link className={styles.button} href={href} aria-label={`${t.open}: ${label}`}>{t.open}</Link>}
      {task.kind === 'words'
        ? <span className={styles.auto}>{done ? t.autoDone : t.autoPending}</span>
        : <label className={styles.check} htmlFor={checkId}><input id={checkId} type="checkbox" checked={done} onChange={event => onToggle(event.target.checked)} /><span>{t.markDone}</span></label>}
    </div>
  </li>;
}
