"use client";

import { FinishedBadge } from "@/components/finished-badge";
import { useLessonCompletion } from "@/components/use-lesson-completion";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Delete, PenLine, Play, RotateCcw, Square, Turtle, X } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { LessonBackBar } from "@/components/lesson-back-bar";
import { StepNavigator, useStep } from "@/components/step-navigator";
import { useLessonParam } from "@/components/use-lesson-param";
import { useListeningSpeech } from "@/features/listening/use-listening-speech";
import { useLocale } from "@/i18n/locale-provider";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import { learningContentLocale } from "@/i18n/messages";
import { writingCopy } from "@/i18n/writing";
import { checkAnswer, type CheckResult } from "./check";
import type { WritingLesson, WritingTask } from "./lessons";
import { lessonFromRow, localizedText, useLessonContent } from "@/features/lesson-content";
import { writingExamCopy } from "@/i18n/writing-exam";
import { ExamWritingSession } from "./exam-writing-session";
import type { ExamWritingLevel, ExamWritingTask } from "./exam-writing";
import styles from "./writing-practice.module.css";

const levels = ["A0", "A1", "A2", "B1"] as const;

export function WritingPractice() {
  const { locale } = useLocale();
  const contentQuery = useLessonContent("writing");
  const rows = contentQuery.data ?? [];
  const writingLessons = rows.filter(row => row.format !== "exam-writing").map(row => lessonFromRow<WritingLesson>(row));
  // WRITING-003: exam-format tasks form their own collection with a level filter.
  const examTasks = rows.filter(row => row.format === "exam-writing").map(row => lessonFromRow<ExamWritingTask>(row));
  const t = writingCopy[locale];
  const e = writingExamCopy[locale];
  const content = learningContentLocale(locale);
  const [collection, setCollection] = useState<"guided" | "exam">("guided");
  const [level, setLevel] = useState<"all" | WritingLesson["level"]>("all");
  const [examLevel, setExamLevel] = useState<"all" | ExamWritingLevel>("all");
  const [lesson, setLesson] = useState<WritingLesson | null>(null);
  const [examTask, setExamTask] = useState<ExamWritingTask | null>(null);
  const [returned, setReturned] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (returned && !lesson && !examTask) heading.current?.focus(); }, [returned, lesson, examTask]);
  useLessonParam(id => {
    const found = writingLessons.find(item => item.id === id); if (found) { setLesson(found); return true; }
    const exam = examTasks.find(item => item.id === id); if (exam) { setCollection("exam"); setExamTask(exam); return true; }
    return false;
  }, "lesson", contentQuery.isSuccess);
  if (examTask) return <ExamWritingSession key={examTask.id} task={examTask} onBack={() => { setExamTask(null); setReturned(true); }} />;
  if (lesson) return <WritingSession key={lesson.id} lesson={lesson} onExit={() => { setLesson(null); setReturned(true); }} />;
  const shown = writingLessons.filter(item => level === "all" || item.level === level);
  const shownExam = examTasks.filter(item => examLevel === "all" || item.level === examLevel);
  const loadState = contentQuery.isPending ? <p role="status" className={styles.empty}>{locale === "vi" ? "Đang tải bài viết…" : locale === "es" ? "Cargando ejercicios…" : "Loading writing lessons…"}</p>
    : contentQuery.isError ? <p role="alert" className={styles.empty}>{locale === "vi" ? "Không thể tải bài viết. Hãy thử tải lại trang." : locale === "es" ? "No se pudieron cargar los ejercicios. Recarga la página." : "Writing lessons could not be loaded. Please reload the page."}</p> : null;

  return <section className={styles.panel} aria-labelledby="writing-title" lang={locale}>
    <header className={styles.heading}>
      <h1 id="writing-title" ref={heading} tabIndex={-1}>{t.title}</h1>
      <p>{t.description}</p>
    </header>
    <fieldset className={styles.filters}><legend>{e.collection}</legend>
      {(["guided", "exam"] as const).map(value => <label key={value}><input type="radio" name="writing-collection" checked={collection === value} onChange={() => setCollection(value)} />{value === "guided" ? e.guided : e.exam}</label>)}
    </fieldset>
    {collection === "exam" ? <>
      <fieldset className={styles.filters}><legend>{t.level}</legend>
        {(["all", "A2", "B1", "B2"] as const).map(value => <label key={value}><input type="radio" name="writing-exam-level" checked={examLevel === value} onChange={() => setExamLevel(value)} />{value === "all" ? t.all : value}</label>)}
      </fieldset>
      {loadState}
      {contentQuery.isSuccess && (examTasks.length === 0 ? <p role="status" className={styles.empty}>{e.empty}</p> : <div className={styles.cards}>{shownExam.map(item => <AppCard className={styles.card} key={item.id}>
        <PenLine size={24} aria-hidden="true" /><span className={styles.level}>{item.level}</span><FinishedBadge section="writing" id={item.id} />
        <p className={styles.meta}>{e.kinds[item.kind]}{item.format.exam !== "general" ? ` · ${e.format(item.format)}` : ""}</p>
        <h2 lang="en">{item.title}</h2>
        <p lang={content}>{localizedText(item.brief, content)}</p>
        <p className={styles.meta}>{item.phase === 1 ? e.phase1 : e.phase2} · {e.suggested(item.minutes)}</p>
        <button data-card-link type="button" className={styles.primary} aria-label={`${e.open}: ${item.title}`} onClick={() => setExamTask(item)}>{e.open}<ArrowRight size={17} aria-hidden="true" /></button>
      </AppCard>)}</div>)}
      <details className={styles.notice}><summary>ⓘ {e.examTitle}</summary><p>{e.examNotice}</p></details>
    </> : <>
    <fieldset className={styles.filters}><legend>{t.level}</legend>
      {(["all", ...levels] as const).map(value => <label key={value}><input type="radio" name="writing-level" checked={level === value} onChange={() => setLevel(value)} />{value === "all" ? t.all : value}</label>)}
    </fieldset>
    {loadState ?? (writingLessons.length === 0 ? <p role="status" className={styles.empty}>{locale === "vi" ? "Chưa có bài viết nào được xuất bản." : locale === "es" ? "Todavía no hay ejercicios publicados." : "No writing lessons have been published yet."}</p> : null)}
    {contentQuery.isSuccess && shown.length ? <div className={styles.cards}>{shown.map(item => <AppCard className={styles.card} key={item.id}>
      <PenLine size={24} aria-hidden="true" /><span className={styles.level}>{item.level}</span><FinishedBadge section="writing" id={item.id} />
      <h2>{localizedText(item.title, content)}</h2>
      <p>{localizedText(item.focus, content)}</p>
      <p className={styles.meta}>{t.tasks(item.tasks.length)} · {[...new Set(item.tasks.map(task => t.kinds[task.kind]))].join(" · ")}</p>
      <button data-card-link type="button" className={styles.primary} aria-label={`${t.start}: ${localizedText(item.title, content)}`} onClick={() => setLesson(item)}>{t.start}<ArrowRight size={17} aria-hidden="true" /></button>
    </AppCard>)}</div> : contentQuery.isSuccess ? <p className={styles.empty} role="status">{t.emptyLevel}</p> : null}
  {/* Notes sit after the lessons so the first card is on the first screen (UI-011). */}<details className={styles.notice}><summary>ⓘ {t.eyebrow}</summary><p>{t.notice}</p></details>
    </>}
  </section>;
}

type Attempt = { text: string; tiles: number[]; result?: CheckResult; skipped?: boolean };
const blank = (): Attempt => ({ text: "", tiles: [] });
/** Tiles are lower case so they do not give away the first word; the built sentence starts with a capital. */
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const answerOf = (task: WritingTask, attempt: Attempt) => task.kind === "order" ? capitalize(attempt.tiles.map(index => task.words[index]).join(" ")) : attempt.text;
const done = (attempt: Attempt) => attempt.skipped || attempt.result?.status === "correct" || attempt.result?.status === "incorrect";

function WritingSession({ lesson, onExit }: { lesson: WritingLesson; onExit: () => void }) {
  const { locale } = useLocale();
  const t = writingCopy[locale];
  const s = lessonStepsCopy[locale];
  const content = learningContentLocale(locale);
  const [tasks, setTasks] = useState<readonly WritingTask[]>(lesson.tasks);
  const [attempts, setAttempts] = useState<Attempt[]>(() => lesson.tasks.map(blank));
  const [finished, setFinished] = useState(false);
  const [emptyWarning, setEmptyWarning] = useState(false);
  const { index: current, go: goTo, reset, focusRef, first, last } = useStep(tasks.length);
  const feedbackRef = useRef<HTMLHeadingElement>(null);
  const resultsRef = useRef<HTMLHeadingElement>(null);
  const focusFeedback = useRef(false);
  const speech = useListeningSpeech();
  const task = tasks[current];
  const attempt = attempts[current];
  const checked = attempt.result && attempt.result.status !== "empty";

  useEffect(() => {
    if (!focusFeedback.current) return;
    focusFeedback.current = false;
    const heading = feedbackRef.current;
    heading?.focus({ preventScroll: true });
    heading?.closest("section")?.scrollIntoView?.({ block: "nearest", behavior: "instant" });
  });
  // Finishing marks the lesson (this browser) and earns the day's streak credit when signed in (PROGRESS-005).
  const creditHint = useLessonCompletion("writing", lesson.id, finished);
  useEffect(() => { if (finished) resultsRef.current?.focus(); }, [finished]);

  const update = (change: (current: Attempt) => Attempt) => setAttempts(list => list.map((item, index) => index === current ? change(item) : item));
  function go(index: number) { speech.stop(); setEmptyWarning(false); goTo(index); }
  function check() {
    const result = checkAnswer(answerOf(task, attempt), task.accepted);
    if (result.status === "empty") { setEmptyWarning(true); return; }
    setEmptyWarning(false); speech.stop(); focusFeedback.current = true;
    update(current => ({ ...current, result, skipped: false }));
  }
  function advance() {
    if (!last) return go(current + 1);
    speech.stop(); setFinished(true);
  }
  function retry(subset: readonly WritingTask[]) {
    setTasks(subset); setAttempts(subset.map(blank)); setFinished(false); reset();
  }

  const correctCount = attempts.filter(item => item.result?.status === "correct").length;
  const statusOf = (item: Attempt) => item.result?.status === "correct" ? "correct" : item.result?.status === "incorrect" ? "incorrect" : item.skipped ? "skipped" : "unanswered";

  return <section className={styles.session} aria-labelledby="writing-lesson-title" lang={locale}>
    <LessonBackBar><button className={styles.back} type="button" onClick={() => { speech.stop(); onExit(); }}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{t.back}</span></button></LessonBackBar>
    <header className={styles.sessionHeading}>
      <p className="eyebrow">{t.eyebrow} · {lesson.level}</p>
      <h1 id="writing-lesson-title">{localizedText(lesson.title, content)}</h1>
    </header>
    {finished ? <AppCard as="section" className={styles.results} aria-labelledby="writing-results-title">
      <h2 id="writing-results-title" ref={resultsRef} tabIndex={-1}>{t.summary}: {t.score(correctCount, tasks.length)}</h2>{creditHint}
      <p className={styles.hint}>{t.sessionNote}</p>
      <ol className={styles.resultList}>{tasks.map((item, index) => {
        const status = statusOf(attempts[index]);
        return <li key={item.id} data-status={status}>
          {status === "correct" ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}
          <span><strong>{s.question(index + 1)} · {t.kinds[item.kind]}</strong> — {t.statuses[status]}<br /><span lang="en">{item.accepted[0]}</span></span>
        </li>;
      })}</ol>
      <LessonActionBar label={s.actions} className={styles.actions}>
        <button type="button" className={styles.secondary} onClick={() => { speech.stop(); onExit(); }}>{t.back}</button>
        {correctCount < tasks.length
          ? <button type="button" className={styles.primary} data-action="primary" onClick={() => retry(tasks.filter((_, index) => attempts[index].result?.status !== "correct"))}><RotateCcw size={17} aria-hidden="true" />{t.retryMissed}</button>
          : <button type="button" className={styles.primary} data-action="primary" onClick={() => retry(lesson.tasks)}><RotateCcw size={17} aria-hidden="true" />{t.tryAgain}</button>}
      </LessonActionBar>
    </AppCard> : <>
      <StepNavigator count={tasks.length} current={current} answered={attempts.map(done)} onSelect={go} />
      <AppCard as="section" className={styles.task} aria-labelledby={`writing-task-${task.id}`}>
        <h2 className={styles.kind} id={`writing-task-${task.id}`} tabIndex={-1} ref={focusRef as React.RefObject<HTMLHeadingElement | null>}>{t.kinds[task.kind]}</h2>
        <p className={styles.hint}>{t.instructions[task.kind]}</p>
        <TaskInput task={task} attempt={attempt} locked={Boolean(checked)} onChange={update} speech={speech} invalid={emptyWarning} />
        {emptyWarning && <p className={styles.error} role="alert" id="writing-empty">{t.empty}</p>}
        {checked && attempt.result && attempt.result.status !== "empty" && <Feedback result={attempt.result} answer={answerOf(task, attempt)} headingRef={feedbackRef} />}
      </AppCard>
      <LessonActionBar label={s.actions} className={styles.actions}>
        <button type="button" className={styles.secondary} disabled={first} onClick={() => go(current - 1)}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{s.previous}</span></button>
        {checked ? <>
          {attempt.result?.status === "incorrect" && <button type="button" className={styles.secondary} onClick={() => update(current => ({ ...current, result: undefined }))}><RotateCcw size={17} aria-hidden="true" />{t.tryAgain}</button>}
          <button type="button" className={styles.primary} data-action="primary" onClick={advance}>{last ? t.finish : t.next}{!last && <ArrowRight size={17} aria-hidden="true" />}</button>
        </> : <>
          <button type="button" className={styles.secondary} onClick={() => { update(current => ({ ...current, skipped: true })); advance(); }}>{t.skip}</button>
          <button type="button" className={styles.primary} data-action="primary" onClick={check}><Check size={17} aria-hidden="true" />{t.check}</button>
        </>}
      </LessonActionBar>
    </>}
  </section>;
}

function TaskInput({ task, attempt, locked, invalid, onChange, speech }: {
  task: WritingTask; attempt: Attempt; locked: boolean; invalid: boolean;
  onChange: (change: (current: Attempt) => Attempt) => void; speech: ReturnType<typeof useListeningSpeech>;
}) {
  const { locale } = useLocale();
  const t = writingCopy[locale];
  const describedBy = invalid ? "writing-empty" : undefined;

  if (task.kind === "order") {
    const meaning = locale === "vi" ? task.meaning.vi : locale === "es" ? task.meaning.es : undefined;
    const used = new Set(attempt.tiles);
    return <div className={styles.order}>
      {meaning && <p className={styles.source}><span>{t.meaning}</span><span lang={locale}>{meaning}</span></p>}
      <div className={styles.built} role="group" aria-label={t.built} aria-describedby={describedBy}>
        <p className={styles.label}>{t.built}</p>
        {attempt.tiles.length ? <div className={styles.tileRow} lang="en">{attempt.tiles.map((index, position) => <button key={`${index}-${position}`} type="button" className={styles.tile} data-built=""
          disabled={locked} aria-label={t.removeWord(task.words[index])} onClick={() => onChange(current => ({ ...current, tiles: current.tiles.filter((_, at) => at !== position) }))}>{task.words[index]}</button>)}</div>
          : <p className={styles.placeholder}>{t.builtEmpty}</p>}
      </div>
      {!locked && <><div role="group" aria-label={t.tiles}>
        <p className={styles.label}>{t.tiles}</p>
        <div className={styles.tileRow} lang="en">{task.words.map((word, index) => <button key={index} type="button" className={styles.tile} disabled={used.has(index)}
          aria-label={t.addWord(word)} onClick={() => onChange(current => ({ ...current, tiles: [...current.tiles, index] }))}>{word}</button>)}</div>
      </div>
      <div className={styles.tools}>
        <button type="button" className={styles.secondary} disabled={!attempt.tiles.length} onClick={() => onChange(current => ({ ...current, tiles: current.tiles.slice(0, -1) }))}><Delete size={17} aria-hidden="true" />{t.undo}</button>
        <button type="button" className={styles.secondary} disabled={!attempt.tiles.length} onClick={() => onChange(current => ({ ...current, tiles: [] }))}>{t.clear}</button>
      </div></>}
    </div>;
  }

  const field = <label className={styles.field}><span className={styles.label}>{t.answer}</span>
    <textarea lang="en" rows={2} value={attempt.text} readOnly={locked} spellCheck={false} autoCapitalize="sentences" autoComplete="off" autoCorrect="off"
      aria-invalid={invalid || undefined} aria-describedby={describedBy} onChange={event => { const text = event.target.value; onChange(current => ({ ...current, text })); }} />
  </label>;

  if (task.kind === "translate") return <div className={styles.translate}>
    <p className={styles.source}><span>{t.source}</span><span lang="vi">{task.source}</span></p>
    {locale === "es" && <p className={styles.source}><span>{t.gloss}</span><span lang="es">{task.gloss.es}</span></p>}
    {field}
  </div>;

  const script = task.accepted[0];
  const busy = speech.state === "starting" || speech.state === "playing";
  return <div className={styles.dictation}>
    <div className={styles.tools}>
      {busy ? <button type="button" className={styles.secondary} onClick={speech.stop}><Square size={17} aria-hidden="true" />{t.stop}</button> : <>
        <button type="button" className={styles.secondary} onClick={() => speech.play(script, 0.9)}><Play size={17} aria-hidden="true" />{t.play}</button>
        <button type="button" className={styles.secondary} onClick={() => speech.play(script, 0.65)}><Turtle size={17} aria-hidden="true" />{t.playSlow}</button>
      </>}
      <span className={styles.hint} role="status">{busy ? t.playing : ""}</span>
    </div>
    {speech.error && <p className={styles.error} role="alert">{speech.error === "unsupported" ? t.speechUnavailable : t.speechFailed}</p>}
    {field}
  </div>;
}

function Feedback({ result, answer, headingRef }: { result: Exclude<CheckResult, { status: "empty" }>; answer: string; headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  const { locale } = useLocale();
  const t = writingCopy[locale];
  const right = result.status === "correct";
  return <section className={styles.feedback} data-result={result.status} aria-labelledby="writing-feedback-title">
    <h2 id="writing-feedback-title" ref={headingRef} tabIndex={-1}>{right ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}{right ? t.correct : t.incorrect}</h2>
    <dl>
      <div><dt>{t.yourAnswer}</dt><dd lang="en">{answer}</dd></div>
      <div><dt>{t.acceptedAnswer}</dt><dd lang="en">{result.accepted}</dd></div>
    </dl>
    {result.status === "incorrect" && result.issues.length > 0 && <div className={styles.issues}>
      <h3>{t.hints}</h3>
      <ul>{result.issues.slice(0, 3).map((issue, index) => <li key={index}>{t.issue(issue)}</li>)}</ul>
    </div>}
  </section>;
}
