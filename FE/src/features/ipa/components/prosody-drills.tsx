"use client";

import { useEffect, useId, useRef, useState } from "react";
import { OptionFeedbackText } from "@/components/option-feedback";
import { ArrowLeft, Check, Mic, Play, RotateCcw, Square, Volume2, X } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { useLocale } from "@/i18n/locale-provider";
import { prosodyCopy, prosodyOptionNotes } from "@/i18n/prosody";
import type { Locale } from "@/i18n/messages";
import { speakingCopy } from "@/i18n/speaking";
import { useSpeakingRecorder } from "@/features/speaking/use-speaking-recorder";
import { useQuizSpeech } from "../use-quiz-speech";
import { isCorrect, prosodyDrills, prosodySections, scoreOf, type ProsodyDrill, type ProsodyItem } from "../prosody";
import styles from "./prosody-drills.module.css";

/** IPA-009 entry: drill list grouped by section, then one drill at a time. Session-only; nothing reaches the server. */
export function ProsodyDrills({ onExit }: { onExit: () => void }) {
  const { locale } = useLocale(); const t = prosodyCopy[locale];
  const [drill, setDrill] = useState<ProsodyDrill>();
  const heading = useRef<HTMLHeadingElement>(null); const returnTo = useRef<string | null>(null);
  useEffect(() => {
    if (drill) return;
    const card = returnTo.current ? document.getElementById(returnTo.current)?.querySelector("button") : null;
    (card ?? heading.current)?.focus();
  }, [drill]);
  if (drill) return <DrillSession key={drill.id} drill={drill} onBack={() => { returnTo.current = `prosody-${drill.id}`; setDrill(undefined); }} />;
  return <section className={styles.page} lang={locale} aria-labelledby="prosody-title">
    <button className={styles.back} type="button" onClick={onExit}><ArrowLeft size={17} aria-hidden="true" />{t.back}</button>
    <header className={styles.header}><p className="eyebrow">{t.eyebrow}</p><h1 id="prosody-title" ref={heading} tabIndex={-1}>{t.title}</h1><p>{t.description}</p></header>
    <p className={styles.note}>{t.voice}</p>
    {prosodySections.map(section => <section key={section} className={styles.section} aria-labelledby={`prosody-${section}`}>
      <h2 id={`prosody-${section}`}>{t.sections[section]}</h2>
      <div className={styles.cards}>{prosodyDrills.filter(item => item.section === section).map(item =>
        <AppCard key={item.id} id={`prosody-${item.id}`} className={styles.card}>
          <h3>{item.title[locale]}</h3><p>{item.rule[locale]}</p><p className={styles.count}>{t.items(item.items.length)}</p>
          <button className={styles.primary} type="button" aria-label={`${t.start}: ${item.title[locale]}`} onClick={() => setDrill(item)}>{t.start}</button>
        </AppCard>)}</div>
    </section>)}
  </section>;
}

function DrillSession({ drill, onBack }: { drill: ProsodyDrill; onBack: () => void }) {
  const { locale } = useLocale(); const t = prosodyCopy[locale];
  const [index, setIndex] = useState(0); const [answers, setAnswers] = useState<(number | undefined)[]>([]); const [checked, setChecked] = useState<boolean[]>([]);
  const [round, setRound] = useState(0);
  const done = index >= drill.items.length;
  const heading = useRef<HTMLHeadingElement>(null); const result = useRef<HTMLHeadingElement>(null);
  useEffect(() => { (done ? result.current : heading.current)?.focus(); }, [done, index, round]);
  return <section className={styles.page} lang={locale} aria-labelledby="prosody-drill-title">
    <button className={styles.back} type="button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" />{t.title}</button>
    <header className={styles.header}><p className="eyebrow">{t.sections[drill.section]}</p><h1 id="prosody-drill-title">{drill.title[locale]}</h1><p>{drill.rule[locale]}</p></header>
    <p className={styles.note}>{t.voice}{drill.voiceLimited ? ` ${t.voiceLimited}` : ""}</p>
    {!done ? <DrillItem key={`${round}:${index}`} drill={drill} item={drill.items[index]} index={index} headingRef={heading}
      choice={answers[index]} checked={Boolean(checked[index])}
      onChoose={value => setAnswers(current => { const next = [...current]; next[index] = value; return next; })}
      onCheck={() => setChecked(current => { const next = [...current]; next[index] = true; return next; })}
      onNext={() => setIndex(value => value + 1)} />
      : <AppCard as="section" className={styles.result} aria-labelledby="prosody-result">
        <h2 id="prosody-result" ref={result} tabIndex={-1}>{t.result(scoreOf(drill.items, answers), drill.items.length)}</h2><p>{t.session}</p>
        <ol className={styles.review}>{drill.items.map((item, position) => {
          const right = isCorrect(item, answers[position]);
          return <li key={position}><span className={right ? styles.right : styles.wrong}>{right ? <Check size={16} aria-hidden="true" /> : <X size={16} aria-hidden="true" />}{right ? t.correct : t.incorrect}</span>
            <span lang="en">{item.text}</span><strong lang="en">{item.reveal}{item.ipa ? ` ${item.ipa}` : ""}</strong></li>;
        })}</ol>
        <div className={styles.actions}>
          <button className={styles.primary} type="button" onClick={() => { setAnswers([]); setChecked([]); setIndex(0); setRound(value => value + 1); }}><RotateCcw size={17} aria-hidden="true" />{t.retry}</button>
          <button type="button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" />{t.title}</button>
        </div>
      </AppCard>}
  </section>;
}

function Highlighted({ text, target }: { text: string; target?: string }) {
  if (!target) return <>{text}</>;
  const at = text.search(new RegExp(`\\b${target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`));
  if (at < 0) return <>{text}</>;
  return <>{text.slice(0, at)}<mark className={styles.target}>{text.slice(at, at + target.length)}</mark>{text.slice(at + target.length)}</>;
}

function DrillItem({ drill, item, index, headingRef, choice, checked, onChoose, onCheck, onNext }: {
  drill: ProsodyDrill; item: ProsodyItem; index: number; headingRef: React.RefObject<HTMLHeadingElement | null>;
  choice: number | undefined; checked: boolean; onChoose: (value: number) => void; onCheck: () => void; onNext: () => void;
}) {
  const { locale } = useLocale(); const t = prosodyCopy[locale]; const s = speakingCopy[locale]; const id = useId();
  const speech = useQuizSpeech(); const mineRef = useRef<HTMLAudioElement>(null); const recording = useSpeakingRecorder(mineRef);
  const feedback = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (checked) feedback.current?.focus(); }, [checked]);
  const total = drill.items.length; const last = index === total - 1;
  const question = drill.question === "syllable" ? t.question.syllable(item.target ?? item.text)
    : drill.question === "weakForm" ? t.question.weakForm(item.target ?? "") : t.question[drill.question];
  const playing = speech.playingWord === item.speak;
  const capturing = recording.state === "requesting" || recording.state === "recording";
  const right = isCorrect(item, choice);
  return <AppCard as="section" className={styles.item} aria-labelledby={`${id}-question`}>
    <p className={styles.count}>{t.progress(index + 1, total)}</p>
    {item.context && <p className={styles.context}><span>{t.context}:</span> <span lang="en">{item.context}</span></p>}
    <p className={styles.text} lang="en"><Highlighted text={item.text} target={drill.question === "syllable" && item.text === item.target ? undefined : item.target} /></p>
    <div className={styles.actions}>
      <button type="button" aria-pressed={playing} disabled={capturing} onClick={() => playing ? speech.stop() : speech.speak(item.speak)}>
        {playing ? <Square size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}{playing ? t.listening : t.listen}</button>
    </div>
    {speech.audioError && <p role="alert">{t.audioError}</p>}
    <fieldset className={styles.options} disabled={checked}>
      <legend><h2 id={`${id}-question`} ref={headingRef} tabIndex={-1}>{question}</h2></legend>
      {item.options.map((option, position) => <label key={position} className={checked && position === item.answer ? styles.answerOption : undefined}>
        <input type="radio" name={`${id}-choice`} checked={choice === position} onChange={() => onChoose(position)} />
        <span lang="en">{option}</span>{checked && position === item.answer && <span className={styles.badge}><Check size={14} aria-hidden="true" />{t.answer}</span>}
      </label>)}
    </fieldset>
    {checked ? <><p ref={feedback} tabIndex={-1} role="status" className={right ? styles.right : styles.wrong}>
        {right ? <Check size={17} aria-hidden="true" /> : <X size={17} aria-hidden="true" />}<strong>{right ? t.correct : t.incorrect}</strong>
        <span lang="en">{item.reveal}{item.ipa ? ` ${item.ipa}` : ""}</span></p>
      {!right && choice !== undefined && <div className={styles.optionNote}><OptionFeedbackText lang={locale} render={text => text} chosen={choice}
        item={{ answer: item.answer, optionNotes: item.options.map((option, at) => at === item.answer ? null : prosodyNote(locale, drill.question, item, option)) }} /></div>}</>
      : <p className={styles.hint}>{choice === undefined ? t.choose : ""}</p>}
    <div className={styles.practice} role="group" aria-labelledby={`${id}-practice`}>
      <h3 id={`${id}-practice`}>{t.practice}</h3><p className={styles.hint}>{t.practiceHint}</p>
      {recording.url && <audio ref={mineRef} src={recording.url} preload="metadata" onEnded={recording.finishPlayback} onPause={recording.finishPlayback} onError={recording.failPlayback} />}
      <div className={styles.actions}>
        {capturing ? <button type="button" disabled={recording.state === "requesting"} onClick={recording.stop}><Square size={17} aria-hidden="true" />{s.stop}</button>
          : <button type="button" disabled={recording.playing || playing} onClick={() => { speech.stop(); void recording.start(); }}><Mic size={17} aria-hidden="true" />{recording.url ? s.again : s.start}</button>}
        <button type="button" disabled={!recording.url || capturing || playing} onClick={() => recording.playing ? recording.pause() : void recording.play()}>
          {recording.playing ? <Square size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}{recording.playing ? s.playing : t.mine}</button>
      </div>
      <p className={styles.hint} role={recording.error ? "alert" : "status"}>{recording.error ? s[recording.error] : recording.state === "recording" ? `${s.recording} ${recording.seconds}s` : recording.state === "requesting" ? s.requesting : ""}</p>
    </div>
    <div className={styles.footer}>
      {!checked ? <button className={styles.primary} type="button" disabled={choice === undefined} onClick={onCheck}><Check size={17} aria-hidden="true" />{t.check}</button>
        : <button className={styles.primary} type="button" onClick={() => { speech.stop(); recording.pause(); onNext(); }}>{last ? t.finish : t.next}</button>}
    </div>
  </AppCard>;
}

/** $option-feedback: the note for a wrong prosody option, from the drill type. */
function prosodyNote(locale: Locale, question: ProsodyDrill["question"], item: ProsodyItem, option: string) {
  const n = prosodyOptionNotes[locale];
  if (question === "syllable") return n.syllable(option, item.ipa ?? item.reveal);
  if (question === "mainStress") return n.mainStress(option);
  if (question === "weakForm") return item.answer === 1 ? n.weakChosen(option) : n.strongChosen(option);
  if (question === "linkPlace") return n.linkPlace(option);
  return n.linkSound[option as keyof typeof n.linkSound] ?? null;
}
