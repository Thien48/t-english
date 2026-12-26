"use client";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Clock, Pencil, Trash2, X } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { LessonBackBar } from "@/components/lesson-back-bar";
import { PathBackLink } from "@/components/path-back-link";
import { StepNavigator, useStep } from "@/components/step-navigator";
import { useLessonCompletion } from "@/components/use-lesson-completion";
import { PhotoScene } from "@/features/listening/components/photo-scenes";
import { TableGraphicView } from "@/features/listening/components/listening-graphics";
import { clock, useCountdown } from "@/features/speaking/use-countdown";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale } from "@/i18n/messages";
import { localizedText } from "@/features/lesson-content";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import { writingCopy } from "@/i18n/writing";
import { writingExamCopy } from "@/i18n/writing-exam";
import { writingFeedbackCopy } from "@/i18n/writing-feedback";
import { openQuickDictionary } from "@/features/vocabulary/components/quick-dictionary-button";
import { WritingFeedback, writingFeedbackEnabled } from "./writing-feedback";
import { checkDraft, checkPictureSentence, countWords, criteria, type Chart, type DraftCheck, type ExamWritingTask, type LongTask, type PictureResult, type PictureTask, type SentenceIssue } from "./exam-writing";
import styles from "./writing-practice.module.css";

/** Words written before the model answer opens on its own (AC1/AC2: models appear after an attempt). */
const MODEL_AFTER_WORDS = 20;

export function ExamWritingSession({ task, onBack }: { task: ExamWritingTask; onBack: () => void }) {
  const { locale } = useLocale(); const e = writingExamCopy[locale]; const content = learningContentLocale(locale);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  return <section className={styles.session} aria-labelledby="exam-writing-title" lang={locale}>
    <LessonBackBar><button className={styles.back} type="button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{e.back}</span></button><PathBackLink section="writing" id={task.id} /></LessonBackBar>
    <header className={styles.sessionHeading}>
      <p className="eyebrow">{e.kinds[task.kind]} · {task.level}{task.format.exam !== "general" ? ` · ${e.format(task.format)}` : ""}</p>
      <h1 id="exam-writing-title" ref={heading} tabIndex={-1} lang="en">{task.title}</h1>
      <p className={styles.hint}>{e.instructions[task.kind]}</p>
      {content !== "en" && <p className={styles.hint} lang={content}>{localizedText(task.brief, content)}</p>}
    </header>
    <p className={styles.draftNote}>{task.kind === "picture" || !writingFeedbackEnabled() ? e.draftNote : writingFeedbackCopy[locale].draftNote}</p>
    <Timer minutes={task.minutes} />
    {task.kind === "picture" ? <PictureSession task={task} /> : <LongSession task={task} />}
  </section>;
}

/** An optional countdown: it never locks the answer, it only says when the exam time would be over. */
function Timer({ minutes }: { minutes: number }) {
  const e = writingExamCopy[useLocale().locale]; const countdown = useCountdown(); const [over, setOver] = useState(false);
  return <div className={styles.timerRow}>
    <span className={styles.hint}><Clock size={16} aria-hidden="true" /> {e.suggested(minutes)}</span>
    {countdown.running ? <>
      <span role="timer" aria-live="off" className={styles.timer}>{clock(countdown.remaining ?? 0)} {e.timeLeft}</span>
      <button type="button" className={styles.secondary} onClick={countdown.cancel}>{e.stopTimer}</button>
    </> : <button type="button" className={styles.secondary} onClick={() => { setOver(false); countdown.start(minutes * 60, () => setOver(true)); }}>{e.startTimer}</button>}
    <p role="status" className={styles.timerStatus}>{over ? e.timeUp : ""}</p>
  </div>;
}

// ---------------------------------------------------------------- TOEIC questions 1–5

type PictureAttempt = { text: string; result?: Extract<PictureResult, { status: "checked" }> };

function PictureSession({ task }: { task: PictureTask }) {
  const { locale } = useLocale(); const e = writingExamCopy[locale]; const w = writingCopy[locale]; const s = lessonStepsCopy[locale];
  const [attempts, setAttempts] = useState<PictureAttempt[]>(() => task.items.map(() => ({ text: "" })));
  const [empty, setEmpty] = useState(false);
  const { index: current, go, focusRef, first, last } = useStep(task.items.length);
  const item = task.items[current]; const attempt = attempts[current];
  const passed = attempts.filter(entry => entry.result?.pass).length;
  const creditHint = useLessonCompletion("writing", task.id, passed === task.items.length);
  const resultRef = useRef<HTMLHeadingElement>(null); const focusResult = useRef(false);
  useEffect(() => { if (focusResult.current) { focusResult.current = false; resultRef.current?.focus({ preventScroll: false }); } });
  const update = (change: Partial<PictureAttempt>) => setAttempts(list => list.map((entry, index) => index === current ? { ...entry, ...change } : entry));
  function check() {
    const result = checkPictureSentence(attempt.text, item.words);
    if (result.status === "empty") { setEmpty(true); return; }
    setEmpty(false); focusResult.current = true; update({ result });
  }
  const inputId = useId();
  return <>
    <StepNavigator count={task.items.length} current={current} answered={attempts.map(entry => Boolean(entry.result?.pass))} onSelect={index => { setEmpty(false); go(index); }} />
    <p className={styles.hint} role="status">{e.pictureScore(passed, task.items.length)}</p>
    <AppCard as="section" className={styles.task} aria-labelledby={`picture-${item.id}`}>
      <h2 className={styles.kind} id={`picture-${item.id}`} tabIndex={-1} ref={focusRef as React.RefObject<HTMLHeadingElement | null>}>{e.picture(current + 1, task.items.length)}</h2>
      <figure className={styles.picture}><PhotoScene scene={item.scene} label={item.alt} /><figcaption lang="en">{item.alt}</figcaption></figure>
      <p className={styles.label} id={`${inputId}-given`}>{e.given}</p>
      <p className={styles.given} lang="en">{item.words.map(word => <span key={word}>{word}</span>)}</p>
      <label className={styles.field}><span className={styles.label}>{e.answer}</span>
        <textarea id={inputId} lang="en" rows={2} value={attempt.text} readOnly={Boolean(attempt.result)} spellCheck={false} autoComplete="off" autoCorrect="off" aria-describedby={`${inputId}-given${empty ? " picture-empty" : ""}`} aria-invalid={empty || undefined}
          onChange={event => { setEmpty(false); update({ text: event.target.value }); }} /></label>
      {empty && <p className={styles.error} role="alert" id="picture-empty">{e.writeFirst}</p>}
      {attempt.result && <PictureFeedback result={attempt.result} words={item.words} models={item.models} headingRef={resultRef} />}
      {passed === task.items.length && creditHint}
    </AppCard>
    <LessonActionBar label={s.actions} className={styles.actions}>
      <button type="button" className={styles.secondary} disabled={first} onClick={() => { setEmpty(false); go(current - 1); }}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{e.previous}</span></button>
      {attempt.result ? <>
        <button type="button" className={last ? styles.primary : styles.secondary} data-action={last ? "primary" : undefined} onClick={() => update({ result: undefined })}><Pencil size={17} aria-hidden="true" />{e.tryAgain}</button>
        {!last && <button type="button" className={styles.primary} data-action="primary" onClick={() => go(current + 1)}>{e.next}<ArrowRight size={17} aria-hidden="true" /></button>}
      </> : <button type="button" className={styles.primary} data-action="primary" onClick={check}><Check size={17} aria-hidden="true" />{w.check}</button>}
    </LessonActionBar>
  </>;
}

function PictureFeedback({ result, words, models, headingRef }: { result: Extract<PictureResult, { status: "checked" }>; words: readonly [string, string]; models: string[]; headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  const { locale } = useLocale(); const e = writingExamCopy[locale]; const w = writingCopy[locale];
  const line = (ok: boolean, text: string, key: string) => <li key={key} data-ok={ok ? "" : undefined}>{ok ? <Check size={16} aria-hidden="true" /> : <X size={16} aria-hidden="true" />}<span>{text}</span></li>;
  return <section className={styles.feedback} data-result={result.pass ? "correct" : "incorrect"} aria-labelledby="picture-feedback-title">
    <h2 id="picture-feedback-title" ref={headingRef} tabIndex={-1}>{result.pass ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}{result.pass ? e.pass : e.fail}</h2>
    <ul className={styles.checkLines}>
      {words.map((word, index) => line(result.found[index], result.found[index] ? e.usedWord(word) : e.missingWord(word), word))}
      {line(result.oneSentence, result.oneSentence ? e.oneSentence : e.notOneSentence, "one")}
    </ul>
    {result.issues.length > 0 && <div className={styles.issues}><h3>{w.hints}</h3><ul>{result.issues.map((issue, index) => <li key={index}>{issueText(issue, locale)}</li>)}</ul></div>}
    <div className={styles.issues}><h3>{e.modelSentences}</h3><ul lang="en">{models.map(model => <li key={model}>{model}</li>)}</ul></div>
  </section>;
}

function issueText(issue: SentenceIssue, locale: keyof typeof writingCopy) {
  if (issue.kind === "capital" || issue.kind === "end-mark" || issue.kind === "lowercase-i") return writingExamCopy[locale].mechanics(issue);
  return writingCopy[locale].issue(issue);
}

// ---------------------------------------------------------------- messages, emails, letters, reports and essays

function LongSession({ task }: { task: LongTask }) {
  const { locale } = useLocale(); const e = writingExamCopy[locale];
  const [text, setText] = useState("");
  const [plan, setPlan] = useState<string[]>(() => e.fields[task.kind].map(() => ""));
  const [checks, setChecks] = useState<DraftCheck[] | null>(null);
  const [ticked, setTicked] = useState<Set<string>>(() => new Set());
  const [forceModel, setForceModel] = useState(false);
  const [notice, setNotice] = useState("");
  const [reviewing, setReviewing] = useState(false);
  // A new key drops the feedback, which quotes the draft, and cancels a request that is still running.
  const [draftNumber, setDraftNumber] = useState(0);
  const words = countWords(text);
  const lines = checklistLines(task, locale);
  const complete = words >= task.minWords && (!task.maxWords || words <= task.maxWords) && lines.every(line => ticked.has(line.id));
  const creditHint = useLessonCompletion("writing", task.id, complete);
  const modelOpen = forceModel || words >= MODEL_AFTER_WORDS;
  const answerId = useId();
  const answerRef = useRef<HTMLTextAreaElement>(null);
  const wasReviewing = useRef(false);
  useEffect(() => {
    if (wasReviewing.current && !reviewing) answerRef.current?.focus();
    wasReviewing.current = reviewing;
  }, [reviewing]);

  function deleteDraft() {
    setText(""); setPlan(e.fields[task.kind].map(() => "")); setChecks(null); setTicked(new Set()); setForceModel(false); setReviewing(false); setDraftNumber(n => n + 1); setNotice(e.draftDeleted);
  }
  const reached = words >= task.minWords && (!task.maxWords || words <= task.maxWords);
  return <>
    <AppCard as="section" className={styles.task} aria-labelledby="exam-task-title">
      <h2 className={styles.kind} id="exam-task-title">{e.task}</h2>
      <div className={styles.prompt} lang="en">
        {task.email && <IncomingEmailView email={task.email} />}
        {task.prompt.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        {task.kind === "letter" && <ul>{task.points.map(point => <li key={point}>{point.charAt(0).toLowerCase() + point.slice(1)}</li>)}</ul>}
      </div>
      {task.chart && <ChartView chart={task.chart} />}
      <p className={styles.hint}>{e.target(task.minWords, task.maxWords)}</p>
    </AppCard>

    <details className={styles.planner}>
      <summary>{e.planner}</summary>
      <p className={styles.hint}>{e.plannerNote}</p>
      {e.fields[task.kind].map((field, index) => <label key={field.label} className={styles.field}><span className={styles.label}>{field.label}</span><span className={styles.hint}>{field.hint}</span>
        <textarea rows={2} value={plan[index]} onChange={event => { const value = event.target.value; setPlan(list => list.map((item, at) => at === index ? value : item)); }} /></label>)}
    </details>

    <AppCard as="section" className={styles.task} aria-labelledby={`${answerId}-title`}>
      <h2 className={styles.kind} id={`${answerId}-title`}>{e.answer}</h2>
      {!reviewing && <label className={styles.field}><span className={styles.visuallyHidden}>{e.answer}</span>
        <textarea ref={answerRef} className={styles.longAnswer} lang="en" rows={12} value={text} spellCheck={false} autoComplete="off" autoCorrect="off" aria-describedby={`${answerId}-count`}
          onChange={event => { setText(event.target.value); setNotice(""); }} /></label>}
      <p id={`${answerId}-count`} className={styles.wordCount} data-reached={reached ? "" : undefined}>{reached ? <Check size={16} aria-hidden="true" /> : null}{e.wordStatus(words, task.minWords, task.maxWords)}</p>
      <div className={styles.tools}>
        <button type="button" className={styles.secondary} onClick={() => setChecks(checkDraft(text, task))}><Check size={17} aria-hidden="true" />{e.checkDraft}</button>
        <button type="button" className={styles.secondary} disabled={!text && plan.every(item => !item)} onClick={deleteDraft}><Trash2 size={17} aria-hidden="true" />{e.deleteDraft}</button>
      </div>
      {writingFeedbackEnabled() && <WritingFeedback key={draftNumber} draft={text} onDraftChange={setText} level={task.level} reviewing={reviewing} onReviewChange={setReviewing}
        onLookUp={word => openQuickDictionary(document.activeElement instanceof HTMLElement ? document.activeElement : null, word)} />}
      <p role="status" className={styles.hint}>{notice}</p>
      {checks && <div className={styles.issues} role="region" aria-label={e.draftChecks}>
        <h3>{e.draftChecks}</h3>
        {!text.trim() ? <p className={styles.hint}>{e.writeFirst}</p> : checks.length ? <ul>{checks.map(check => <li key={check.kind}>{e.draftCheck(check)}</li>)}</ul> : <p className={styles.hint}>{e.noDraftIssues}</p>}
      </div>}
    </AppCard>

    <AppCard as="section" className={styles.task} aria-labelledby="exam-checklist-title">
      <h2 className={styles.kind} id="exam-checklist-title">{e.checklist}</h2>
      <p className={styles.hint}>{e.checklistNote} {e.criteriaNote}</p>
      {criteria.map(criterion => <fieldset key={criterion} className={styles.checklist}>
        <legend>{e.criteria[criterion]}</legend>
        {lines.filter(line => line.criterion === criterion).map(line => <label key={line.id}>
          <input type="checkbox" checked={ticked.has(line.id)} onChange={event => { const on = event.target.checked; setTicked(current => { const next = new Set(current); if (on) next.add(line.id); else next.delete(line.id); return next; }); }} />
          {line.point ? <span>{e.covers("")}<span lang="en">{line.point}</span></span> : <span lang={line.english ? "en" : undefined}>{line.text}</span>}
        </label>)}
      </fieldset>)}
      <p className={styles.hint} role="status">{e.checklistDone(lines.filter(line => ticked.has(line.id)).length, lines.length)}</p>
      {creditHint}
    </AppCard>

    <AppCard as="section" className={styles.task} aria-labelledby="exam-model-title">
      <h2 className={styles.kind} id="exam-model-title">{e.model}</h2>
      {modelOpen ? <details className={styles.model}><summary>{e.showModel}</summary>
        <p className={styles.hint}>{e.modelNote}</p>
        <div lang="en">{task.model.map((paragraph, index) => <p key={index}>{paragraph.split("\n").flatMap((part, at) => at ? [<br key={at} />, part] : [part])}</p>)}</div>
        <p className={styles.hint}>{e.words(countWords(task.model.join(" ")))}</p>
      </details> : <div className={styles.tools}><p className={styles.hint}>{e.modelAfter}</p><button type="button" className={styles.secondary} onClick={() => setForceModel(true)}>{e.showAnyway}</button></div>}
    </AppCard>
  </>;
}

/** `point` is an English task point inside a localized line; it is rendered with lang="en". */
type ChecklistLine = { id: string; criterion: (typeof criteria)[number]; text: string; english: boolean; point?: string };
export function checklistLines(task: LongTask, locale: keyof typeof writingExamCopy): ChecklistLine[] {
  const e = writingExamCopy[locale];
  return [
    ...task.points.map((point, index) => ({ id: `point-${index}`, criterion: "task" as const, text: e.covers(point), english: false, point })),
    { id: "task-kind", criterion: "task" as const, text: e.taskCheck[task.kind], english: false },
    ...(["coherence", "lexical", "grammar"] as const).flatMap(criterion => e.checks[criterion].map((text, index) => ({ id: `${criterion}-${index}`, criterion, text, english: false }))),
  ];
}

function IncomingEmailView({ email }: { email: NonNullable<LongTask["email"]> }) {
  const e = writingExamCopy[useLocale().locale];
  return <div className={styles.email}>
    <dl><div><dt>{e.from}</dt><dd>{email.from}</dd></div><div><dt>{e.to}</dt><dd>{email.to}</dd></div><div><dt>{e.subject}</dt><dd>{email.subject}</dd></div></dl>
    {email.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
  </div>;
}

/** Academic Task 1 graphics: a bar chart (SVG plus a table as its text version), a table, or a process drawn as numbered steps. */
export function ChartView({ chart }: { chart: Chart }) {
  const e = writingExamCopy[useLocale().locale];
  if (chart.kind === "table") return <TableGraphicView graphic={chart} />;
  if (chart.kind === "process") return <figure className={styles.process}>
    <figcaption lang="en">{chart.caption}</figcaption>
    <ol lang="en">{chart.steps.map((step, index) => <li key={index}><span className={styles.stepNumber} aria-hidden="true">{index + 1}</span><span><span className={styles.visuallyHidden}>{e.step(index + 1)}: </span>{step}</span></li>)}</ol>
  </figure>;
  const max = Math.max(...chart.series.flatMap(series => series.values));
  const tick = max > 50 ? 20 : 10; const top = Math.ceil(max / tick) * tick || tick;
  const groupWidth = 300 / chart.categories.length; const barWidth = Math.min(26, (groupWidth - 16) / chart.series.length);
  const colors = ["#2f6b8f", "#c46b2d", "#4b8a5a"];
  const y = (value: number) => 170 - (value / top) * 150;
  return <figure className={styles.chart}>
    <figcaption lang="en">{chart.caption}</figcaption>
    <svg viewBox="0 0 340 222" role="img" aria-label={`${chart.caption}. ${e.chartText}.`} lang="en">
      <rect width="340" height="222" fill="#fbfaf6" />
      {Array.from({ length: top / tick + 1 }, (_, i) => i * tick).map(value => <g key={value}><line x1="34" x2="334" y1={y(value)} y2={y(value)} stroke="#d5d2c8" strokeWidth="1" /><text x="30" y={y(value) + 4} fontSize="10" textAnchor="end" fill="#3e4a52">{value}{chart.unit}</text></g>)}
      {chart.categories.map((category, index) => {
        const x0 = 34 + index * groupWidth + (groupWidth - barWidth * chart.series.length) / 2;
        return <g key={category}>
          {chart.series.map((series, s) => <g key={series.name}>
            <rect x={x0 + s * barWidth} y={y(series.values[index])} width={barWidth - 2} height={170 - y(series.values[index])} fill={colors[s % colors.length]} />
            <text x={x0 + s * barWidth + (barWidth - 2) / 2} y={y(series.values[index]) - 3} fontSize="9" textAnchor="middle" fill="#1f2a30">{series.values[index]}</text>
          </g>)}
          <text x={34 + index * groupWidth + groupWidth / 2} y="186" fontSize="11" textAnchor="middle" fill="#1f2a30">{category}</text>
        </g>;
      })}
      {chart.series.map((series, s) => <g key={series.name} transform={`translate(${44 + s * 70} 212)`}><rect width="10" height="10" y="-8" fill={colors[s % colors.length]} /><text x="14" fontSize="10" fill="#1f2a30">{series.name}</text></g>)}
    </svg>
    <details className={styles.chartText}><summary>{e.chartText}</summary>
      <TableGraphicView graphic={{ kind: "table", caption: chart.caption, headers: ["", ...chart.series.map(series => series.name)], rows: chart.categories.map((category, index) => [category, ...chart.series.map(series => `${series.values[index]}${chart.unit}`)]) }} />
    </details>
  </figure>;
}
