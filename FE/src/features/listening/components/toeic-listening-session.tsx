"use client";

import { LessonBackBar } from "@/components/lesson-back-bar";
import { AppSelect } from "@/components/app-select";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Play, RotateCcw, Square, Volume2, X } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale } from "@/i18n/messages";
import { listeningCopy } from "@/i18n/listening";
import { listeningToeicCopy } from "@/i18n/listening-toeic";
import { optionLetter } from "@/i18n/reading-toeic";
import { useScriptSpeech, type Segment } from "../use-script-speech";
import type { ToeicListeningSet } from "../toeic-listening";
import styles from "./listening-practice.module.css";

type Question = { id: string; prompt: string; options: readonly string[]; correctIndex: number; explanation: Record<string, string> };

export function ToeicListeningSession({ set, onExit }: { set: ToeicListeningSet; onExit: () => void }) {
  const { locale } = useLocale(); const l = listeningCopy[locale]; const x = listeningToeicCopy[locale]; const content = learningContentLocale(locale);
  const speech = useScriptSpeech(); const [speed, setSpeed] = useState(1);
  const [answers, setAnswers] = useState<Record<string, number>>({}); const [submitted, setSubmitted] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null); const result = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => { if (submitted) result.current?.focus(); }, [submitted]);
  // Part 2 hides the spoken responses until checking; Parts 3–4 print the question and four options.
  const questions: Question[] = set.part === 2
    ? set.items.map((item, index) => ({ id: item.id, prompt: `${x.question} ${index + 1}`, options: item.responses, correctIndex: item.correctIndex, explanation: item.explanation }))
    : set.questions;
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
  return <section className={styles.panel} aria-labelledby="toeic-listening-title" lang={locale}>
    <LessonBackBar><button className={styles.back} type="button" onClick={() => { speech.stop(); onExit(); }}><ArrowLeft size={17} aria-hidden="true" />{l.back}</button></LessonBackBar>
    <header className={styles.heading}><p className="eyebrow">{x.toeic} · {set.level} · {x[`part${set.part}`]}</p><h1 id="toeic-listening-title" ref={heading} tabIndex={-1} lang="en">{set.title}</h1></header>
    <p className={styles.hint}>{set.part === 2 ? x.part2Hint : x.scriptHint}</p><p className={styles.hint}>{x.voice}</p>
    <label className={styles.speed}>{l.speed}<AppSelect value={speed} disabled={busy} onValueChange={value => setSpeed(Number(value))}><option value={0.75}>{l.slow} · 0.75×</option><option value={1}>{l.normal} · 1×</option></AppSelect></label>
    {set.part !== 2 && playButton(set.id, x.playScript, lines)}
    {speech.error && <p role="alert" className={styles.error}>{l[speech.error]}</p>}
    <form className={styles.questions} onSubmit={event => { event.preventDefault(); if (!submitted && answered === questions.length) { speech.stop(); setSubmitted(true); } }}>
      <h2>{l.quiz}</h2><p className={styles.hint} aria-live="polite">{l.answered}: {answered}/{questions.length}</p>
      {questions.map((question, index) => <fieldset className={styles.question} key={question.id} disabled={submitted}>
        <legend lang={set.part === 2 ? locale : "en"}>{set.part === 2 ? question.prompt : `${index + 1}. ${question.prompt}`}</legend>
        {set.part === 2 && playButton(`${set.id}:${question.id}`, `${x.playItem} ${index + 1}`, part2Script(index))}
        {question.options.map((option, optionIndex) => <label key={optionIndex}>
          <input type="radio" name={`${set.id}-${question.id}`} checked={answers[question.id] === optionIndex} onChange={() => setAnswers(current => ({ ...current, [question.id]: optionIndex }))} />
          <span lang="en">{optionLetter(optionIndex)}{set.part === 2 && !submitted ? "" : ` ${option}`}</span>
        </label>)}
      </fieldset>)}
      {!submitted && <><p className={styles.hint}>{l.answerAll}</p><button className={styles.primary} type="submit" disabled={answered !== questions.length}>{l.check}</button></>}
    </form>
    {submitted && <section className={styles.results} aria-labelledby="toeic-listening-result">
      <h2 id="toeic-listening-result" ref={result} tabIndex={-1}>{l.result}: {correct}/{questions.length}</h2>
      {questions.map((question, index) => <article className={styles.review} key={question.id}>
        <h3 lang="en">{set.part === 2 ? `${index + 1}. ${set.items[index].prompt}` : `${index + 1}. ${question.prompt}`}</h3>
        <strong>{answers[question.id] === question.correctIndex ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}{answers[question.id] === question.correctIndex ? l.correct : l.incorrect}</strong>
        <p>{l.yourAnswer}: <span lang="en">{optionLetter(answers[question.id])} {question.options[answers[question.id]]}</span></p>
        <p>{l.answer}: <span lang="en">{optionLetter(question.correctIndex)} {question.options[question.correctIndex]}</span></p>
        <p>{question.explanation[content]}</p>
      </article>)}
      {lines.length > 0 && <details><summary>{x.transcriptAfter}</summary>{lines.map((line, index) => <p key={index}><strong lang={locale}>{speaker(line)}:</strong> <span lang="en">{line.text}</span></p>)}</details>}
      <button className={styles.primary} type="button" onClick={() => { speech.stop(); setAnswers({}); setSubmitted(false); heading.current?.focus(); }}><RotateCcw size={17} aria-hidden="true" />{l.retry}</button>
    </section>}
  </section>;
}
