"use client";

import { AppSelect } from "@/components/app-select";
import { useEffect, useId, useRef, useState } from "react";
import { Mic, Play, RotateCcw, Square, X, Check } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { shadowingCopy } from "@/i18n/shadowing";
import { speakingCopy } from "@/i18n/speaking";
import { listeningCopy } from "@/i18n/listening";
import { listeningAudioCopy } from "@/i18n/listening-audio";
import { dictationSentences } from "../dictation";
import { audioCue, type ListeningLesson } from "../catalog";
import { useListeningAudio } from "../use-listening-audio";
import { useSpeakingRecorder } from "@/features/speaking/use-speaking-recorder";
import styles from "./dictation-dialog.module.css";

export type ShadowingRating = "needsWork" | "near" | "good";
const ratings: ShadowingRating[] = ["needsWork", "near", "good"];

export function ShadowingDialog({ lesson, onClose }: { lesson: ListeningLesson; onClose: () => void }) {
  const { locale } = useLocale(); const t = shadowingCopy[locale];
  const id = useId(); const dialog = useRef<HTMLDialogElement>(null); const close = useRef<HTMLButtonElement>(null); const result = useRef<HTMLHeadingElement>(null);
  const [rated, setRated] = useState<ShadowingRating[]>([]); const [round, setRound] = useState(0);
  const sentences = dictationSentences[lesson.id]; const done = rated.length === sentences.length;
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
    {!done ? <ShadowingSentence key={`${round}:${rated.length}`} lesson={lesson} sentence={sentences[rated.length]} index={rated.length} total={sentences.length} onNext={rating => setRated(current => [...current, rating])} /> : <section className={styles.result}>
      <h3 ref={result} tabIndex={-1}>{t.complete}</h3><p>{t.summary}</p>
      <ul>{ratings.map(rating => <li key={rating}>{t[rating]}: <strong>{rated.filter(value => value === rating).length}/{sentences.length}</strong></li>)}</ul>
      <button className={styles.primary} type="button" onClick={() => { setRated([]); setRound(value => value + 1); }}><RotateCcw size={17} aria-hidden="true" />{t.restart}</button>
    </section>}</div>
  </dialog>;
}

function ShadowingSentence({ lesson, sentence, index, total, onNext }: { lesson: ListeningLesson; sentence: string; index: number; total: number; onNext: (rating: ShadowingRating) => void }) {
  const { locale } = useLocale(); const t = shadowingCopy[locale]; const l = listeningCopy[locale]; const s = speakingCopy[locale]; const id = useId();
  const modelRef = useRef<HTMLAudioElement>(null); const mineRef = useRef<HTMLAudioElement>(null);
  const speech = useListeningAudio(modelRef); const recording = useSpeakingRecorder(mineRef);
  const [speed, setSpeed] = useState(0.75); const [rating, setRating] = useState<ShadowingRating>(); const [comparing, setComparing] = useState(false); const step = useRef<"model" | "mine" | null>(null);
  const cue = audioCue(lesson, sentence);
  const modelBusy = speech.state === "starting" || speech.state === "playing";
  const capturing = recording.state === "requesting" || recording.state === "recording";
  const busy = modelBusy || recording.playing || capturing;
  // Compare = model clip first, then the learner's recording; any stop or failure ends it.
  useEffect(() => {
    if (step.current === "model" && speech.state === "ended") { step.current = "mine"; void recording.play(); }
    else if (step.current === "model" && speech.state === "idle") step.current = null;
  }, [speech.state, recording]);
  function reset() { step.current = null; setComparing(false); }
  function stopAll() { reset(); speech.stop(); recording.pause(); }
  function playModel() { if (busy) return; reset(); speech.play(cue.start, cue.end, speed); }
  function startRecording() { if (busy) return; reset(); speech.stop(); void recording.start(); }
  function compare() {
    if (busy || !recording.url) return;
    step.current = "model"; setComparing(true); speech.play(cue.start, cue.end, speed);
  }
  const status = recording.error ? s[recording.error] : speech.error ? l[speech.error] : comparing && modelBusy ? t.comparing : comparing && recording.playing ? t.comparingMine : recording.state === "requesting" ? s.requesting : recording.state === "recording" ? `${s.recording} ${recording.seconds}s` : recording.playing ? s.playing : recording.url ? s.ready : t.recordFirst;
  return <>
    <p className={styles.count}>{t.sentence} {index + 1}/{total}</p><p>{t.instruction}</p>
    <p lang="en" className={styles.reference}>{sentence}</p>
    <audio ref={modelRef} src={lesson.audio.src} preload="metadata" />
    {recording.url && <audio ref={mineRef} src={recording.url} preload="metadata" onEnded={recording.finishPlayback} onPause={recording.finishPlayback} onError={recording.failPlayback} />}
    <div className={styles.player}>
      <label htmlFor={`${id}-speed`}>{l.speed}</label><AppSelect id={`${id}-speed`} value={speed} disabled={busy} onValueChange={value => setSpeed(Number(value))}><option value={0.75}>{l.slow} · 0.75×</option><option value={1}>{l.normal} · 1×</option></AppSelect>
      <button type="button" disabled={busy} onClick={playModel}><Play size={17} aria-hidden="true" />{t.model}</button>
      {capturing ? <button type="button" disabled={recording.state === "requesting"} onClick={recording.stop}><Square size={17} aria-hidden="true" />{s.stop}</button>
        : <button type="button" disabled={busy} onClick={startRecording}><Mic size={17} aria-hidden="true" />{recording.url ? s.again : s.start}</button>}
      <button type="button" disabled={busy || !recording.url} onClick={() => { reset(); void recording.play(); }}><Play size={17} aria-hidden="true" />{t.mine}</button>
      <button className={styles.primary} type="button" disabled={busy || !recording.url} onClick={compare}><Play size={17} aria-hidden="true" />{t.compare}</button>
      {(modelBusy || recording.playing) && <button type="button" onClick={stopAll}><Square size={17} aria-hidden="true" />{l.stop}</button>}
    </div>
    <p className={styles.hint}>{listeningAudioCopy[locale].note}</p>
    <p className={recording.error || speech.error ? undefined : styles.hint} role={recording.error || speech.error ? "alert" : "status"}>{status}</p>
    <fieldset disabled={!recording.url || capturing}><legend>{t.rate}</legend><p className={styles.hint}>{t.rateHint}</p>
      {ratings.map(value => <label key={value}><input type="radio" name={`${id}-rating`} checked={rating === value} onChange={() => setRating(value)} /> {t[value]}</label>)}
    </fieldset>
    {rating && <button className={styles.primary} type="button" disabled={busy} onClick={() => { stopAll(); onNext(rating); }}><Check size={17} aria-hidden="true" />{index === total - 1 ? t.finish : t.next}</button>}
  </>;
}
