"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Compass, RotateCcw, X } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { useGuest } from "@/features/guest/guest-context";
import { useLocale } from "@/i18n/locale-provider";
import { levelCheckCopy } from "@/i18n/level-check";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import { levelCheckItems, scoreLevelCheck, startLevels, suggestionsFor, type LevelCheckAnswer, type StartLevel, type Suggestion } from "./level-check";
import { useLevelCheckRecord } from "./use-level-check-record";
import styles from "./level-check-panel.module.css";

type Focus = "offer" | "quiz" | "result" | "skipped" | null;
const focusTarget = (name: Exclude<Focus, null>) => ({ "data-level-focus": name, tabIndex: -1 });

/**
 * First-visit level check for the English home (ONBOARD-001). Renders the offer, the skipped reminder or the
 * result between `intro` and `children`; while the check runs it replaces both, so the learner answers one question at a
 * time without scrolling past the rest of the page.
 */
export function LevelCheckGate({ intro, children }: { intro: ReactNode; children: ReactNode }) {
  const { locale } = useLocale();
  const t = levelCheckCopy[locale];
  const { ready, record, save } = useLevelCheckRecord();
  const [taking, setTaking] = useState(false);
  // Focus moves after the view changes (start, stop, finish, skip, level change); the target is found by data attribute.
  const pending = useRef<Focus>(null);
  const setFocus = (name: Focus) => { pending.current = name; };
  useEffect(() => {
    if (!pending.current) return;
    document.querySelector<HTMLElement>(`[data-level-focus="${pending.current}"]`)?.focus();
    pending.current = null;
  });
  const now = () => new Date().toISOString();

  if (taking) return <LevelCheckQuiz
    onCancel={() => { setTaking(false); setFocus(record?.status === "done" ? "result" : record ? "skipped" : "offer"); }}
    onFinish={answers => {
      const score = scoreLevelCheck(answers);
      save({ version: 1, status: "done", level: score.level, source: "check", correct: score.correct, total: score.total, updatedAt: now() });
      setTaking(false); setFocus("result");
    }} />;

  const start = () => { setTaking(true); setFocus("quiz"); };
  let panel: ReactNode;
  if (!ready) panel = <div className={styles.placeholder} aria-hidden="true" />;
  else if (!record) panel = <AppCard as="section" className={styles.offer} aria-labelledby="level-check-offer-title">
    <Compass className={styles.offerIcon} size={28} aria-hidden="true" />
    <div className={styles.offerText}>
      <h2 id="level-check-offer-title" {...focusTarget("offer")}>{t.offerTitle}</h2>
      <p>{t.offerBody}</p>
    </div>
    <div className={styles.offerActions}>
      <button type="button" className={styles.primary} onClick={start}>{t.start}<ArrowRight size={18} aria-hidden="true" /></button>
      <button type="button" className={styles.secondary} onClick={() => { save({ version: 1, status: "skipped", updatedAt: now() }); setFocus("skipped"); }}>{t.skip}</button>
    </div>
  </AppCard>;
  else if (record.status === "skipped") panel = <section className={styles.skipped} aria-label={t.region}>
    <p {...focusTarget("skipped")}>{t.skipped}</p>
    <button type="button" className={styles.secondary} onClick={start}><Compass size={17} aria-hidden="true" />{t.takeNow}</button>
  </section>;
  else panel = <LevelResult level={record.level} correct={record.source === "check" ? record.correct : undefined} total={record.total}
    onRetake={start}
    onChange={level => { save({ version: 1, status: "done", level, source: "manual", updatedAt: now() }); setFocus("result"); }} />;

  return <>{intro}{panel}{children}</>;
}

function LevelResult({ level, correct, total, onRetake, onChange }: {
  level: StartLevel; correct?: number; total?: number;
  onRetake: () => void; onChange: (level: StartLevel) => void;
}) {
  const { locale } = useLocale();
  const t = levelCheckCopy[locale];
  const base = useGuest() ? "/guest" : "/home";
  const [changing, setChanging] = useState(false);
  const legendId = useId();
  return <AppCard as="section" className={styles.result} aria-labelledby="level-check-result-title">
    <div className={styles.resultSummary}>
      <p className={styles.resultLabel}>{t.resultTitle}</p>
      <h2 id="level-check-result-title" {...focusTarget("result")}>{t.levelNames[level]}</h2>
      <p>{t.levelDescriptions[level]}</p>
      <p className={styles.resultMeta}>{correct !== undefined && total ? t.score(correct, total) : t.manual} {t.disclaimer}</p>
      <div className={styles.resultActions}>
        <button type="button" className={styles.secondary} onClick={onRetake}><RotateCcw size={17} aria-hidden="true" />{t.retake}</button>
        <button type="button" className={styles.secondary} aria-expanded={changing} aria-controls={legendId} onClick={() => setChanging(value => !value)}>{t.change}</button>
      </div>
      <div id={legendId} role="group" aria-label={t.changeLegend} className={styles.levelChoices} hidden={!changing}>
        {startLevels.map(option => <button key={option} type="button" aria-pressed={option === level}
          onClick={() => { setChanging(false); onChange(option); }}>
          {option === level && <Check size={16} aria-hidden="true" />}{t.levelNames[option]}
        </button>)}
      </div>
    </div>
    <div className={styles.suggestions}>
      <h3>{t.suggestionsTitle}</h3>
      <ol>{suggestionsFor(level).map(item => <li key={item.skill}><SuggestionLink base={base} item={item} /></li>)}</ol>
    </div>
  </AppCard>;
}

function SuggestionLink({ base, item }: { base: string; item: Suggestion }) {
  const { locale } = useLocale();
  const t = levelCheckCopy[locale];
  const href = item.skill === "pronunciation" ? `${base}/ipa` : `${base}/${item.skill}?lesson=${encodeURIComponent(item.lessonId ?? "")}`;
  return <Link href={href} className={styles.suggestion}>
    <span className={styles.suggestionText}>
      <span className={styles.skill}>{t.skills[item.skill]}{item.level && <span className={styles.level}> · {item.level}</span>}</span>
      <strong lang={item.title ? "en" : undefined}>{item.title ?? t.soundsCourse}</strong>
    </span>
    <ArrowRight size={18} aria-hidden="true" />
  </Link>;
}

function LevelCheckQuiz({ onCancel, onFinish }: {
  onCancel: () => void; onFinish: (answers: LevelCheckAnswer[]) => void;
}) {
  const { locale } = useLocale();
  const t = levelCheckCopy[locale];
  const total = levelCheckItems.length;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(LevelCheckAnswer | undefined)[]>(() => Array(total).fill(undefined));
  const [missing, setMissing] = useState(false);
  const questionRef = useRef<HTMLFieldSetElement>(null);
  const moved = useRef(false);
  useEffect(() => { if (moved.current) { moved.current = false; questionRef.current?.focus(); } }, [index]);
  const item = levelCheckItems[index];
  const last = index === total - 1;
  const current = answers[index];
  const errorId = `level-check-missing-${item.id}`;
  const textId = `level-check-text-${item.id}`;

  function move(next: number) { setMissing(false); moved.current = true; setIndex(next); }
  function advance() {
    if (current === undefined) { setMissing(true); questionRef.current?.focus(); return; }
    if (last) onFinish(answers.map(value => value ?? null));
    else move(index + 1);
  }
  function choose(value: LevelCheckAnswer) {
    setMissing(false);
    setAnswers(list => list.map((answer, position) => position === index ? value : answer));
  }

  return <section className={styles.quiz} aria-labelledby="level-check-title" lang={locale}>
    <header className={styles.quizHeader}>
      <div>
        <p className={styles.resultLabel}>{t.step(index + 1, total)}</p>
        <h1 id="level-check-title" {...focusTarget("quiz")}>{t.checkTitle}</h1>
      </div>
      <button type="button" className={styles.iconButton} onClick={onCancel}><X size={18} aria-hidden="true" /><span>{t.cancel}</span></button>
    </header>
    <div className={styles.progress} aria-hidden="true"><span style={{ width: `${((index + 1) / total) * 100}%` }} /></div>
    <p className={styles.intro}>{t.checkIntro}</p>
    <AppCard as="div" className={styles.question}>
      {item.text && <figure className={styles.text}><figcaption>{t.read}</figcaption><p id={textId} lang="en">{item.text}</p></figure>}
      <fieldset ref={questionRef} tabIndex={-1} aria-describedby={[item.text ? textId : "", missing ? errorId : ""].filter(Boolean).join(" ") || undefined}>
        <legend lang="en">{item.prompt}</legend>
        <div className={styles.options}>
          {item.options.map((option, position) => <label key={option} className={styles.option}>
            <input type="radio" name={`level-check-${item.id}`} checked={current === position} onChange={() => choose(position)} />
            <span lang="en">{option}</span>
          </label>)}
          <label className={`${styles.option} ${styles.unknown}`}>
            <input type="radio" name={`level-check-${item.id}`} checked={current === null} onChange={() => choose(null)} />
            <span>{t.dontKnow}</span>
          </label>
        </div>
      </fieldset>
      {missing && <p id={errorId} className={styles.error} role="alert">{t.chooseFirst}</p>}
    </AppCard>
    <LessonActionBar label={t.checkTitle} className={styles.actions}>
      {index > 0 && <button type="button" className={styles.secondary} onClick={() => move(index - 1)}><ArrowLeft size={18} aria-hidden="true" /><span data-compact-hide="">{lessonStepsCopy[locale].previous}</span></button>}
      <button type="button" data-action="primary" className={styles.primary} onClick={advance}>{last ? t.finish : t.next}{!last && <ArrowRight size={18} aria-hidden="true" />}</button>
    </LessonActionBar>
  </section>;
}
