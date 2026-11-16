"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { Play, Square } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { gapFillCopy } from "@/i18n/gap-fill";
import { listeningCopy } from "@/i18n/listening";
import { gapFillExercises, gapParts, matchesGapFill } from "../gap-fill";
import { normalizeDictation } from "../dictation";
import type { ListeningLesson } from "../catalog";
import { audioCue } from "../catalog";
import { gapHintCopy, answerLetters, hintPattern } from "@/i18n/gap-hint";
import { audioTime, type ListeningAudio } from "../use-listening-audio";
import styles from "./listening-practice.module.css";

type Props = { lesson: ListeningLesson; speech: ListeningAudio; speed: number; headingRef: RefObject<HTMLHeadingElement | null> };
export function InlineGapFill({ lesson, speech, speed, headingRef }: Props) {
  const { locale } = useLocale(); const t = gapFillCopy[locale]; const l = listeningCopy[locale];
  const items = gapFillExercises[lesson.id]; const [answers, setAnswers] = useState<Record<string, string>>({}); const [submitted, setSubmitted] = useState(false); const [hints, setHints] = useState<Record<string, 1 | 2>>({}); const h = gapHintCopy[locale];
  const result = useRef<HTMLHeadingElement>(null); const busy = speech.state === "starting" || speech.state === "playing";
  useEffect(() => { if (submitted) result.current?.focus(); }, [submitted]);
  const answered = items.filter(item => normalizeDictation(answers[item.id] ?? "")).length;
  const correct = items.filter(item => matchesGapFill(answers[item.id] ?? "", item)).length;
  return <section className={styles.gapSection} aria-labelledby="listening-gap-fill-title">
    <h2 id="listening-gap-fill-title" ref={headingRef} tabIndex={-1}>{t.inlineTitle} · {items.length}</h2><p className={styles.hint}>{t.inlineHint}</p>
    <p className={styles.hint}>{t.seekNotice}</p>
    <form onSubmit={event => { event.preventDefault(); if (submitted || answered !== items.length) return; speech.stop(); setSubmitted(true); }}>
      <p aria-live="polite">{l.answered}: {answered}/{items.length}</p>
      {items.map((item, index) => {
        const parts = gapParts(item), range = audioCue(lesson, item.clip); const active = busy && speech.position?.start === range.start && speech.position?.end === range.end;
        const inputId = `gap-answer-${item.id}`; const number = lesson.questions.length + index + 1;
        return <div className={styles.inlineGap} data-gap-question={number} key={item.id}>
          <p id={`${inputId}-sentence`} className={styles.gapSentence} lang="en">{number}. {parts.before}<span role="img" lang={locale} aria-label={t.missing}>_____</span>{parts.after}</p>
          <div className={styles.gapControls}><label htmlFor={inputId}>{t.input} {number} <span className={styles.hint}>({h.letters(answerLetters(item.answer).length)})</span></label><input id={inputId} className={styles.gapInput} aria-describedby={`${inputId}-sentence`} lang="en" maxLength={80} autoComplete="off" autoCapitalize="off" spellCheck={false} readOnly={submitted} value={answers[item.id] ?? ""} onChange={event => setAnswers(current => ({ ...current, [item.id]: event.target.value.slice(0, 80) }))} />
            <button type="button" disabled={active} aria-label={`${t.jump} ${number}`} onClick={() => speech.seek(range.start, range.end, speed)}><Play size={16} aria-hidden="true" />{active ? l[speech.state] : t.jump}</button>
            {active && <button type="button" aria-label={`${l.stop} ${number}`} onClick={speech.stop}><Square size={16} aria-hidden="true" />{l.stop}</button>}
            {!submitted && <button type="button" disabled={hints[item.id] === 2 || answerLetters(item.answer).length < 2 && hints[item.id] === 1} onClick={() => setHints(current => ({ ...current, [item.id]: current[item.id] ? 2 : 1 }))}>{hints[item.id] ? h.moreHint : h.hint}</button>}
          </div>
          {!submitted && hints[item.id] && <div className={styles.gapHint}><p aria-live="polite" lang="en" aria-label={hints[item.id] ? (hints[item.id] === 2 ? h.hintEnds(answerLetters(item.answer)[0], answerLetters(item.answer).at(-1)!) : h.hintFirst(answerLetters(item.answer)[0])) : undefined}>{hints[item.id] ? hintPattern(item.answer, hints[item.id]) : null}</p></div>}
          {active && <p role="status">{audioTime(range.start)}–{audioTime(range.end)}</p>}
          {submitted && <p>{matchesGapFill(answers[item.id] ?? "", item) ? l.correct : l.incorrect} · {l.answer}: <strong lang="en">{item.answer}</strong></p>}
        </div>;
      })}
      {speech.error && speech.position && <p role="alert" className={styles.error}>{l[speech.error]}</p>}
      <p className={styles.hint}>{t.rules} {h.hintNote}</p>
      {!submitted ? <button className={styles.primary} type="submit" disabled={answered !== items.length}>{t.checkAll}</button> : <div className={styles.results}>
        <h2 ref={result} tabIndex={-1}>{t.complete}: {correct}/{items.length}</h2><p>{h.hintsUsed}: {Object.keys(hints).length}/{items.length}</p><button type="button" onClick={() => { speech.stop(); setAnswers({}); setHints({}); setSubmitted(false); headingRef.current?.focus(); }}>{l.retry}</button>
      </div>}
    </form>
  </section>;
}
