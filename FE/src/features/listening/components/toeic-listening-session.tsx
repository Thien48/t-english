"use client";

import { localizedText } from "@/features/lesson-content";
import { OptionFeedbackText } from "@/components/option-feedback";
import { Emphasis } from "@/components/emphasis";
import { useLessonCompletion } from "@/components/use-lesson-completion";
import { useReportMisses } from "@/features/review/use-report-misses";
import { LessonBackBar } from "@/components/lesson-back-bar";
import { PathBackLink } from "@/components/path-back-link";
import { AppSelect } from "@/components/app-select";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Play, RotateCcw, Square, Volume2, X } from "lucide-react";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { StepNavigator, useStep } from "@/components/step-navigator";
import { useCompactLayout } from "@/components/use-compact-layout";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale } from "@/i18n/messages";
import { listeningCopy } from "@/i18n/listening";
import { listeningToeicCopy } from "@/i18n/listening-toeic";
import { listeningPhase2Copy } from "@/i18n/listening-phase2";
import { optionLetter } from "@/i18n/reading-toeic";
import { useScriptSpeech, type Segment } from "../use-script-speech";
import type { ToeicListeningSet } from "../toeic-listening";
import { ListeningGraphic } from "./listening-graphics";
import styles from "./listening-practice.module.css";

type Question = { id: string; prompt: string; options: readonly string[]; correctIndex: number; explanation: Record<string, string>; optionNotes?: (Record<string, string> | null)[] };

export function ToeicListeningSession({ set, onExit }: { set: ToeicListeningSet; onExit: () => void }) {
  const { locale } = useLocale(); const l = listeningCopy[locale]; const x = listeningToeicCopy[locale]; const p2 = listeningPhase2Copy[locale]; const content = learningContentLocale(locale);
  const speech = useScriptSpeech(); const [speed, setSpeed] = useState(1);
  const [answers, setAnswers] = useState<Record<string, number>>({}); const [submitted, setSubmitted] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null); const result = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  // Finishing the questions marks the lesson (this browser) and earns the day's streak credit when signed in (PROGRESS-005).
  const creditHint = useLessonCompletion("listening", set.id, submitted);
  useEffect(() => { if (submitted) result.current?.focus(); }, [submitted]);
  // Part 2 hides the spoken responses until checking; Parts 3–4 print the question and four options.
  const questions: Question[] = set.part === 2
    ? set.items.map((item, index) => ({ id: item.id, prompt: `${x.question} ${index + 1}`, options: item.responses, correctIndex: item.correctIndex, explanation: item.explanation, optionNotes: item.optionNotes }))
    : set.questions;
  useReportMisses("listening", set.id, questions, answers, submitted); // REVIEW-001: missed questions return in spaced review
  const answered = questions.filter(q => answers[q.id] !== undefined).length;
  const correct = questions.filter(q => answers[q.id] === q.correctIndex).length;
  const busy = speech.state === "starting" || speech.state === "playing";
  const speaker = (segment: Segment) => segment.speaker ? x[segment.speaker] : x.narrator;
  function play(id: string, segments: Segment[]) { if (!busy) speech.speak(id, segments, speed); }
  function part2Script(index: number): Segment[] {
    if (set.part !== 2) return [];
    const item = set.items[index];
    return [{ text: item.prompt, speaker: "woman" }, ...item.responses.map((text, i) => ({ text: `${"ABC"[i]}. ${text}`, speaker: "man" as const }))];
  }
  const playButton = (id: string, label: string, segments: Segment[]) => <div className={styles.playerActions}>
    <button className={styles.primary} type="button" disabled={busy} aria-label={label} onClick={() => play(id, segments)}>
      {speech.playing === id ? <Volume2 size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}{speech.playing === id ? l[speech.state === "starting" ? "starting" : "playing"] : label}
    </button>
    {speech.playing === id && <button type="button" onClick={speech.stop}><Square size={17} aria-hidden="true" />{l.stop}</button>}
  </div>;
  const lines = set.part === 2 ? [] : set.lines;
  const everyday = set.part !== 2 && set.style === "everyday";
  const step = useStep(questions.length); const s = lessonStepsCopy[locale]; const compact = useCompactLayout();
  const complete = answered === questions.length;
  // Parts 3–4 share one script: on phones its play control follows the learner in the action bar.
  const scriptPlayer = set.part !== 2 && compact ? <div className={styles.miniPlayer} role="region" aria-label={x.playScript}>
    <button type="button" disabled={busy} onClick={() => play(set.id, lines)}>{speech.playing === set.id ? <Volume2 size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}<span data-compact-hide="">{speech.playing === set.id ? l[speech.state === "starting" ? "starting" : "playing"] : x.playScript}</span></button>
    {speech.playing === set.id && <button type="button" onClick={speech.stop}><Square size={17} aria-hidden="true" /><span data-compact-hide="">{l.stop}</span></button>}
  </div> : null;
  function retry() { speech.stop(); setAnswers({}); setSubmitted(false); step.reset(); heading.current?.focus(); }
  return <section className={styles.panel} aria-labelledby="toeic-listening-title" lang={locale}>
    <LessonBackBar><button className={styles.back} type="button" onClick={() => { speech.stop(); onExit(); }}><ArrowLeft size={17} aria-hidden="true" />{l.back}</button><PathBackLink section="listening" id={set.id} /></LessonBackBar>
    <header className={styles.heading}><p className="eyebrow">{everyday ? x.everyday : x.toeic} · {set.level} · {everyday ? x[set.part === 4 ? "talk" : "conversation"] : x[`part${set.part}`]}</p><h1 id="toeic-listening-title" ref={heading} tabIndex={-1} lang="en">{set.title}</h1></header>
    <p className={styles.hint}>{set.part === 2 ? x.part2Hint : x.scriptHint}</p><p className={styles.hint}>{x.voice}</p>
    <div className={styles.toeicControls}>
      <label className={styles.speed}>{l.speed}<AppSelect value={speed} disabled={busy} onValueChange={value => setSpeed(Number(value))}><option value={0.75}>{l.slow} · 0.75×</option><option value={1}>{l.normal} · 1×</option></AppSelect></label>
      {set.part !== 2 && !compact && playButton(set.id, x.playScript, lines)}
    </div>
    {speech.error && <p role="alert" className={styles.error}>{l[speech.error]}</p>}
    {set.part !== 2 && set.graphic && <><p className={styles.hint}>{p2.graphicHint}</p><ListeningGraphic graphic={set.graphic} /></>}
    {!submitted && <form className={styles.questions} onSubmit={event => { event.preventDefault(); if (!submitted && complete) { speech.stop(); setSubmitted(true); } }}>
      <h2 className={compact ? styles.srOnly : undefined}>{l.quiz}</h2>
      <StepNavigator count={questions.length} current={step.index} onSelect={step.go} answered={questions.map(question => answers[question.id] !== undefined)} />
      {questions.map((question, index) => <fieldset className={styles.question} key={question.id} hidden={index !== step.index} tabIndex={-1} ref={index === step.index ? node => { step.focusRef.current = node; } : undefined}>
        <legend lang={set.part === 2 ? locale : "en"}>{set.part === 2 ? question.prompt : `${index + 1}. ${question.prompt}`}{set.part !== 2 && set.questions[index].kind && set.questions[index].kind !== "detail" && <span className={styles.kindTag} lang={locale}>{set.questions[index].kind === "graphic" ? p2.graphicQuestion : p2.impliedQuestion}</span>}</legend>
        {set.part === 2 && playButton(`${set.id}:${question.id}`, `${x.playItem} ${index + 1}`, part2Script(index))}
        {question.options.map((option, optionIndex) => <label key={optionIndex}>
          <input type="radio" name={`${set.id}-${question.id}`} checked={answers[question.id] === optionIndex} onChange={() => setAnswers(current => ({ ...current, [question.id]: optionIndex }))} />
          <span lang="en">{optionLetter(optionIndex)}{set.part === 2 ? "" : ` ${option}`}</span>
        </label>)}
      </fieldset>)}
      {!complete && <p className={styles.hint}>{l.answerAll}</p>}
      <LessonActionBar label={s.actions}>{scriptPlayer}
        <button type="button" disabled={step.first} onClick={() => step.go(step.index - 1)}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{s.previous}</span></button>
        {!complete && !step.last
          ? <button className={styles.primary} data-action="primary" type="button" onClick={() => step.go(step.index + 1)}>{s.next}<ArrowRight size={17} aria-hidden="true" /></button>
          : <button className={styles.primary} data-action="primary" type="submit" disabled={!complete}>{l.check}</button>}
      </LessonActionBar>
    </form>}
    {submitted && <section className={styles.results} aria-labelledby="toeic-listening-result">
      <h2 id="toeic-listening-result" ref={result} tabIndex={-1}>{l.result}: {correct}/{questions.length}</h2>{creditHint}
      {questions.map((question, index) => <article className={styles.review} key={question.id}>
        <h3 lang="en">{set.part === 2 ? `${index + 1}. ${set.items[index].prompt}` : `${index + 1}. ${question.prompt}`}</h3>
        <strong>{answers[question.id] === question.correctIndex ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}{answers[question.id] === question.correctIndex ? l.correct : l.incorrect}</strong>
        <p>{l.yourAnswer}: <span lang="en">{optionLetter(answers[question.id])} {question.options[answers[question.id]]}</span></p>
        <p>{l.answer}: <span lang="en">{optionLetter(question.correctIndex)} {question.options[question.correctIndex]}</span></p>
        <OptionFeedbackText item={{ answer: question.correctIndex, explanation: question.explanation, optionNotes: question.optionNotes }} chosen={answers[question.id]} render={text => <Emphasis text={localizedText(text, content)} />} lang={content} />
      </article>)}
      {lines.length > 0 && <details><summary>{x.transcriptAfter}</summary>{lines.map((line, index) => <p key={index}><strong lang={locale}>{speaker(line)}:</strong> <span lang="en">{line.text}</span></p>)}</details>}
      <LessonActionBar label={s.actions}><button className={styles.primary} data-action="primary" type="button" onClick={retry}><RotateCcw size={17} aria-hidden="true" />{l.retry}</button></LessonActionBar>
    </section>}
  </section>;
}
