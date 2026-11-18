"use client";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ArrowLeft, ArrowRight, Play, Square } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { gapFillCopy } from "@/i18n/gap-fill";
import { listeningCopy } from "@/i18n/listening";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { StepNavigator, useStep } from "@/components/step-navigator";
import { gapFillExercises, gapParts, matchesGapFill } from "../gap-fill";
import { normalizeDictation } from "../dictation";
import type { ListeningLesson } from "../catalog";
import { audioCue } from "../catalog";
import { gapHintCopy, answerLetters, hintPattern } from "@/i18n/gap-hint";
import { audioTime, type ListeningAudio } from "../use-listening-audio";
import styles from "./listening-practice.module.css";

type Props = { lesson: ListeningLesson; speech: ListeningAudio; speed: number; headingRef: RefObject<HTMLHeadingElement | null>; actionsPrefix?: ReactNode };
export function InlineGapFill({ lesson, speech, speed, headingRef, actionsPrefix }: Props) {
  const { locale } = useLocale(); const t = gapFillCopy[locale]; const l = listeningCopy[locale]; const s = lessonStepsCopy[locale];
  const items = gapFillExercises[lesson.id]; const [answers, setAnswers] = useState<Record<string, string>>({}); const [submitted, setSubmitted] = useState(false); const [hints, setHints] = useState<Record<string, 1 | 2>>({}); const h = gapHintCopy[locale];
  const result = useRef<HTMLHeadingElement>(null); const busy = speech.state === "starting" || speech.state === "playing";
  const step = useStep(items.length); const firstNumber = lesson.questions.length + 1;
  useEffect(() => { if (submitted) result.current?.focus(); }, [submitted]);
  const filled = items.map(item => Boolean(normalizeDictation(answers[item.id] ?? "")));
  const answered = filled.filter(Boolean).length; const complete = answered === items.length;
  const correct = items.filter(item => matchesGapFill(answers[item.id] ?? "", item)).length;
  function retry() { speech.stop(); setAnswers({}); setHints({}); setSubmitted(false); step.reset(); headingRef.current?.focus(); }
  return <section className={styles.gapSection} aria-labelledby="listening-gap-fill-title">
    <h2 id="listening-gap-fill-title" ref={headingRef} tabIndex={-1}>{t.inlineTitle} · {items.length}</h2><p className={styles.hint}>{t.inlineHint}</p>
    <p className={styles.hint}>{t.seekNotice}</p>
    {/* Results lead with the summary; the reviewed items follow. */}
    {submitted && <div className={styles.results}>
      <h2 ref={result} tabIndex={-1}>{t.complete}: {correct}/{items.length}</h2><p>{h.hintsUsed}: {Object.keys(hints).length}/{items.length}</p>
    </div>}
    <form onSubmit={event => { event.preventDefault(); if (submitted || !complete) return; speech.stop(); setSubmitted(true); }}>
      {!submitted && <StepNavigator count={items.length} current={step.index} onSelect={step.go} answered={filled} firstNumber={firstNumber} />}
      {items.map((item, index) => {
        const parts = gapParts(item), range = audioCue(lesson, item.clip); const active = busy && speech.position?.start === range.start && speech.position?.end === range.end;
        const inputId = `gap-answer-${item.id}`; const number = firstNumber + index;
        return <div className={styles.inlineGap} data-gap-question={number} key={item.id} hidden={!submitted && index !== step.index}
          tabIndex={-1} ref={!submitted && index === step.index ? node => { step.focusRef.current = node; } : undefined}>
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
      {!submitted ? <LessonActionBar label={s.actions}>{actionsPrefix}
        <button type="button" disabled={step.first} onClick={() => step.go(step.index - 1)}><ArrowLeft size={17} aria-hidden="true" /><span data-compact-hide="">{s.previous}</span></button>
        {!complete && !step.last
          ? <button className={styles.primary} data-action="primary" type="button" onClick={() => step.go(step.index + 1)}>{s.next}<ArrowRight size={17} aria-hidden="true" /></button>
          : <button className={styles.primary} data-action="primary" type="submit" disabled={!complete}>{t.checkAll}</button>}
      </LessonActionBar> : <LessonActionBar label={s.actions}>{actionsPrefix}<button className={styles.primary} data-action="primary" type="button" onClick={retry}>{l.retry}</button></LessonActionBar>}
    </form>
  </section>;
}
