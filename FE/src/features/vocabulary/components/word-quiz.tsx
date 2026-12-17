"use client";

import { useEffect, useId, useReducer, useRef, useState } from "react";
import { OptionFeedbackText } from "@/components/option-feedback";
import { optionFeedbackCopy } from "@/i18n/option-feedback";
import { X, Volume2 } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import type { Locale } from "@/i18n/messages";
import { wordQuizCopy } from "@/i18n/word-quiz";
import { readingWordCopy } from "@/i18n/reading-words";
import { useQuizSpeech } from "@/features/ipa/use-quiz-speech";
import type { WordNote } from "../word-notes-api";
import { createQuiz, distinctMeanings, quizReducer, quizScore, quizWords, startQuiz, type QuizMode, type QuizQuestion } from "../word-quiz";
import { LessonActionBar } from "@/components/lesson-action-bar";
import { lessonStepsCopy } from "@/i18n/lesson-steps";
import styles from "./word-quiz.module.css";

export function WordQuiz({ notes, onClose }: { notes: WordNote[]; onClose: () => void }) {
  const { locale } = useLocale();
  // A locale change discards the old questions and answers rather than regrading them.
  return <QuizDialog key={locale} notes={notes} locale={locale} onClose={onClose} />;
}
function QuizDialog({ notes, locale, onClose }: { notes: WordNote[]; locale: Locale; onClose: () => void }) {
  const t = wordQuizCopy[locale]; const words = quizWords(notes, locale);
  const [count, setCount] = useState("5"); const [mode, setMode] = useState<QuizMode>("choice");
  const [questions, setQuestions] = useState<QuizQuestion[]>(); const [round, setRound] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null); const close = useRef<HTMLButtonElement>(null); const setup = useRef<HTMLInputElement>(null); const id = useId();
  const enough = words.length >= 5; const choicesAvailable = distinctMeanings(words).length >= 4;
  const valid = Number.isInteger(Number(count)) && Number(count) >= 5 && Number(count) <= words.length;
  useEffect(() => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const node = dialog.current; const overflow = document.body.style.overflow;
    node?.showModal(); close.current?.focus(); document.body.style.overflow = "hidden";
    return () => { node?.close(); document.body.style.overflow = overflow; if (trigger?.isConnected) trigger.focus(); };
  }, []);
  useEffect(() => { if (!questions && round > 0) setup.current?.focus(); }, [questions, round]);
  function begin() { const next = createQuiz(words, Number(count), mode); if (next.length) { setQuestions(next); setRound(n => n + 1); } }
  return <dialog ref={dialog} className={styles.dialog} lang={locale} aria-labelledby={id} aria-describedby={`${id}-hint`} onCancel={event => { event.preventDefault(); onClose(); }}>
    <header><h2 id={id}>{t.title}</h2><button type="button" ref={close} aria-label={t.close} onClick={onClose}><X size={20} aria-hidden="true" /></button></header>
    <p className={styles.hint} id={`${id}-hint`}>{t.session}</p>
    {!questions ? <form onSubmit={event => { event.preventDefault(); begin(); }}>
      <p>{t.loaded}: <strong>{notes.length}</strong> · {t.usable}: <strong>{words.length}</strong></p>
      <label htmlFor={`${id}-count`}>{t.count}</label>
      <input ref={setup} id={`${id}-count`} type="number" min={5} max={words.length} step={1} value={count} placeholder={`5–${words.length}`} aria-describedby={`${id}-range`} onChange={event => setCount(event.target.value)} />
      <p id={`${id}-range`} className={styles.hint}>{enough ? `${t.range} ${words.length}.` : t.minimum}</p>
      {enough && !valid && <p role="status">{t.invalid}</p>}
      <fieldset><legend>{t.mode}</legend>
        {(["choice", "typed"] as const).map(value => <label key={value}><input type="radio" name={`${id}-mode`} value={value} checked={mode === value} disabled={value === "choice" && !choicesAvailable} onChange={() => setMode(value)} />{t[value]}</label>)}
      </fieldset>
      {!choicesAvailable && <p>{t.distinct}</p>}{mode === "typed" && <p className={styles.hint}>{t.matching}</p>}
      <button className={styles.primary} disabled={!valid || (mode === "choice" && !choicesAvailable)}>{t.start}</button>
    </form> : <QuizSession key={round} questions={questions} locale={locale} mode={mode} onRestart={begin} onSetup={() => setQuestions(undefined)} />}
  </dialog>;
}
function QuizSession({ questions, locale, mode, onRestart, onSetup }: { questions: QuizQuestion[]; locale: Locale; mode: QuizMode; onRestart: () => void; onSetup: () => void }) {
  const [state, dispatch] = useReducer(quizReducer, questions, startQuiz); const [answer, setAnswer] = useState("");
  const t = wordQuizCopy[locale]; const w = readingWordCopy[locale]; const speech = useQuizSpeech(); const id = useId();
  const focus = useRef<HTMLHeadingElement>(null); const feedback = useRef<HTMLDivElement>(null);
  const question = state.questions[state.index]; const score = quizScore(state.answers);
  useEffect(() => { focus.current?.focus(); }, [state.index]);
  useEffect(() => { if (state.checked) feedback.current?.focus(); }, [state.checked]);
  if (!question) return <section>
    <h3 ref={focus} tabIndex={-1}>{t.results}</h3><p className={styles.score}>{t.score}: {score.correct}/{score.total} · {score.percent}%</p>
    <h4>{t.wrong}</h4>{!score.wrong.length ? <p>{t.perfect}</p> : <ul className={styles.review}>{score.wrong.map(item => <li key={item.question.id}>
      <strong lang="en">{item.question.term}</strong><p>{t.yours}: {item.answer}</p><p>{t.expected}: {item.question.meaning}</p>
    </li>)}</ul>}
    <div className={styles.actions}><button type="button" className={styles.primary} onClick={onRestart}>{t.restart}</button><button type="button" onClick={onSetup}>{t.back}</button></div>
  </section>;
  const graded = state.answers.at(-1);
  return <section>
    <p>{t.question} {state.index + 1}/{questions.length}</p><progress value={state.index} max={questions.length} aria-label={t.question} />
    <h3 ref={focus} tabIndex={-1} lang="en">{question.term}</h3><p>{question.ipa || w.noIpa}</p>
    <button type="button" disabled={!!speech.playingWord} onClick={() => speech.speak(question.term)}><Volume2 size={18} aria-hidden="true" />{speech.playingWord ? w.playing : w.play}</button>
    <p className={styles.hint}>{w.voice}</p>{speech.audioError && <p role="alert">{w.audioError}</p>}
    <form onSubmit={event => { event.preventDefault(); if (!state.checked) { speech.stop(); dispatch({ type: "check", answer }); } }}>
      {mode === "choice" ? <fieldset disabled={state.checked}><legend>{t.answer}</legend>{question.options.map((option, index) => <label className={styles.option} key={option}>
        <input type="radio" name={`${id}-answer`} checked={answer === option} onChange={() => setAnswer(option)} /> <span>{"ABCD"[index]}. {option}</span>
      </label>)}</fieldset> : <><label htmlFor={`${id}-answer`}>{t.answer}</label><textarea id={`${id}-answer`} value={answer} maxLength={2000} disabled={state.checked} autoComplete="off" spellCheck={false} aria-describedby={`${id}-matching`} onChange={event => setAnswer(event.target.value)} /><p className={styles.hint} id={`${id}-matching`}>{t.matching}</p></>}
      {!state.checked && <LessonActionBar contained label={lessonStepsCopy[locale].actions}><button className={styles.primary} data-action="primary" disabled={!answer.trim()}>{t.check}</button></LessonActionBar>}
    </form>
    {state.checked && <><div ref={feedback} tabIndex={-1} className={styles.feedback} role="status"><strong>{graded?.correct ? t.correct : t.incorrect}</strong><p>{t.expected}: {question.meaning}</p>
      {mode === "choice" && graded && !graded.correct && <MeaningOptionNote question={question} chosen={graded.answer} />}</div>
      <LessonActionBar contained label={lessonStepsCopy[locale].actions}><button type="button" className={styles.primary} data-action="primary" onClick={() => { speech.stop(); setAnswer(""); dispatch({ type: "next" }); }}>{state.index + 1 === questions.length ? t.finish : t.next}</button></LessonActionBar></>}
  </section>;
}

/** $option-feedback: a wrong meaning says which saved word it belongs to (computed, not stored). */
export function MeaningOptionNote({ question, chosen }: { question: QuizQuestion; chosen: string }) {
  const { locale } = useLocale();
  const v = optionFeedbackCopy[locale].vocab;
  const notes = question.options.map((option, at) => { const term = question.optionTerms?.[at]; return term ? v.meaningOf(option, term) : null; });
  return <OptionFeedbackText lang={locale} render={text => text} item={{ answer: question.options.indexOf(question.meaning), optionNotes: notes, explanation: v.wordMeans(question.term, question.meaning) }} chosen={question.options.indexOf(chosen)} />;
}
