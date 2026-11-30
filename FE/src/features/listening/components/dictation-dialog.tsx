"use client";

import { AppSelect } from "@/components/app-select";
import { useEffect, useId, useRef, useState } from "react";
import { Play, RotateCcw, Square, X } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { dictationCopy } from "@/i18n/dictation";
import { listeningCopy } from "@/i18n/listening";
import { matchesDictation, normalizeDictation } from "../dictation-logic";
import { audioCue } from "../audio-logic";
import type { ListeningLesson } from "../catalog";
import { useListeningAudio } from "../use-listening-audio";
import { listeningAudioCopy } from "@/i18n/listening-audio";
import styles from "./dictation-dialog.module.css";

type Exercise = { sentence: string; clip: string };
export function DictationDialog({ lesson, onClose }: { lesson: ListeningLesson; onClose: () => void }) {
  const { locale } = useLocale(); const t = dictationCopy[locale];
  const id = useId(); const dialog = useRef<HTMLDialogElement>(null); const close = useRef<HTMLButtonElement>(null); const result = useRef<HTMLHeadingElement>(null);
  const [completed, setCompleted] = useState<boolean[]>([]); const [round, setRound] = useState(0);
  const exercises: Exercise[] = (lesson.dictationSentences ?? []).map(sentence => ({ sentence, clip: sentence }));
  const done = completed.length === exercises.length;
  useEffect(() => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const node = dialog.current; const overflow = document.body.style.overflow;
    node?.showModal(); close.current?.focus(); document.body.style.overflow = "hidden";
    return () => { node?.close(); document.body.style.overflow = overflow; if (trigger?.isConnected) trigger.focus(); };
  }, []);
  useEffect(() => { if (done) result.current?.focus(); }, [done]);
  return <dialog ref={dialog} className={styles.dialog} aria-labelledby={id} aria-describedby={`${id}-session`} lang={locale} onCancel={event => { event.preventDefault(); onClose(); }}>
    <header><div><h2 id={id}>{t.title}</h2><p lang="en">{lesson.title}</p></div><button ref={close} type="button" aria-label={t.close} onClick={onClose}><X size={20} aria-hidden="true" /></button></header>
    <div className={styles.body}><p className={styles.hint} id={`${id}-session`}>{t.session}</p>
    {!done ? <DictationSentence lesson={lesson} key={`${round}:${completed.length}`} exercise={exercises[completed.length]} index={completed.length} total={exercises.length} onNext={assisted => setCompleted(current => [...current, assisted])} /> : <section className={styles.result}>
      <h3 ref={result} tabIndex={-1}>{t.complete}</h3><p>{t.independent}: <strong>{completed.filter(assisted => !assisted).length}/{exercises.length}</strong></p><p>{t.supported}: <strong>{completed.filter(Boolean).length}/{exercises.length}</strong></p>
      <button className={styles.primary} type="button" onClick={() => { setCompleted([]); setRound(value => value + 1); }}><RotateCcw size={17} aria-hidden="true" />{t.restart}</button>
    </section>}</div>
  </dialog>;
}

function DictationSentence({ lesson, exercise, index, total, onNext }: { lesson: ListeningLesson; exercise: Exercise; index: number; total: number; onNext: (assisted: boolean) => void }) {
  const { sentence } = exercise;
  const { locale } = useLocale(); const t = dictationCopy[locale]; const l = listeningCopy[locale]; const id = useId();
  const [answer, setAnswer] = useState(""); const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(null); const [revealed, setRevealed] = useState(false); const [speed, setSpeed] = useState(0.75);
  const input = useRef<HTMLTextAreaElement>(null); const next = useRef<HTMLButtonElement>(null); const submitted = useRef(false); const audioRef = useRef<HTMLAudioElement>(null); const speech = useListeningAudio(audioRef);
  const busy = speech.state === "starting" || speech.state === "playing"; const finished = revealed || feedback === "correct";
  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => { if (finished) next.current?.focus(); }, [finished]);
  return <>
    <p className={styles.count}>{t.sentence} {index + 1}/{total}</p><p>{t.instruction}</p>
    <audio ref={audioRef} src={lesson.audio.src} preload="metadata" /><div className={styles.player}>
      <label htmlFor={`${id}-speed`}>{l.speed}</label><AppSelect id={`${id}-speed`} value={speed} disabled={busy} onValueChange={value => setSpeed(Number(value))}><option value={0.75}>{l.slow} · 0.75×</option><option value={1}>{l.normal} · 1×</option></AppSelect>
      <button type="button" disabled={busy} onClick={() => speech.play(audioCue(lesson, exercise.clip).start, audioCue(lesson, exercise.clip).end, speed)}><Play size={17} aria-hidden="true" />{busy ? l[speech.state] : l.play}</button>{busy && <button type="button" onClick={speech.stop}><Square size={17} aria-hidden="true" />{l.stop}</button>}
    </div>
    <p className={styles.hint}>{listeningAudioCopy[locale].note}</p>{speech.error && <p role="alert">{l[speech.error]}</p>}
    <form onSubmit={event => { event.preventDefault(); if (finished || !normalizeDictation(answer)) return; speech.stop(); setFeedback(matchesDictation(answer, sentence) ? "correct" : "incorrect"); }}>
      <label htmlFor={`${id}-answer`}>{t.input}</label><textarea ref={input} id={`${id}-answer`} value={answer} maxLength={500} readOnly={finished} lang="en" spellCheck={false} autoComplete="off" autoCapitalize="off" aria-describedby={`${id}-rules`} onChange={event => { setAnswer(event.target.value.slice(0, 500)); setFeedback(null); }} />
      <p id={`${id}-rules`} className={styles.hint}>{t.rules}</p>
      {feedback && <p role="status" className={styles.feedback}>{t[feedback]}</p>}
      {!finished && <div className={styles.actions}><button className={styles.primary} type="submit" disabled={!normalizeDictation(answer)}>{t.check}</button><button type="button" onClick={() => { speech.stop(); setRevealed(true); setFeedback(null); }}>{t.reveal}</button></div>}
    </form>
    {finished && <><div className={styles.reference}><h3>{t.reference}</h3><p lang="en">{sentence}</p>{revealed && <p>{t.assisted}</p>}</div><button className={styles.primary} ref={next} type="button" onClick={() => { if (submitted.current) return; submitted.current = true; speech.stop(); onNext(revealed); }}>{index === total - 1 ? t.finish : t.next}</button></>}
  </>;
}
