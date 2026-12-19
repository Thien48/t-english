"use client";

import { localizedText } from "@/features/lesson-content";
import { OptionFeedbackText } from "@/components/option-feedback";
import { useLessonCompletion } from "@/components/use-lesson-completion";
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
import { listeningExamCopy } from "@/i18n/listening-exam";
import { optionLetter } from "@/i18n/reading-toeic";
import { useScriptSpeech, type Segment } from "../use-script-speech";
import { checkFormField, limitText, matchesExamAnswer, type DictationSet, type ExamListeningSet, type FormSet, type PhotoSet } from "../exam-listening-logic";
import { PhotoScene } from "./photo-scenes";
import styles from "./listening-practice.module.css";

type Props = { set: ExamListeningSet; onExit: () => void };

/** One session for the three LISTENING-009 item types that are not four-option TOEIC sets: dictation, photographs, forms. */
export function ExamListeningSession({ set, onExit }: Props) {
  const { locale } = useLocale(); const l = listeningCopy[locale]; const t = listeningToeicCopy[locale]; const x = listeningExamCopy[locale]; const content = learningContentLocale(locale);
  const speech = useScriptSpeech(); const [speed, setSpeed] = useState(1);
  const [texts, setTexts] = useState<Record<string, string>>({}); const [picks, setPicks] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null); const result = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  // Finishing marks the lesson in this browser and earns the day's streak credit when signed in; no answers are stored.
  const creditHint = useLessonCompletion("listening", set.id, submitted);
  useEffect(() => { if (submitted) result.current?.focus(); }, [submitted]);

  const count = set.kind === "form" ? set.fields.length : set.items.length;
  const ids = set.kind === "form" ? set.fields.map(field => field.id) : set.items.map(item => item.id);
  const answered = ids.map(id => set.kind === "photo" ? picks[id] !== undefined : (texts[id] ?? "").trim() !== "");
  const complete = answered.every(Boolean);
  const verdict = (id: string, index: number): boolean => {
    if (set.kind === "dictation") return matchesExamAnswer(texts[id] ?? "", set.items[index].accepted);
    if (set.kind === "photo") return picks[id] === set.items[index].correctIndex;
    return checkFormField(texts[id] ?? "", set.fields[index]) === "correct";
  };
  const correct = submitted ? ids.filter((id, index) => verdict(id, index)).length : 0;
  const busy = speech.state === "starting" || speech.state === "playing";
  const step = useStep(count); const s = lessonStepsCopy[locale]; const compact = useCompactLayout();
  const play = (id: string, segments: Segment[]) => { if (!busy) speech.speak(id, segments, speed); };
  const playLabel = (id: string) => speech.playing === id ? l[speech.state === "starting" ? "starting" : "playing"] : null;
  const playButton = (id: string, label: string, segments: Segment[]) => <div className={styles.playerActions}>
    <button className={styles.primary} type="button" disabled={busy} aria-label={label} onClick={() => play(id, segments)}>
      {speech.playing === id ? <Volume2 size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}{playLabel(id) ?? label}
    </button>
    {speech.playing === id && <button type="button" onClick={speech.stop}><Square size={17} aria-hidden="true" />{l.stop}</button>}
  </div>;
  const formLines = set.kind === "form" ? set.lines : [];
  // A conversation plays as one recording; on phones its control follows the learner in the action bar.
  const miniPlayer = set.kind === "form" && compact ? <div className={styles.miniPlayer} role="region" aria-label={x.playRecording}>
    <button type="button" disabled={busy} onClick={() => play(set.id, formLines)}>{speech.playing === set.id ? <Volume2 size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}<span data-compact-hide="">{playLabel(set.id) ?? x.playRecording}</span></button>
    {speech.playing === set.id && <button type="button" onClick={speech.stop}><Square size={17} aria-hidden="true" /><span data-compact-hide="">{l.stop}</span></button>}
  </div> : null;
  function retry() { speech.stop(); setTexts({}); setPicks({}); setSubmitted(false); step.reset(); heading.current?.focus(); }
  const speaker = (segment: Segment) => segment.speaker ? t[segment.speaker] : t.narrator;
  const kindLabel = set.kind === "dictation" ? x.dictation : set.kind === "photo" ? x.part1 : x.form;
  const hint = set.kind === "dictation" ? x.dictationHint : set.kind === "photo" ? x.photoHint : x.formHint;

  const question = (index: number) => {
    if (set.kind === "dictation") {
      const item = set.items[index]; const id = `${set.id}:${item.id}`;
      return <>
        <legend>{index + 1}. {localizedText(item.label, content)}</legend>
        {playButton(id, `${x.playItem} ${index + 1}`, [{ text: item.say }])}
        <label className={styles.fieldLine}><span className={styles.srOnly}>{x.typeHere}: {localizedText(item.label, content)}</span>
          <input type="text" autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={60} placeholder={x.typeHere} value={texts[item.id] ?? ""} onChange={event => setTexts(current => ({ ...current, [item.id]: event.target.value }))} />
        </label>
      </>;
    }
    if (set.kind === "photo") {
      const item = set.items[index]; const id = `${set.id}:${item.id}`;
      return <>
        <legend>{index + 1}. {x.photo}</legend>
        <PhotoScene scene={item.scene} label={`${x.sceneLabel} ${index + 1}`} />
        {playButton(id, `${x.playStatements} ${index + 1}`, item.statements.map((text, i) => ({ text: `${"ABCD"[i]}. ${text}`, speaker: "narrator" as const })))}
        {item.statements.map((_, optionIndex) => <label key={optionIndex}>
          <input type="radio" name={`${set.id}-${item.id}`} checked={picks[item.id] === optionIndex} onChange={() => setPicks(current => ({ ...current, [item.id]: optionIndex }))} />
          <span lang="en">{optionLetter(optionIndex)}</span>
        </label>)}
      </>;
    }
    const field = set.fields[index]; const limitId = `${set.id}-${field.id}-limit`;
    return <>
      <legend lang="en">{index + 1}. {field.label}</legend>
      <label className={styles.fieldLine} lang="en">
        {field.before && <span aria-hidden="true">{field.before}</span>}
        <input type="text" autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={60} aria-label={field.label} aria-describedby={limitId} value={texts[field.id] ?? ""} onChange={event => setTexts(current => ({ ...current, [field.id]: event.target.value }))} />
        {field.after && <span aria-hidden="true">{field.after}</span>}
      </label>
      <p id={limitId} className={styles.limit}>{x.limitLabel}: <span lang="en">{limitText(field.limit)}</span></p>
    </>;
  };

  return <section className={styles.panel} aria-labelledby="exam-listening-title" lang={locale}>
    <LessonBackBar><button className={styles.back} type="button" onClick={() => { speech.stop(); onExit(); }}><ArrowLeft size={17} aria-hidden="true" />{l.back}</button><PathBackLink section="listening" id={set.id} /></LessonBackBar>
    <header className={styles.heading}><p className="eyebrow">{x.starter} · {set.level} · {kindLabel}</p><h1 id="exam-listening-title" ref={heading} tabIndex={-1} lang="en">{set.title}</h1></header>
    <p className={styles.hint}>{hint}</p><p className={styles.hint}>{t.voice}</p>
    <div className={styles.toeicControls}>
      <label className={styles.speed}>{l.speed}<AppSelect value={speed} disabled={busy} onValueChange={value => setSpeed(Number(value))}><option value={0.75}>{l.slow} · 0.75×</option><option value={1}>{l.normal} · 1×</option></AppSelect></label>
      {set.kind === "form" && !compact && playButton(set.id, x.playRecording, formLines)}
    </div>
    {speech.error && <p role="alert" className={styles.error}>{l[speech.error]}</p>}
    {!submitted && <form className={styles.questions} onSubmit={event => { event.preventDefault(); if (complete) { speech.stop(); setSubmitted(true); } }}>
      <h2 className={compact ? styles.srOnly : undefined}>{l.quiz}</h2>
      <StepNavigator count={count} current={step.index} onSelect={step.go} answered={answered} />
      {ids.map((id, index) => <fieldset className={styles.question} key={id} hidden={index !== step.index} tabIndex={-1} ref={index === step.index ? node => { step.focusRef.current = node; } : undefined}>{question(index)}</fieldset>)}
      {!complete && <p className={styles.hint}>{l.answerAll}</p>}
      <LessonActionBar label={s.actions}>{miniPlayer}
        <button type="button" disabled={step.first} onClick={() => step.go(step.index - 1)}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{s.previous}</span></button>
        {!complete && !step.last
          ? <button className={styles.primary} data-action="primary" type="button" onClick={() => step.go(step.index + 1)}>{s.next}<ArrowRight size={17} aria-hidden="true" /></button>
          : <button className={styles.primary} data-action="primary" type="submit" disabled={!complete}>{l.check}</button>}
      </LessonActionBar>
    </form>}
    {submitted && <section className={styles.results} aria-labelledby="exam-listening-result">
      <h2 id="exam-listening-result" ref={result} tabIndex={-1}>{l.result}: {correct}/{count}</h2>{creditHint}
      {ids.map((id, index) => <Review key={id} set={set} index={index} ok={verdict(id, index)} text={texts[id] ?? ""} pick={picks[id]} />)}
      {set.kind === "form" && <details><summary>{t.transcriptAfter}</summary>{set.lines.map((line, index) => <p key={index}><strong lang={locale}>{speaker(line)}:</strong> <span lang="en">{line.text}</span></p>)}</details>}
      <LessonActionBar label={s.actions}><button className={styles.primary} data-action="primary" type="button" onClick={retry}><RotateCcw size={17} aria-hidden="true" />{l.retry}</button></LessonActionBar>
    </section>}
  </section>;
}

function Review({ set, index, ok, text, pick }: { set: DictationSet | PhotoSet | FormSet; index: number; ok: boolean; text: string; pick: number | undefined }) {
  const { locale } = useLocale(); const l = listeningCopy[locale]; const x = listeningExamCopy[locale]; const content = learningContentLocale(locale);
  const status = <strong>{ok ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}{ok ? l.correct : l.incorrect}</strong>;
  if (set.kind === "dictation") {
    const item = set.items[index];
    return <article className={styles.review}><h3>{index + 1}. {localizedText(item.label, content)}</h3>{status}
      <p>{x.yourAnswer}: <span lang="en">{text}</span></p><p>{x.accepted}: <span lang="en">{item.accepted.join(" / ")}</span></p><p>{x.spoken}: <span lang="en">“{item.say}”</span></p></article>;
  }
  if (set.kind === "photo") {
    const item = set.items[index];
    return <article className={styles.review}><h3>{index + 1}. {x.photo}</h3>{status}
      <p>{x.yourAnswer}: <span lang="en">{optionLetter(pick ?? -1)} {pick === undefined ? "" : item.statements[pick]}</span></p>
      <p>{l.answer}: <span lang="en">{optionLetter(item.correctIndex)} {item.statements[item.correctIndex]}</span></p>
      {pick !== undefined && <OptionFeedbackText lang={content} chosen={pick} render={text => localizedText(text, content)} item={{ answer: item.correctIndex, optionNotes: item.optionNotes }} />}
      <p>{x.sceneShows}: {localizedText(item.description, content)}</p></article>;
  }
  const field = set.fields[index]; const result = checkFormField(text, field);
  return <article className={styles.review}><h3 lang="en">{index + 1}. {field.label}</h3>{status}
    <p>{x.yourAnswer}: <span lang="en">{text}</span>{result === "over-limit" && <> — {x.overLimit}</>}</p>
    <p>{x.accepted}: <span lang="en">{field.accepted.join(" / ")}</span></p><p>{x.evidence}: <span lang="en">“{field.evidence}”</span></p></article>;
}
