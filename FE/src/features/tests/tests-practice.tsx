"use client";

import { localizedText } from "@/features/lesson-content";
import Link from "next/link";
import { OptionFeedbackText } from "@/components/option-feedback";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ClipboardCheck, Pause, Play, Timer, Volume2, VolumeX, X } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { Emphasis } from "@/components/emphasis";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { LessonBackBar } from "@/components/lesson-back-bar";
import { StepNavigator, useStep } from "@/components/step-navigator";
import { useGuest } from "@/features/guest/guest-context";
import { useScriptSpeech } from "@/features/listening/use-script-speech";
import { viGrammarTerms } from "@/features/grammar/glossary";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale, type LearningContentLocale } from "@/i18n/messages";
import { testsCopy } from "@/i18n/tests";
import {
  CHECKPOINT, READINESS, addWrong, autoSubmitsAtZero, canPause, checkpointRange, checkpointUnits, clockText, groupLog, isAnswered, isCorrect, mockSections, optionLabel, readiness, scoreTest, stemText, submitsWithoutConfirmation,
  suggestFor, tick, timerWarning, type Answers, type LogEntry, type MockFormat, type Mode, type Review, type SectionId, type TestQuestion,
} from "./test-logic";
import { useLessonParam } from "@/components/use-lesson-param";
import { recordMockResult } from "./mock-result";
import { FULL_MINUTES, fullVariants, type FullVariant } from "./full-ielts";
import { TOEIC_FULL_MINUTES } from "./full-toeic";
import { PhotoScene } from "@/features/listening/components/photo-scenes";
import styles from "./tests-practice.module.css";

type Config = { kind: "checkpoint"; unit: number } | { kind: "mock"; format: MockFormat; mode: Mode; sections: SectionId[] } | { kind: "full"; exam: "ielts" | "toeic"; variant: FullVariant; mode: Mode; sections: SectionId[] };
type Section = { id: SectionId | "checkpoint"; minutes: number | null; questions: TestQuestion[] };
type Session = { config: Config; sections: Section[] };
type Tab = "checkpoints" | "mock" | "full" | "log";

/** TEST-001: checkpoints, timed mock sections and a session error log. The question banks are loaded when a test starts. */
export function TestsPractice() {
  const { locale } = useLocale();
  const t = testsCopy[locale];
  const [tab, setTab] = useState<Tab>("checkpoints");
  const [format, setFormat] = useState<MockFormat>("toeic");
  const [mode, setMode] = useState<Mode>("practice");
  const [sections, setSections] = useState<"both" | SectionId>("both");
  const [variant, setVariant] = useState<FullVariant>("academic");
  const [fullExam, setFullExam] = useState<"ielts" | "toeic">("ielts");
  const [log, setLog] = useState<LogEntry[]>([]);
  const [session, setSession] = useState<Session | null>(null);
  const [outcome, setOutcome] = useState<{ session: Session; answers: Answers; timedOut: boolean } | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "failed">("idle");
  const heading = useRef<HTMLHeadingElement>(null);

  async function start(config: Config) {
    setState("loading");
    try {
      let built: Section[];
      if (config.kind === "full" && config.exam === "toeic") {
        const { buildToeicFullSection } = await import("./full-toeic");
        built = await Promise.all(config.sections.map(async id => ({ id, minutes: TOEIC_FULL_MINUTES[id], questions: await buildToeicFullSection(id) })));
      } else if (config.kind === "full") {
        const { buildFullSection } = await import("./full-ielts");
        built = await Promise.all(config.sections.map(async id => ({ id, minutes: FULL_MINUTES[id], questions: await buildFullSection(config.variant, id) })));
      } else {
      const banks = await import("./test-banks");
      built = config.kind === "checkpoint"
        ? [{ id: "checkpoint", minutes: null, questions: await banks.buildCheckpoint(config.unit) }]
        : config.sections.map(id => ({ id, minutes: mockSections[config.format].find(item => item.id === id)!.minutes, questions: banks.buildMockSection(config.format, id) }));
      }
      if (built.some(section => !section.questions.length)) throw new Error("empty test");
      setOutcome(null); setSession({ config, sections: built }); setState("idle");
    } catch { setState("failed"); }
  }
  // COURSE-003: the course's unit 28 opens the mock tab with its focus (?mock=toeic|ielts).
  useLessonParam(value => { if (value !== "toeic" && value !== "ielts") return false; setTab("mock"); setFormat(value); return true; }, "mock");
  // TEST-002: the course's test-stage units open the full test with the learner's variant (?full=academic|general_training).
  // COURSE-004: the TOEIC track's full-test units open it with ?full=toeic.
  useLessonParam(value => {
    if (value === "toeic") { setTab("full"); setFullExam("toeic"); return true; }
    if (!fullVariants.includes(value as FullVariant)) return false; setTab("full"); setFullExam("ielts"); setVariant(value as FullVariant); return true;
  }, "full");
  const back = () => { setSession(null); setOutcome(null); requestAnimationFrame(() => heading.current?.focus()); };

  if (session) return <TestRun key={session.sections[0].questions[0].id} session={session} mode={session.config.kind === "checkpoint" ? "practice" : session.config.mode}
    onFinish={(answers, timedOut) => {
      // A full mock (both sections) is remembered for this page view so the course can word its recommendation (COURSE-003).
      if (session.config.kind === "mock" && session.sections.length === 2) { const score = scoreTest(session.sections.flatMap(section => section.questions), answers); recordMockResult({ format: session.config.format, correct: score.correct, total: score.total, readiness: readiness(score.correct, score.total) }); }
      setOutcome({ session, answers, timedOut }); setSession(null);
    }} onQuit={back} />;
  if (outcome) return <TestResults session={outcome.session} answers={outcome.answers} timedOut={outcome.timedOut} log={log} setLog={setLog} onAgain={() => start(outcome.session.config)} onBack={back} />;

  return <section className={styles.panel} aria-labelledby="tests-title" lang={locale}>
    <header className={styles.heading}>
      <p className="eyebrow">{t.eyebrow}</p>
      <h1 id="tests-title" ref={heading} tabIndex={-1}>{t.title}</h1>
      <p>{t.description}</p>
    </header>
    <div className={styles.tabs} role="group" aria-label={t.tabsLabel}>
      {(["checkpoints", "mock", "full", "log"] as const).map(value => <button key={value} type="button" aria-pressed={tab === value} onClick={() => setTab(value)}>{t.tabs[value]}{value === "log" && log.length > 0 ? ` (${log.length})` : ""}</button>)}
    </div>
    {state === "loading" && <p role="status" className={styles.muted}>{t.loading}</p>}
    {state === "failed" && <p role="alert" className={styles.muted}>{t.loadFailed}</p>}

    {tab === "checkpoints" && <>
      <p className={styles.muted}>{t.checkpoints.intro}</p>
      <ol className={styles.cards}>{checkpointUnits.map(unit => { const [from, to] = checkpointRange(unit); return <li key={unit}>
        <AppCard className={styles.card}>
          <h2>{t.checkpoints.unit(unit)}</h2>
          <p className={styles.muted}>{t.checkpoints.covers(from, to)} · {t.checkpoints.composition(CHECKPOINT.grammar, CHECKPOINT.vocabulary)} · {t.checkpoints.untimed}</p>
          <button data-card-link type="button" className={styles.primary} disabled={state === "loading"} aria-label={`${t.checkpoints.start}: ${t.checkpoints.unit(unit)}`} onClick={() => start({ kind: "checkpoint", unit })}>{t.checkpoints.start}<ArrowRight size={17} aria-hidden="true" /></button>
        </AppCard>
      </li>; })}</ol>
    </>}

    {tab === "mock" && <AppCard as="section" className={styles.block} aria-labelledby="mock-title">
      <h2 id="mock-title">{t.tabs.mock}</h2>
      <p className={styles.muted}>{t.mock.intro}</p>
      <fieldset className={styles.filters}><legend>{t.mock.format}</legend>
        {(["toeic", "ielts"] as const).map(value => <label key={value}><input type="radio" name="mock-format" checked={format === value} onChange={() => setFormat(value)} />{t.mock.formats[value]}</label>)}
      </fieldset>
      <fieldset className={styles.filters}><legend>{t.mock.mode}</legend>
        {(["practice", "exam"] as const).map(value => <label key={value}><input type="radio" name="mock-mode" checked={mode === value} onChange={() => setMode(value)} />{t.mock.modes[value]}</label>)}
      </fieldset>
      <p className={styles.muted}>{t.mock.modeHelp[mode]}</p>
      <fieldset className={styles.filters}><legend>{t.mock.section}</legend>
        {(["both", "listening", "reading"] as const).map(value => <label key={value}><input type="radio" name="mock-section" checked={sections === value} onChange={() => setSections(value)} />{t.mock.sections[value]}</label>)}
      </fieldset>
      <p className={styles.muted}>{mockSections[format].filter(item => sections === "both" || item.id === sections).map(item => `${t.result.skills[item.id]}: ${t.mock.minutes(item.minutes)}`).join(" · ")}. {t.mock.shortForm}</p>
      <p className={styles.muted}>{t.mock.thresholds(Math.round(READINESS.approachingFrom * 100), Math.round(READINESS.readyFrom * 100))}</p>
      <p className={styles.muted}>{t.mock.noPrediction}</p>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} disabled={state === "loading"} onClick={() => start({ kind: "mock", format, mode, sections: sections === "both" ? ["listening", "reading"] : [sections] })}>{t.mock.start}<ArrowRight size={17} aria-hidden="true" /></button>
      </div>
    </AppCard>}

    {tab === "full" && <AppCard as="section" className={styles.block} aria-labelledby="full-title">
      <h2 id="full-title">{t.tabs.full}</h2>
      <fieldset className={styles.filters}><legend>{t.full.exam}</legend>
        {(["ielts", "toeic"] as const).map(value => <label key={value}><input type="radio" name="full-exam" checked={fullExam === value} onChange={() => setFullExam(value)} />{t.mock.formats[value]}</label>)}
      </fieldset>
      <p className={styles.muted}>{fullExam === "toeic" ? t.full.toeic.intro : t.full.intro}</p>
      {fullExam === "ielts" && <fieldset className={styles.filters}><legend>{t.full.variant}</legend>
        {fullVariants.map(value => <label key={value}><input type="radio" name="full-variant" checked={variant === value} onChange={() => setVariant(value)} />{t.full.variants[value]}</label>)}
      </fieldset>}
      <fieldset className={styles.filters}><legend>{t.mock.mode}</legend>
        {(["practice", "exam"] as const).map(value => <label key={value}><input type="radio" name="full-mode" checked={mode === value} onChange={() => setMode(value)} />{t.mock.modes[value]}</label>)}
      </fieldset>
      <p className={styles.muted}>{t.mock.modeHelp[mode]}</p>
      <fieldset className={styles.filters}><legend>{t.mock.section}</legend>
        {(["both", "listening", "reading"] as const).map(value => <label key={value}><input type="radio" name="full-section" checked={sections === value} onChange={() => setSections(value)} />{t.mock.sections[value]}</label>)}
      </fieldset>
      <p className={styles.muted}>{fullExam === "toeic" ? `${t.full.toeic.timing(TOEIC_FULL_MINUTES.listening, TOEIC_FULL_MINUTES.reading)} ${t.full.toeic.composition}` : `${t.full.timing(FULL_MINUTES.listening, FULL_MINUTES.reading)} ${t.full.composition}`}</p>
      {fullExam !== "toeic" && <p className={styles.muted}>{t.full.shortReading}</p>}
      <p className={styles.muted}>{t.full.audioNote}</p>
      <p className={styles.muted}>{t.mock.thresholds(Math.round(READINESS.approachingFrom * 100), Math.round(READINESS.readyFrom * 100))}</p>
      <p className={styles.muted}>{fullExam === "toeic" ? t.full.toeic.noScore : t.full.noBand}</p>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} disabled={state === "loading"} onClick={() => start({ kind: "full", exam: fullExam, variant, mode, sections: sections === "both" ? ["listening", "reading"] : [sections] })}>{t.full.start}<ArrowRight size={17} aria-hidden="true" /></button>
      </div>
    </AppCard>}

    {tab === "log" && <ErrorLog log={log} setLog={setLog} />}
    <p className={styles.attribution}>{t.attribution}</p>
  </section>;
}

const reviewHref = (base: string, review: Review) => `${base}/${review.section}${review.param ? `?${review.section === "grammar" ? "point" : "unit"}=${encodeURIComponent(review.param)}` : ""}`;

function ReviewLink({ review }: { review: Review }) {
  const { locale } = useLocale();
  const guest = useGuest();
  return <Link href={reviewHref(guest ? "/guest" : "/home", review)} prefetch={false}>{testsCopy[locale].result.links[review.section]}<ArrowRight size={16} aria-hidden="true" /></Link>;
}

function TestRun({ session, mode, onFinish, onQuit }: { session: Session; mode: Mode; onFinish: (answers: Answers, timedOut: boolean) => void; onQuit: () => void }) {
  const { locale } = useLocale();
  const t = testsCopy[locale];
  const s = lessonStepsCopy[locale];
  const [sectionIndex, setSectionIndex] = useState(0);
  const section = session.sections[sectionIndex];
  const questions = section.questions;
  const [answers, setAnswers] = useState<Answers>({});
  const [confirming, setConfirming] = useState(false);
  const [showTranscript, setShowTranscript] = useState<string | null>(null);
  const { index, go, focusRef, first, last } = useStep(questions.length);
  const question = questions[index];
  const speech = useScriptSpeech();
  const total = section.minutes === null ? 0 : section.minutes * 60;
  const [remaining, setRemaining] = useState(total);
  const [paused, setPaused] = useState(false);
  const [expired, setExpired] = useState(false);
  const live = useRef<{ remaining: number; paused: boolean; answers: Answers; submit: (timedOut?: boolean) => void }>({ remaining: total, paused: false, answers, submit: () => {} });

  const finishSection = (finalAnswers: Answers, timedOut: boolean) => {
    speech.stop();
    if (sectionIndex < session.sections.length - 1) {
      const nextTotal = (session.sections[sectionIndex + 1].minutes ?? 0) * 60;
      setSectionIndex(sectionIndex + 1); go(0); setConfirming(false); setExpired(false); setPaused(false); setRemaining(nextTotal);
      live.current = { ...live.current, remaining: nextTotal, paused: false };
    } else onFinish(finalAnswers, timedOut);
  };
  const submit = (timedOut = false) => finishSection(live.current.answers, timedOut);
  useEffect(() => { live.current.answers = answers; live.current.submit = submit; });
  useEffect(() => { live.current.paused = paused; }, [paused]);

  // One clock per timed section. The callback owns every state change, so nothing is set from an effect body.
  useEffect(() => {
    if (!total) return;
    const timer = setInterval(() => {
      const next = tick(live.current.remaining, live.current.paused);
      if (next === live.current.remaining) return;
      live.current.remaining = next; setRemaining(next);
      if (next === 0) {
        clearInterval(timer);
        if (autoSubmitsAtZero(mode)) live.current.submit(true); else setExpired(true);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [sectionIndex, total, mode]);

  const answer = (value: number | string) => setAnswers(current => ({ ...current, [question.id]: value }));
  // A shared recording keeps playing while the learner moves between the questions of its part.
  const move = (to: number) => { if (questions[to]?.audioKey === undefined || questions[to].audioKey !== question.audioKey) speech.stop(); setConfirming(false); go(to); };
  const unanswered = questions.filter(item => !isAnswered(answers[item.id])).length;
  const finish = () => { if (submitsWithoutConfirmation(mode)) submit(); else setConfirming(true); };
  const warning = total && !expired ? timerWarning(remaining, total) : null;
  const sectionName = section.id === "checkpoint" ? "" : t.result.skills[section.id];
  const transcript = question.audio?.map(segment => `${segment.speaker ? `${segment.speaker}: ` : ""}${segment.text}`) ?? [];
  const audioKey = question.audioKey ?? question.id;
  const playing = speech.playing === audioKey;
  const content = learningContentLocale(locale);
  const stem = stemText(question, content);

  return <section className={styles.session} aria-labelledby="test-run-title" lang={locale}>
    <LessonBackBar><button className={styles.secondary} type="button" onClick={() => { speech.stop(); onQuit(); }}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{t.run.quit}</span></button></LessonBackBar>
    <header className={styles.sessionHeading}>
      <p className="eyebrow">{session.config.kind === "checkpoint" ? t.checkpoints.unit(session.config.unit) : session.config.kind === "full" ? `${session.config.exam === "toeic" ? t.full.toeic.eyebrow : t.full.eyebrow(t.full.variants[session.config.variant])} · ${t.mock.modes[session.config.mode]}` : `${t.mock.formats[session.config.format]} · ${t.mock.modes[session.config.mode]}`}</p>
      <h1 id="test-run-title" tabIndex={-1} ref={focusRef as React.RefObject<HTMLHeadingElement | null>}>{section.id === "checkpoint" ? t.run.question(index + 1, questions.length) : `${t.run.section(sectionIndex + 1, session.sections.length, sectionName)} · ${t.run.question(index + 1, questions.length)}`}</h1>
    </header>
    {total > 0 && <div className={styles.bar}>
      <p className={styles.timer}><Timer size={20} aria-hidden="true" /><span className="sr-only">{t.run.timer}: </span><span>{clockText(remaining)}</span></p>
      {canPause(mode) && !expired && <button type="button" className={styles.secondary} aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}{paused ? t.run.resume : t.run.pause}</button>}
    </div>}
    <div role="status" aria-live="polite">
      {paused && <p className={styles.notice}>{t.run.paused}</p>}
      {warning && !paused && <p className={styles.notice}>{t.run.warnings[warning]}</p>}
      {expired && <p className={styles.notice}>{t.run.timeUpPractice}</p>}
    </div>
    <StepNavigator count={questions.length} current={index} answered={questions.map(item => isAnswered(answers[item.id]))} onSelect={move} />
    <AppCard as="section" className={styles.block} aria-labelledby="test-question">
      <h2 id="test-question" className="sr-only">{t.run.question(index + 1, questions.length)}</h2>
      {question.scene && <PhotoScene scene={question.scene} label={t.full.toeic.photo(index + 1)} className={styles.photo} />}
      {question.context && <div className={styles.passage} lang="en"><p className={styles.label}>{t.run.passage}</p>{question.context.map((paragraph, at) => <p key={at}>{paragraph}</p>)}</div>}
      {question.audio && <div className={styles.links}>
        <button type="button" className={styles.secondary} aria-pressed={playing} onClick={() => playing ? speech.stop() : speech.speak(audioKey, question.audio!, 0.9)}>
          {playing ? <VolumeX size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}{playing ? t.run.stop : t.run.play}
        </button>
        <button type="button" className={styles.secondary} aria-expanded={showTranscript === audioKey} onClick={() => setShowTranscript(value => value === audioKey ? null : audioKey)}>{showTranscript === audioKey ? t.run.hideTranscript : t.run.showTranscript}</button>
      </div>}
      {speech.error && <p role="alert" className={styles.muted}>{speech.error === "unsupported" ? t.run.audioUnsupported : t.run.audioFailed}</p>}
      {question.audio && showTranscript === audioKey && <div className={styles.transcript} lang="en"><p className={styles.label}>{t.run.transcript}</p>{transcript.map((line, at) => <span key={at}>{line}</span>)}</div>}
      {question.instruction && <p className={styles.label}>{question.instruction[content]}</p>}
      <p className={styles.prompt} lang={stem.lang}>{stem.text}</p>
      {question.kind === "choice" ? <fieldset className={styles.options}>
        <legend className={styles.label}>{t.run.options}</legend>
        {question.options!.map((_, at) => { const option = optionLabel(question, at, content); return <label key={`${question.id}-${at}`} data-chosen={answers[question.id] === at ? "" : undefined}>
          <input type="radio" name={`test-${question.id}`} checked={answers[question.id] === at} onChange={() => answer(at)} /><span lang={option.lang}>{option.text}</span>
        </label>; })}
      </fieldset> : <label className={styles.field}><span className={styles.label}>{t.run.answer}</span>
        <input type="text" lang="en" value={typeof answers[question.id] === "string" ? answers[question.id] as string : ""} spellCheck={false} autoCapitalize="none" autoComplete="off" autoCorrect="off"
          aria-describedby={question.limit ? "test-limit" : undefined} onChange={event => answer(event.target.value)} />
        {question.limit && <span id="test-limit" className={styles.muted}>{t.run.wordLimit(question.limit.words, question.limit.number)}</span>}
      </label>}
    </AppCard>
    {confirming && <AppCard as="section" className={styles.block} aria-labelledby="test-confirm">
      <h2 id="test-confirm">{t.run.confirmTitle}</h2>
      <p>{t.run.unanswered(unanswered)}</p>
      <div className={styles.actions}>
        <button type="button" className={styles.secondary} onClick={() => setConfirming(false)}>{t.run.keepWorking}</button>
        <button type="button" className={styles.primary} onClick={() => submit()}><Check size={17} aria-hidden="true" />{sectionIndex < session.sections.length - 1 ? t.run.nextSection(t.result.skills[session.sections[sectionIndex + 1].id as SectionId]) : t.run.confirmSubmit}</button>
      </div>
    </AppCard>}
    <LessonActionBar label={s.actions} className={styles.actions}>
      <button type="button" className={styles.secondary} disabled={first} onClick={() => move(index - 1)}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{t.run.previous}</span></button>
      <button type="button" className={last ? styles.primary : styles.secondary} data-action={last ? "primary" : undefined} onClick={finish}><ClipboardCheck size={17} aria-hidden="true" />{t.run.finish}</button>
      {!last && <button type="button" className={styles.primary} data-action="primary" onClick={() => move(index + 1)}>{t.run.next}<ArrowRight size={17} aria-hidden="true" /></button>}
    </LessonActionBar>
  </section>;
}

function AnswerText({ question, answer }: { question: TestQuestion; answer: number | string | undefined }) {
  const { locale } = useLocale();
  if (!isAnswered(answer)) return <>{testsCopy[locale].result.blank}</>;
  if (question.kind !== "choice") return <span lang="en">{String(answer)}</span>;
  const option = optionLabel(question, answer as number, learningContentLocale(locale));
  return <span lang={option.lang}>{option.text}</span>;
}

function QuestionReview({ question, answer, log, setLog }: { question: TestQuestion; answer: number | string | undefined; log?: readonly LogEntry[]; setLog?: (next: LogEntry[]) => void }) {
  const { locale } = useLocale();
  const t = testsCopy[locale];
  const content = learningContentLocale(locale);
  const logged = log?.some(entry => entry.question.id === question.id);
  const expected = question.kind === "choice" ? optionLabel(question, question.answer!, content) : { text: question.accepted![0], lang: "en" };
  const stem = stemText(question, content);
  return <li className={styles.review}>
    <p className={styles.label}>{t.result.skills[question.skill]} · {question.type[content]}</p>
    <p lang={stem.lang}>{stem.text}</p>
    <p className={styles.wrong}><X size={16} aria-hidden="true" /> {t.result.your}: <AnswerText question={question} answer={answer} /></p>
    <p className={styles.right}><Check size={16} aria-hidden="true" /> {t.result.correct}: <span lang={expected.lang}>{expected.text}</span></p>
    {question.kind === "choice" && typeof answer === "number"
      ? <div className={styles.optionFeedback}><OptionFeedbackText<Partial<Record<LearningContentLocale, string>>> item={{ answer: question.answer!, explanation: question.explanation, optionNotes: question.optionNotes }} chosen={answer} lang={content}
        render={text => <Emphasis text={localizedText(text, content)} english={content === "vi"} terms={content === "vi" ? viGrammarTerms : undefined} />} /></div>
      : question.explanation && <p>{t.result.explanation}: <Emphasis text={question.explanation[content]} english={content === "vi"} terms={content === "vi" ? viGrammarTerms : undefined} /></p>}
    {question.evidence && <p>{t.result.evidence}: <span lang="en">“{question.evidence}”</span></p>}
    <div className={styles.links}>
      <ReviewLink review={question.review} />
      {setLog && log && <button type="button" className={styles.secondary} disabled={logged} onClick={() => setLog(addWrong(log, [question], answer === undefined ? {} : { [question.id]: answer }, log.length))}>{logged ? t.result.inLog : t.result.addToLog}</button>}
    </div>
  </li>;
}

function TestResults({ session, answers, timedOut, log, setLog, onAgain, onBack }: { session: Session; answers: Answers; timedOut: boolean; log: LogEntry[]; setLog: (next: LogEntry[]) => void; onAgain: () => void; onBack: () => void }) {
  const { locale } = useLocale();
  const t = testsCopy[locale];
  const guest = useGuest();
  const questions = session.sections.flatMap(section => section.questions);
  const score = scoreTest(questions, answers);
  const wrong = questions.filter(question => !isCorrect(question, answers[question.id]));
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);
  const checkpoint = session.config.kind === "checkpoint";
  const suggestion = checkpoint ? suggestFor(questions, answers) : null;
  const label = !checkpoint ? readiness(score.correct, score.total) : null;
  const allLogged = wrong.every(question => log.some(entry => entry.question.id === question.id));
  const [self, setSelf] = useState<{ speaking?: number; writing?: number }>({});
  const base = guest ? "/guest" : "/home";

  return <section className={styles.session} aria-labelledby="test-result-title" lang={locale}>
    <LessonBackBar><button className={styles.secondary} type="button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{t.result.back}</span></button></LessonBackBar>
    <AppCard as="section" className={styles.block}>
      <h1 id="test-result-title" ref={title} tabIndex={-1}>{t.result.title}</h1>
      {timedOut && <p className={styles.notice} role="status">{t.run.timeUpExam}</p>}
      <p className={styles.score}>{t.result.score(score.correct, score.total)}</p>
      <h2>{t.result.byPart}</h2>
      <ul className={styles.partList}>{score.byPart.map(part => <li key={part.part}><span>{t.parts[part.part]}</span><strong>{t.result.partScore(part.correct, part.total)}</strong></li>)}</ul>
      {label && <><h2>{t.result.readinessTitle}</h2><p className={styles.badge}>{t.result.readiness[label]}</p><p className={styles.muted}>{t.result.readinessNote}</p><p className={styles.muted}>{t.mock.thresholds(Math.round(READINESS.approachingFrom * 100), Math.round(READINESS.readyFrom * 100))}</p></>}
      {suggestion && <><h2>{t.result.suggestionTitle}</h2>
        {suggestion.kind === "continue" ? <p>{t.result.suggestionContinue}</p> : <><p>{t.result.suggestionReview}</p>
          <ul className={styles.stack}>{suggestion.units.map(entry => <li key={entry.unit}>{t.result.unit(entry.unit, entry.wrong)} · <Link href={`${base}/unit-words?unit=${entry.unit}`} prefetch={false}>{t.result.links["unit-words"]}</Link></li>)}</ul></>}
        <p className={styles.muted}>{t.result.suggestionNote}</p></>}
    </AppCard>
    {session.config.kind === "mock" && <AppCard as="section" className={styles.block} aria-labelledby="self-title">
      <h2 id="self-title">{t.selfAssess.title}</h2>
      <p className={styles.muted}>{t.selfAssess.intro}</p>
      {(["speaking", "writing"] as const).map(skill => <fieldset key={skill} className={styles.filters}><legend>{t.selfAssess[skill]}</legend>
        {t.selfAssess.levels.map((level, at) => <label key={level}><input type="radio" name={`self-${skill}`} checked={self[skill] === at} onChange={() => setSelf(value => ({ ...value, [skill]: at }))} />{level}</label>)}
      </fieldset>)}
    </AppCard>}
    <AppCard as="section" className={styles.block} aria-labelledby="review-title">
      <h2 id="review-title">{t.result.reviewTitle}</h2>
      {wrong.length === 0 ? <p>{t.result.allCorrect}</p> : <>
        <div className={styles.actions}><button type="button" className={styles.secondary} disabled={allLogged} onClick={() => setLog(addWrong(log, questions, answers, log.length))}>{allLogged ? t.result.allLogged : t.result.addAll}</button></div>
        <ol className={styles.stack}>{wrong.map(question => <QuestionReview key={question.id} question={question} answer={answers[question.id]} log={log} setLog={setLog} />)}</ol></>}
    </AppCard>
    <div className={styles.actions}>
      <button type="button" className={styles.secondary} onClick={onBack}>{t.result.back}</button>
      <button type="button" className={styles.primary} onClick={onAgain}>{t.result.again}</button>
    </div>
  </section>;
}

function ErrorLog({ log, setLog }: { log: LogEntry[]; setLog: (next: LogEntry[]) => void }) {
  const { locale } = useLocale();
  const t = testsCopy[locale];
  const content = learningContentLocale(locale);
  const [by, setBy] = useState<"type" | "point">("type");
  const groups = groupLog(log, by);
  return <AppCard as="section" className={styles.block} aria-labelledby="log-title">
    <h2 id="log-title">{t.log.title}</h2>
    <p className={styles.muted}>{t.log.intro} {t.log.sessionOnly}</p>
    {log.length === 0 ? <p role="status">{t.log.empty}</p> : <>
      <fieldset className={styles.filters}><legend>{t.log.groupBy}</legend>
        {(["type", "point"] as const).map(value => <label key={value}><input type="radio" name="log-group" checked={by === value} onChange={() => setBy(value)} />{value === "type" ? t.log.byType : t.log.byPoint}</label>)}
      </fieldset>
      {groups.map(group => <section key={group.key} aria-label={group.label[content]}>
        <h3>{group.label[content]} · {t.log.count(group.entries.length)}</h3>
        <ul className={styles.stack}>{group.entries.map(entry => <QuestionLogRow key={entry.question.id} entry={entry} onRemove={() => setLog(log.filter(item => item.question.id !== entry.question.id))} />)}</ul>
      </section>)}
      <div className={styles.actions}><button type="button" className={styles.secondary} onClick={() => setLog([])}>{t.log.clear}</button></div></>}
  </AppCard>;
}

function QuestionLogRow({ entry, onRemove }: { entry: LogEntry; onRemove: () => void }) {
  const { locale } = useLocale();
  const t = testsCopy[locale];
  const content = learningContentLocale(locale);
  const { question } = entry;
  const expected = question.kind === "choice" ? optionLabel(question, question.answer!, content) : { text: question.accepted![0], lang: "en" };
  const stem = stemText(question, content);
  return <li className={styles.review}>
    <p lang={stem.lang}>{stem.text}</p>
    <p className={styles.right}>{t.result.correct}: <span lang={expected.lang}>{expected.text}</span></p>
    <div className={styles.links}><ReviewLink review={entry.question.review} /><button type="button" className={styles.secondary} onClick={onRemove}>{t.log.remove}</button></div>
  </li>;
}
