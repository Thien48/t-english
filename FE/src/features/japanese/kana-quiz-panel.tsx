"use client";

import { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, Volume2, X } from 'lucide-react';
import { OptionFeedbackText } from '@/components/option-feedback';
import type { JapaneseKanaCopy } from '@/i18n/japanese-kana';
import { useLocale } from '@/i18n/locale-provider';
import { buildRound, isTypedCorrect, quizGroups, type QuizGroup, type QuizMode, type QuizQuestion, type QuizScript } from './kana-quiz';
import type { Speech } from './minna-ui';
import minna from './japanese-minna.module.css';
import styles from './japanese-kana.module.css';

type Answer = { given: string; correct: boolean };
const scripts: QuizScript[] = ['hiragana', 'katakana', 'mixed'];
const modes: QuizMode[] = ['choice', 'type'];

/** JPN-010: one practice round at a time; `missed` lives in the page so it survives switching views. */
export function KanaQuizPanel({ t, groups, speech, missed, setMissed }: {
  t: JapaneseKanaCopy; groups: JapaneseKanaCopy['groups']; speech: Speech; missed: string[]; setMissed: (missed: string[]) => void;
}) {
  const q = t.quiz;
  const { locale } = useLocale();
  const [script, setScript] = useState<QuizScript>('hiragana');
  const [group, setGroup] = useState<QuizGroup>('basic');
  const [mode, setMode] = useState<QuizMode>('choice');
  const [round, setRound] = useState<QuizQuestion[] | null>(null);
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [typed, setTyped] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const finished = round !== null && answers.length === round.length && at >= round.length;
  const nextButton = useRef<HTMLButtonElement>(null);
  // Focus follows the question (or its answer box) and the result, then the Next button once answered.
  useEffect(() => { if (round) (mode === 'type' && !finished ? input.current : heading.current)?.focus(); }, [round, at, finished, mode]);
  useEffect(() => { if (answers.length) nextButton.current?.focus(); }, [answers.length]);

  const start = (only?: string[]) => {
    speech.stop();
    const next = buildRound(script, group, only ?? missed);
    setRound(only ? next.filter(question => only.includes(question.kana.hiragana)) : next);
    setAt(0); setAnswers([]); setTyped('');
  };
  const answer = (given: string, correct: boolean) => {
    if (!round || answers[at]) return;
    const kana = round[at].kana.hiragana;
    setAnswers(list => [...list, { given, correct }]);
    setMissed(correct ? missed.filter(item => item !== kana) : [...new Set([...missed, kana])]);
  };
  const next = () => { speech.stop(); setTyped(''); setAt(value => value + 1); };

  if (!round) return <div className={styles.quiz}>
    <h2 className={styles.quizTitle} ref={heading} tabIndex={-1}>{q.title}</h2>
    <p className={styles.help}>{q.intro}</p>
    {([['script', q.script, scripts, script, setScript, q.scripts], ['group', q.group, quizGroups, group, setGroup, { ...groups, all: q.all }], ['mode', q.mode, modes, mode, setMode, q.modes]] as const).map(([name, legend, values, value, set, labels]) =>
      <fieldset key={name} className={styles.choices}><legend>{legend}</legend>
        <div className={minna.pills}>{(values as readonly string[]).map(option => <label key={option} className={minna.pill} data-checked={value === option ? '' : undefined}>
          <input type="radio" name={`kana-quiz-${name}`} className={styles.radio} checked={value === option} onChange={() => (set as (v: string) => void)(option)} />{(labels as Record<string, string>)[option]}
        </label>)}</div>
      </fieldset>)}
    {missed.length > 0 && <p className={styles.help}>{q.missedFirst(missed.length)}</p>}
    <div><button type="button" className={`${minna.button} ${minna.primary}`} onClick={() => start()}>{q.start}</button></div>
  </div>;

  if (finished) {
    const wrong = round.filter((_, index) => !answers[index].correct);
    const correct = round.length - wrong.length;
    return <div className={styles.quiz}>
      <h2 className={styles.quizTitle} ref={heading} tabIndex={-1}>{q.resultTitle}</h2>
      <p className={styles.score} role="status">{q.score(correct, round.length)}</p>
      <h3 className={styles.quizSub}>{q.missedTitle}</h3>
      {wrong.length ? <ul className={styles.missed}>{wrong.map(question => <li key={question.kana.hiragana}>
        <span lang="ja" className={styles.lookChar}>{question.shown}</span><span className={styles.romaji}>{question.kana.romaji}</span>
      </li>)}</ul> : <p className={styles.help}>{q.noneMissed}</p>}
      <div className={styles.actions}>
        {wrong.length > 0 && <button type="button" className={`${minna.button} ${minna.primary}`} onClick={() => start(wrong.map(question => question.kana.hiragana))}><RotateCcw size={18} aria-hidden="true" />{q.retryMissed(wrong.length)}</button>}
        <button type="button" className={minna.button} onClick={() => start()}>{q.again}</button>
        <button type="button" className={minna.button} onClick={() => setRound(null)}>{q.setup}</button>
      </div>
    </div>;
  }

  const question = round[at];
  const done = answers[at];
  const id = `quiz-${question.kana.hiragana}`;
  const last = at === round.length - 1;
  return <div className={styles.quiz}>
    <p className={styles.help}>{q.progress(at + 1, round.length)}</p>
    <h2 className={styles.quizTitle} ref={heading} tabIndex={-1}>{q.prompt}</h2>
    <p className={styles.bigKana} lang="ja">{question.shown}</p>
    {mode === 'choice'
      ? <div className={styles.options} role="group" aria-label={q.prompt}>{question.options.map((option, index) => {
        const state = !done ? undefined : index === question.answer ? 'right' : option === done.given ? 'wrong' : undefined;
        return <button key={option} type="button" className={styles.option} data-state={state} aria-disabled={Boolean(done)} onClick={() => answer(option, index === question.answer)}>
          {state === 'right' && <Check size={18} aria-hidden="true" />}{state === 'wrong' && <X size={18} aria-hidden="true" />}{option}
        </button>;
      })}</div>
      : <form className={styles.typeForm} onSubmit={event => { event.preventDefault(); if (done) next(); else if (typed.trim()) answer(typed.trim(), isTypedCorrect(question.kana, typed)); }}>
        <label className={minna.field}>{q.typeLabel}<input ref={input} name="kana-answer" autoComplete="off" autoCapitalize="off" spellCheck={false} lang="en" value={typed} readOnly={Boolean(done)} onChange={event => setTyped(event.target.value)} /></label>
        {!done && <button type="submit" className={`${minna.button} ${minna.primary}`}>{q.check}</button>}
      </form>}
    <div role="status" aria-live="polite" className={styles.feedbackSlot}>
      {done && <p className={styles.feedback} data-state={done.correct ? 'right' : 'wrong'}>{done.correct ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}{done.correct ? q.correct : q.wrong(question.kana.romaji)}</p>}
      {done && !done.correct && mode === 'choice' && <div className={styles.feedbackNotes}><OptionFeedbackText chosen={question.options.indexOf(done.given)} lang={locale} render={text => text} className={styles.help}
        item={{ answer: question.answer, explanation: q.reads(question.shown, question.kana.romaji), optionNotes: question.optionKana.map((owner, index) => owner && q.optionNote(question.options[index], owner.kana, owner.lookAlike, question.shown)) }} /></div>}
    </div>
    {done && <div className={styles.actions}>
      <button type="button" className={minna.button} aria-pressed={speech.playingId === id} onClick={() => speech.speak(id, question.kana.hiragana)}><Volume2 size={18} aria-hidden="true" />{q.hear}</button>
      <button type="button" ref={nextButton} className={`${minna.button} ${minna.primary}`} onClick={next}>{last ? q.finish : q.next}</button>
    </div>}
  </div>;
}
