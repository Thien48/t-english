"use client";

import { useEffect, useReducer, useRef, useState, type Dispatch } from 'react';
import { Check, Clock, RotateCcw, X } from 'lucide-react';
import { AppCard } from '@/components/app-card';
import type { Locale } from '@/i18n/messages';
import { wordSetsCopy } from '@/i18n/word-sets';
import type { SetWord } from './data-types';
import { buildQuestions, currentQuestion, HARD_SECONDS, practiceReducer, startPractice, type PracticeAction, type PracticeMode, type PracticeState, type Question } from './practice';
import { PathNext } from '@/components/path-next';
import { Ipa } from './word-ipa';
import styles from './word-sets.module.css';

type Copy = typeof wordSetsCopy.vi;
type Props = { setId?: string; words: SetWord[]; pool: SetWord[]; mode: PracticeMode; locale: Locale; onExit: () => void; onPassed: (mode: PracticeMode) => void; onSwitchMode: (mode: PracticeMode) => void };

const reducer = (state: PracticeState, action: PracticeAction) => practiceReducer(state, action);

export function WordSetPractice({ setId, words, pool, mode, locale, onExit, onPassed, onSwitchMode }: Props) {
  const t = wordSetsCopy[locale];
  const useVietnamese = locale === 'vi';
  const [state, dispatch] = useReducer(reducer, null, () => startPractice(mode, buildQuestions(words, pool, useVietnamese)));
  const question = currentQuestion(state);
  const reported = useRef(false);
  const resultHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (state.phase !== 'done' || reported.current) return;
    reported.current = true; onPassed(mode); resultHeading.current?.focus();
  }, [state.phase, mode, onPassed]);

  const header = <div className={styles.practiceHead}>
    <p className={styles.badge}>{mode === 'easy' ? t.easy : t.hard} · {mode === 'easy' ? t.round(state.round) : t.attempt(state.attempt)}</p>
    <button type="button" className={styles.button} onClick={onExit}><X size={18} aria-hidden="true" />{t.quit}</button>
  </div>;

  if (state.phase === 'done') {
    const missed = state.questions.filter(item => state.firstTryWrong.includes(item.id));
    return <AppCard as="section" className={styles.practice} aria-labelledby="word-set-result">
      {header}
      <h2 id="word-set-result" ref={resultHeading} tabIndex={-1}><Check size={22} aria-hidden="true" /> {t.doneTitle}</h2>
      <p>{mode === 'easy' ? t.doneEasyBody(state.questions.length, missed.length) : t.doneHardBody(state.attempt)}</p>
      {missed.length > 0 && <><h3>{t.missedList}</h3><ul className={styles.missed}>{missed.map(item => <li key={item.id}><strong lang="en">{item.word.word}</strong> <Ipa word={item.word} label={t.ipaAi} /> <span lang={useVietnamese ? 'vi' : 'en'}>{useVietnamese ? item.word.vi : item.word.definition}</span></li>)}</ul></>}
      <div className={styles.actions}>
        {mode === 'easy' && <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => onSwitchMode('hard')}>{t.tryHard}</button>}
        <button type="button" className={styles.button} onClick={() => onSwitchMode(mode)}><RotateCcw size={18} aria-hidden="true" />{t.again}</button>
        <button type="button" className={styles.button} onClick={onExit}>{t.back}</button>
      </div>
      {setId && <PathNext section="word-sets" id={setId} />}
    </AppCard>;
  }

  if (!question) return null;
  // A new key per question (and per restarted run) gives each question a fresh input, clock and focus.
  return <AppCard as="section" className={styles.practice} aria-labelledby="word-set-question">
    {header}
    <QuestionView key={`${state.attempt}-${state.round}-${state.index}`} state={state} question={question} dispatch={dispatch} t={t} useVietnamese={useVietnamese} />
  </AppCard>;
}

function QuestionView({ state, question, dispatch, t, useVietnamese }: { state: PracticeState; question: Question; dispatch: Dispatch<PracticeAction>; t: Copy; useVietnamese: boolean }) {
  const [typed, setTyped] = useState('');
  const [remaining, setRemaining] = useState(HARD_SECONDS);
  const heading = useRef<HTMLHeadingElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const restartButton = useRef<HTMLButtonElement>(null);
  const hard = state.mode === 'hard';
  const answering = state.phase === 'answering';

  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => {
    if (state.phase === 'feedback') nextButton.current?.focus();
    if (state.phase === 'failed') restartButton.current?.focus();
  }, [state.phase]);

  // Hard mode: one clock per question; reaching zero fails the run like a wrong answer.
  useEffect(() => {
    if (!hard || !answering) return;
    const deadline = Date.now() + HARD_SECONDS * 1000;
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) { window.clearInterval(timer); dispatch({ type: 'timeout' }); }
    }, 250);
    return () => window.clearInterval(timer);
  }, [hard, answering, dispatch]);

  // Keys 1–4 pick an option (the fill input and the focused Next button handle Enter themselves).
  useEffect(() => {
    if (!answering || !question.options.length) return;
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || (event.target as HTMLElement | null)?.tagName === 'INPUT') return;
      const option = question.options[Number(event.key) - 1];
      if (option) { event.preventDefault(); dispatch({ type: 'answer', value: option }); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answering, question, dispatch]);

  const total = state.queue.length;
  const feedback = state.feedback;
  const meaning = useVietnamese ? question.word.vi : question.word.definition;
  const prompt = question.kind === 'meaning' ? t.promptMeaning : question.kind === 'word' ? t.promptWord : t.promptFill;
  const optionLang = question.kind === 'word' ? 'en' : useVietnamese ? 'vi' : 'en';

  return <>
    <div className={styles.progressRow}>
      <p>{t.progress(state.index + 1, total)}</p>
      {hard && <p className={`${styles.clock} ${remaining <= 10 ? styles.clockLow : ''}`}><Clock size={16} aria-hidden="true" /><span aria-live={remaining <= 10 && remaining % 5 === 0 ? 'polite' : 'off'}>{t.seconds(remaining)}</span></p>}
    </div>
    <div className={styles.bar} aria-hidden="true"><span style={{ width: `${((state.index + (answering ? 0 : 1)) / total) * 100}%` }} /></div>
    <h2 id="word-set-question" ref={heading} tabIndex={-1} className={styles.prompt}>{prompt}</h2>
    {question.kind === 'meaning' && <><p className={styles.term} lang="en">{question.word.word}</p><p className={styles.termIpa}><Ipa word={question.word} label={t.ipaAi} /></p></>}
    {question.kind === 'word' && <p className={styles.clue} lang={optionLang === 'en' && useVietnamese ? 'vi' : 'en'}>{meaning}</p>}
    {question.kind === 'fill' && <div className={styles.clueBox}>
      <p lang="en"><strong>{t.definition}:</strong> {question.word.definition}</p>
      {useVietnamese && <p lang="vi"><strong>{t.meaning}:</strong> {question.word.vi}</p>}
    </div>}

    {question.options.length > 0 ? <div className={styles.options} role="group" aria-label={prompt}>
      {question.options.map((option, index) => {
        const isAnswer = !answering && option === question.answer;
        const isPicked = !answering && feedback?.given === option && !feedback.correct;
        return <button key={option} type="button" disabled={!answering} className={`${styles.option} ${isAnswer ? styles.right : ''} ${isPicked ? styles.wrong : ''}`}
          lang={optionLang} onClick={() => dispatch({ type: 'answer', value: option })}>
          <span className={styles.key} aria-hidden="true">{index + 1}</span><span>{option}</span>
          {isAnswer && <Check size={18} aria-hidden="true" />}{isPicked && <X size={18} aria-hidden="true" />}
        </button>;
      })}
    </div> : <form className={styles.fill} onSubmit={event => { event.preventDefault(); dispatch({ type: 'answer', value: typed }); }}>
      <label htmlFor="word-set-fill">{t.fillLabel}</label>
      <p id="word-set-fill-hint" className={styles.muted}>{t.fillHint(question.answer[0], question.answer.length)}</p>
      <div className={styles.fillRow}>
        <input id="word-set-fill" lang="en" autoComplete="off" autoCapitalize="off" spellCheck={false} aria-describedby="word-set-fill-hint" value={typed} disabled={!answering} onChange={event => setTyped(event.target.value)} />
        <button type="submit" className={`${styles.button} ${styles.primary}`} disabled={!answering || !typed.trim()}>{t.check}</button>
      </div>
    </form>}

    <div role="status" className={styles.feedback}>
      {feedback && <p className={feedback.correct ? styles.good : styles.bad}>
        {feedback.correct ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}
        <strong>{feedback.correct ? t.correct : feedback.timedOut ? t.timeout : t.incorrect}</strong>
        {!feedback.correct && <span> {t.answerWas}: <b lang={optionLang}>{question.answer}</b>{question.kind !== 'meaning' && <> <Ipa word={question.word} label={t.ipaAi} /> — <span lang={useVietnamese ? 'vi' : 'en'}>{meaning}</span></>}</span>}
        {/* After a right answer the word and its pronunciation are shown once more, to fix sound and spelling together. */}
        {feedback.correct && question.kind !== 'meaning' && <span> <b lang="en">{question.word.word}</b> <Ipa word={question.word} label={t.ipaAi} /></span>}
      </p>}
    </div>

    {state.phase === 'feedback' && <button ref={nextButton} type="button" className={`${styles.button} ${styles.primary}`} onClick={() => dispatch({ type: 'next' })}>
      {state.index + 1 < total || (state.mode === 'easy' && state.wrong.length) ? t.next : t.finish}
    </button>}
    {state.phase === 'failed' && <div className={styles.failed}>
      <h3>{t.failedTitle}</h3>
      <p>{t.failedBody(state.best, state.questions.length)}</p>
      <button ref={restartButton} type="button" className={`${styles.button} ${styles.primary}`} onClick={() => dispatch({ type: 'restart' })}><RotateCcw size={18} aria-hidden="true" />{t.restart}</button>
    </div>}
    {question.options.length > 0 && answering && <p className={styles.muted}>{t.keyboard}</p>}
  </>;
}
