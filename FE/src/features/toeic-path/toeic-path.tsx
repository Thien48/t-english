"use client";

import Link from 'next/link';
import { useRef, useState } from 'react';
import { ArrowRight, BookOpen, BookText, Check, ChevronRight, ExternalLink, Headphones, Layers, Lightbulb, Mic2, PenLine, Radio, Timer, type LucideIcon } from 'lucide-react';
import { AppCard } from '@/components/app-card';
import { useGuest } from '@/features/guest/guest-context';
import { useLevelCheckRecord } from '@/features/onboarding/use-level-check-record';
import { useWordSetStore } from '@/features/word-sets/use-word-set-store';
import { useFinishedLessons } from '@/components/use-finished-lessons';
import { useLocale } from '@/i18n/locale-provider';
import { toeicPathCopy } from '@/i18n/toeic-path';
import { guideLang, stageGuides, strategyTips, toeicParts, type GuideLang } from './guide';
import { buildSchedule, currentWeek, ETS_FORMAT_URL, grammarFor, isTaskDone, pathStages, setInfo, stageOf, startWeekForLevel, taskHref, TOTAL_WEEKS, type PathTask, type StageId, type TaskKind } from './schedule';
import { useToeicPathStore } from './use-toeic-path-store';
import { rememberPathTarget } from '@/components/path-return';
import { pathNextCopy } from '@/i18n/path-next';
import { taskLabel } from './task-label';
import styles from './toeic-path.module.css';

type Copy = typeof toeicPathCopy.vi;
type Lang = GuideLang;
const icons: Record<TaskKind, LucideIcon> = { words: Layers, pronunciation: Radio, listening: Headphones, reading: BookOpen, writing: PenLine, speaking: Mic2, grammar: BookText, strategy: Lightbulb, mock: Timer };
/** COURSE-007: the opened task can then offer the next one when it ends. */
const remember = (task: PathTask) => { if (task.link) rememberPathTarget('toeic', task.link.section, task.link.value); };
const englishContent = (kind: TaskKind) => kind === 'listening' || kind === 'reading' || kind === 'speaking';

/**
 * TOEIC 650 path (COURSE-006, layout UI-012). One column on phones: this week with one Continue action first, then
 * the stage guide and the path overview. From a wide container the overview (stage track, stage picker and week
 * grid) moves to a side column so the week and the whole path are visible together.
 */
export function ToeicPath() {
  const { locale } = useLocale();
  const t = toeicPathCopy[locale];
  const lang: Lang = guideLang(locale);
  const base = useGuest() ? '/guest' : '/home';
  const store = useToeicPathStore();
  const words = useWordSetStore();
  const { finished } = useFinishedLessons();
  const levelCheck = useLevelCheckRecord();
  const [viewWeek, setViewWeek] = useState<number | null>(null);
  const [stagePick, setStagePick] = useState<StageId | null>(null);
  const [picking, setPicking] = useState(false);
  const cardHeading = useRef<HTMLHeadingElement>(null);
  const weeks = buildSchedule();

  const title = <h1 id="toeic-path-title">{t.title}</h1>;
  if (!store.ready) return <section className={styles.page} aria-labelledby="toeic-path-title"><header className={styles.header}>{title}</header></section>;

  const suggested = levelCheck.record?.status === 'done' ? levelCheck.record.level : null;
  if (!store.start || picking) return <section className={styles.page} aria-labelledby="toeic-path-title">
    <header className={styles.header}>{title}<p className={styles.subtitle}>{t.intro}</p></header>
    <AppCard as="section" className={styles.start} aria-labelledby="toeic-start-title">
      <div className={styles.startLead}>
        <h2 id="toeic-start-title">{t.startTitle}</h2>
        <p className={styles.muted}>{suggested ? t.suggested(suggested) : t.startIntro}</p>
        <dl className={styles.facts}>{t.facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>
        {!suggested && <Link className={styles.textLink} href={`${base}/english`}>{t.takeCheck}</Link>}
      </div>
      <div className={styles.startPick}>
        <ul className={styles.startOptions}>
          {t.startOptions.map(option => <li key={option.level}><button type="button" className={`${styles.startOption} ${option.level === suggested ? styles.suggested : ''}`} aria-pressed={store.start === startWeekForLevel[option.level]}
            onClick={() => { store.setStart(startWeekForLevel[option.level]); setPicking(false); setViewWeek(null); setStagePick(null); }}>
            <span className={styles.levelCode}>{option.level}</span>
            <span className={styles.optionText}>
              <strong>{option.label}{option.level === suggested && <span className={styles.badge}>{t.suggestedBadge}</span>}</strong>
              <span>{option.description}</span>
            </span>
            <ArrowRight className={styles.optionArrow} size={18} aria-hidden="true" />
          </button></li>)}
        </ul>
        {picking && <button type="button" className={styles.button} onClick={() => setPicking(false)}>{t.cancel}</button>}
      </div>
    </AppCard>
    <p className={styles.note}>{t.estimate}</p>
  </section>;

  const done = store.done; const progress = words.progress;
  const isDone = (task: PathTask) => isTaskDone(task, done, progress, finished);
  const current = currentWeek(store.start, done, progress, finished);
  const shown = viewWeek ?? current;
  const tasks = weeks[shown - 1];
  const stage = stageOf(shown);
  const guide = stageGuides[stage.id];
  const doneCount = tasks.filter(isDone).length;
  const minutes = tasks.reduce((sum, task) => sum + task.minutes, 0);
  const next = tasks.find(task => !isDone(task));
  const remaining = weeks.slice(store.start - 1).flat();
  const percent = remaining.length ? Math.round(remaining.filter(isDone).length / remaining.length * 100) : 0;
  const allDone = percent === 100;
  const hrefOf = (task: PathTask) => taskHref(base, task);
  const stageWeeks = (id: StageId) => { const item = pathStages.find(entry => entry.id === id)!; return Array.from({ length: item.weeks[1] - item.weeks[0] + 1 }, (_, index) => item.weeks[0] + index); };
  const weekComplete = (week: number) => weeks[week - 1].every(isDone);
  const picked = pathStages.find(item => item.id === (stagePick ?? stage.id))!;

  function showWeek(week: number) { setViewWeek(week === current ? null : week); setStagePick(null); cardHeading.current?.focus(); cardHeading.current?.scrollIntoView({ block: 'start' }); }
  // Guidance tasks have no page to open: the primary action opens their notes in place.
  function openInline(task: PathTask) {
    const details = document.querySelector<HTMLDetailsElement>(`[data-path-task="${task.id}"] details`);
    if (details) { details.open = true; details.querySelector('summary')?.focus(); }
  }
  const nextLabel = next ? t.continueTo(taskLabel(next, t, lang)) : '';
  const nextHref = next ? hrefOf(next) : null;

  return <section className={styles.page} aria-labelledby="toeic-path-title">
    <header className={styles.header}>{title}<p className={styles.subtitle}>{t.overall(percent, TOTAL_WEEKS - current + 1)}</p></header>

    <div className={styles.layout}>
      <div className={styles.column}>
        <AppCard as="section" className={styles.week} aria-labelledby="toeic-week-title">
          <div className={styles.weekHead}>
            <p className={styles.stageLine}><span lang={lang}>{t.stage(stage.id)} · {stage.title[lang]}</span><span className={styles.cefr}>{stage.cefr}</span></p>
            <div className={styles.weekTitle}>
              <h2 id="toeic-week-title" ref={cardHeading} tabIndex={-1}>{t.weekOf(shown, TOTAL_WEEKS)}</h2>
              <p className={styles.muted}>{t.progress(doneCount, tasks.length)} · {t.time(minutes)}</p>
            </div>
            <ProgressRing done={doneCount} total={tasks.length} />
          </div>

          {viewWeek && <div className={styles.viewing}><p>{t.viewing(shown)}</p><button type="button" className={styles.button} onClick={() => showWeek(current)}>{t.backToCurrent}</button></div>}
          {allDone ? <p className={styles.success}><Check size={18} aria-hidden="true" /> {t.pathDone}</p>
            : !next ? <p className={styles.success}><Check size={18} aria-hidden="true" /> {t.weekDone}</p>
            : !viewWeek && (nextHref
              ? <Link className={`${styles.button} ${styles.primary} ${styles.cta}`} href={nextHref} onClick={() => remember(next)}><span>{nextLabel}</span><ArrowRight size={18} aria-hidden="true" /></Link>
              : <button type="button" className={`${styles.button} ${styles.primary} ${styles.cta}`} onClick={() => openInline(next)}><span>{nextLabel}</span><ArrowRight size={18} aria-hidden="true" /></button>)}

          <div className={styles.tasksHead}>
            <h3>{t.tasksTitle}</h3>
            <p className={styles.muted}>{t.tasksHint}</p>
          </div>
          {/* COURSE-007: the week drawn as a path map, one node per task; done, up next and upcoming read as icon and text too. */}
          <ol className={styles.tasks} key={shown}>{tasks.map(task => <TaskRow key={task.id} task={task} t={t} lang={lang} href={hrefOf(task)} done={isDone(task)} upNext={task === next ? pathNextCopy[locale].upNext : null} onToggle={value => store.toggle(task.id, value)} />)}</ol>
        </AppCard>

        <details className={styles.panel}>
          <summary>{t.howTo} · {t.stage(stage.id)}</summary>
          <dl className={styles.guide}>
            <div><dt>{t.goal}</dt><dd lang={lang}>{guide.goal[lang]}</dd></div>
            <div><dt>{t.routine}</dt><dd lang={lang}>{guide.routine[lang]}</dd></div>
            <div><dt>{t.focus}</dt><dd><ul lang={lang}>{guide.focus.map(item => <li key={item.en}>{item[lang]}</li>)}</ul></dd></div>
          </dl>
        </details>
      </div>

      <div className={styles.column}>
        <AppCard as="section" className={styles.overview} aria-labelledby="toeic-stages-title">
          <h2 id="toeic-stages-title">{t.stagesTitle}</h2>
          <div className={styles.track} aria-hidden="true">
            {pathStages.map(item => {
              const range = stageWeeks(item.id);
              const fill = range.filter(weekComplete).length / range.length;
              return <span key={item.id} className={`${styles.trackPart} ${item.id === picked.id ? styles.trackPicked : ''}`} style={{ flexGrow: range.length }}><span style={{ width: `${fill * 100}%` }} /></span>;
            })}
            <span className={styles.trackMarker} style={{ left: `${(current - 0.5) / TOTAL_WEEKS * 100}%` }} />
          </div>

          <fieldset className={styles.stagePicker}>
            <legend>{t.pickStage}</legend>
            {pathStages.map(item => {
              const range = stageWeeks(item.id);
              const finishedWeeks = range.filter(weekComplete).length;
              const here = item.id === stageOf(current).id;
              return <label key={item.id} className={`${styles.stageOption} ${item.id === picked.id ? styles.stagePicked : ''}`}>
                <input type="radio" name="toeic-stage" value={item.id} checked={item.id === picked.id} onChange={() => setStagePick(item.id)} />
                <span className={styles.stageId}>{item.id}</span>
                <span className={styles.stageText}>
                  <strong lang={lang}>{item.title[lang]}{here && <span className={styles.hereTag}>{t.current}</span>}</strong>
                  <span lang={lang}>{item.cefr} · {item.target[lang]}</span>
                </span>
                <span className={styles.stageCount}>{finishedWeeks === range.length && <Check size={16} aria-hidden="true" />}{finishedWeeks}/{range.length}</span>
              </label>;
            })}
          </fieldset>

          <h3 className={styles.weeksTitle}>{t.weeksOf(picked.id)}</h3>
          <ul className={styles.weekGrid}>{stageWeeks(picked.id).map(week => {
            const list = weeks[week - 1]; const count = list.filter(isDone).length; const complete = count === list.length;
            return <li key={week}><button type="button" aria-pressed={week === shown} aria-label={t.weekButton(week, count, list.length)}
              className={`${styles.weekButton} ${complete ? styles.weekDone : ''} ${week === current ? styles.weekCurrent : ''} ${week < store.start! ? styles.weekSkipped : ''}`} onClick={() => showWeek(week)}>
              <span aria-hidden="true">{complete && <Check size={14} />}{week}</span>
            </button></li>;
          })}</ul>
          <ul className={styles.legend}>
            <li><span className={`${styles.swatch} ${styles.weekCurrent}`} aria-hidden="true" />{t.current}</li>
            <li><span className={`${styles.swatch} ${styles.weekDone}`} aria-hidden="true" />{t.doneBadge}</li>
            <li><span className={`${styles.swatch} ${styles.weekSkipped}`} aria-hidden="true" />{t.beforeStart}</li>
          </ul>
        </AppCard>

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
      </div>
    </div>
  </section>;
}

/** This week's completion; the numbers next to it carry the same information as text. */
function ProgressRing({ done, total }: { done: number; total: number }) {
  const radius = 26; const length = 2 * Math.PI * radius; const share = total ? done / total : 0;
  return <span className={styles.ring} aria-hidden="true">
    <svg viewBox="0 0 64 64" width="64" height="64">
      <circle className={styles.ringTrack} cx="32" cy="32" r={radius} />
      {share > 0 && <circle className={styles.ringValue} cx="32" cy="32" r={radius} strokeDasharray={length} strokeDashoffset={length * (1 - share)} transform="rotate(-90 32 32)" />}
    </svg>
    <span>{Math.round(share * 100)}%</span>
  </span>;
}

function TaskRow({ task, t, lang, href, done, upNext, onToggle }: { task: PathTask; t: Copy; lang: Lang; href: string | null; done: boolean; upNext: string | null; onToggle: (value: boolean) => void }) {
  const Icon = icons[task.kind];
  const label = taskLabel(task, t, lang);
  const metaId = `path-meta-${task.id}`;
  const grammar = task.kind === 'grammar' ? grammarFor(task) : null;
  const strategy = task.kind === 'strategy' ? strategyTips[task.ref] : null;
  const info = task.kind === 'words' ? setInfo.get(task.ref) : null;
  const text = <>
    <span className={styles.taskMeta} id={metaId}><Icon size={16} aria-hidden="true" />{t.kinds[task.kind]}{task.review && <span className={styles.reviewTag}>{t.review}</span>} · {t.time(task.minutes)}{done && <span className={styles.srOnly}> · {t.doneBadge}</span>}{upNext && <span className={styles.nextTag}>{upNext}</span>}</span>
    <span className={styles.taskTitle} lang={englishContent(task.kind) ? 'en' : lang}>{label}</span>
    {info && <span className={styles.preview} lang="en">{info.preview.join(', ')}…</span>}
  </>;
  return <li data-path-task={task.id} data-state={done ? 'done' : upNext ? 'next' : 'upcoming'} className={`${styles.task} ${done ? styles.taskDone : ''}`}>
    {task.kind === 'words'
      ? <span className={styles.autoMark}>{done && <Check size={16} aria-hidden="true" />}<span className={styles.srOnly}>{done ? t.autoDone : t.autoPending}</span></span>
      : <label className={styles.check}><input type="checkbox" checked={done} aria-label={`${t.markDone}: ${label}`} onChange={event => onToggle(event.target.checked)} /><Check className={styles.checkIcon} size={16} aria-hidden="true" /></label>}
    {href
      ? <Link className={styles.taskLink} href={href} onClick={() => remember(task)} aria-label={`${t.open}: ${label}`} aria-describedby={metaId}><span className={styles.taskText}>{text}</span><ChevronRight className={styles.chevron} size={20} aria-hidden="true" /></Link>
      : <div className={styles.taskText}>
        {text}
        {grammar && <details className={styles.inline}><summary>{t.showGuide}</summary><p lang={lang}>{grammar.rule[lang]}</p>{grammar.example !== '—' && <p lang="en" className={styles.example}>{grammar.example}</p>}</details>}
        {strategy && <details className={styles.inline}><summary>{t.showGuide}</summary><ul lang={lang}>{strategy.tips.map(tip => <li key={tip.en}>{tip[lang]}</li>)}</ul></details>}
        {task.kind === 'mock' && <details className={styles.inline}><summary>{t.showGuide}</summary><p>{t.mockNote}</p><a href={task.external} target="_blank" rel="noreferrer">{t.officialFormat}<ExternalLink size={14} aria-hidden="true" /></a></details>}
      </div>}
  </li>;
}
