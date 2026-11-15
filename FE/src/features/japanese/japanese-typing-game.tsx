"use client";

import { LessonBackBar } from "@/components/lesson-back-bar";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Crosshair, Pause, Play, RotateCcw, Volume2, X } from 'lucide-react';
import { AppCard } from '@/components/app-card';
import { AppSelect } from '@/components/app-select';
import { useLocale } from '@/i18n/locale-provider';
import { japaneseGameCopy } from '@/i18n/japanese-game';
import { japaneseAudioCopy } from '@/i18n/japanese-audio';
import { catalog, snapshot } from './catalog';
import { KanjiFurigana } from './kanji-furigana';
import { JapaneseExampleNotes } from './japanese-example-notes';
import { useJapaneseSpeech } from './use-japanese-speech';
import { acceptsAnswer, buildTargets, createRound, kanaToRomaji, retryTargets, roundReducer, roundSummary, shuffleTargets, type Category, type GameResult, type GameTarget, type RoundAction, type RoundState } from './typing-game';
import styles from './japanese-typing-game.module.css';

type Speech = ReturnType<typeof useJapaneseSpeech>;
type Labels = (typeof japaneseGameCopy)['vi'];

function AnswerDetails({ target, speech, labels: t }: { target: GameTarget; speech: Speech; labels: Labels }) {
  const { locale } = useLocale();
  const audio = japaneseAudioCopy[locale];
  return <div className={styles.answers}>
    <h3>{t.accepted} · {target.kind}</h3>
    <p className={styles.muted}>{t.explanation}</p>
    <p lang="vi" className={styles.meaning}>{target.item.meaningVi}</p>
    {target.item.readings.filter(reading => reading.kind === target.kind && !reading.exceptional).map(reading => {
      const id = `${target.id}-${reading.reading}`, example = reading.example;
      const listen = (suffix: string, text: string, label: string, visibleLabel = label) => <button type="button" aria-label={`${audio.listen} ${label}`} aria-pressed={speech.playingId === id + suffix} onClick={() => speech.speak(id + suffix, text)}><Volume2 size={17} aria-hidden="true" />{visibleLabel}</button>;
      return <section className={styles.reading} key={reading.reading}>
        <div className={styles.answerLine}><span lang="ja"><b>{reading.stem}</b><span className={styles.okurigana}>{reading.okurigana}</span></span><span className={styles.roman}>{kanaToRomaji(reading.answer) ?? t.kanaOnly}</span>{listen('', reading.answer, reading.answer)}</div>
        {example ? <>
          <p className={styles.word} lang="ja"><ruby>{example.word}<rt>{example.reading}</rt></ruby></p>
          {listen('-word', example.reading, `${audio.word} ${example.word}`)}
          <p className={styles.sentence} lang="ja"><KanjiFurigana text={example.furigana} /></p>
          {listen('-sentence', example.kana, `${audio.sentence} ${example.sentence}`, audio.sentence)}
          <p lang="vi">{example.translation}</p><JapaneseExampleNotes example={example} /><small className={styles.muted}>{t.ai}</small>
          <a className={styles.source} href={`https://tatoeba.org/en/sentences/show/${example.sentenceId}`}>{t.source} #{example.sentenceId}</a>
        </> : <p className={styles.muted}>{t.missing}</p>}
      </section>;
    })}
  </div>;
}

const HIT_MS = 1200;

export default function JapaneseTypingGame({ selected, onExit }: { selected: string[]; onExit: () => void }) {
  const { locale } = useLocale();
  const t = japaneseGameCopy[locale], audio = japaneseAudioCopy[locale];
  const [pool, setPool] = useState('selected');
  const [category, setCategory] = useState<Category | 'mixed'>('mixed');
  const [clock, setClock] = useState('0');
  const [round, setRound] = useState<RoundState | null>(null);
  const [original, setOriginal] = useState<GameResult[] | null>(null);
  const [reviewPage, setReviewPage] = useState(0);
  const [reviewInputs, setReviewInputs] = useState<Record<string, string>>({});
  const [reviewChecks, setReviewChecks] = useState<Record<string, boolean>>({});
  const speech = useJapaneseSpeech();
  const { stop } = speech;
  const input = useRef<HTMLInputElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const resumeButton = useRef<HTMLButtonElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const composing = useRef(false);
  const gameId = useId();
  const dispatch = useCallback((action: RoundAction) => setRound(current => current ? roundReducer(current, action) : current), []);
  const phase = round?.phase;
  const index = round?.index;
  const duration = round?.duration;

  useEffect(() => {
    if (phase === 'playing') { composing.current = false; input.current?.focus(); }
    if (phase === 'feedback') nextButton.current?.focus();
    if (phase === 'paused') resumeButton.current?.focus();
    if (phase === 'results') resultHeading.current?.focus();
  }, [phase, index]);
  useEffect(() => {
    if (phase !== 'playing' || !duration) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      if (document.hidden) dispatch({ type: 'pause' });
      else dispatch({ type: 'tick', elapsed: now - previous });
      previous = now;
    }, 100);
    return () => window.clearInterval(timer);
  }, [phase, index, duration, dispatch]);
  useEffect(() => {
    if (phase !== 'hit') return;
    // Keep the correct-answer state on screen long enough to read (green border + check).
    const timer = window.setTimeout(() => { stop(); dispatch({ type: 'next' }); }, HIT_MS);
    return () => window.clearTimeout(timer);
  }, [phase, dispatch, stop]);
  useEffect(() => {
    const hidden = () => { if (document.hidden) { stop(); dispatch({ type: 'pause' }); } };
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.isComposing && !composing.current) { stop(); dispatch({ type: 'pause' }); }
    };
    document.addEventListener('visibilitychange', hidden);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('visibilitychange', hidden); document.removeEventListener('keydown', key); };
  }, [dispatch, stop]);

  const eligible = useMemo(() => buildTargets(pool === 'all' ? catalog : catalog.filter(item => selected.includes(item.id)), category), [pool, selected, category]);
  const target = round?.targets[round.index];
  const latest = round?.results.at(-1);
  // Any non-correct outcome (wrong, skipped, timed out) shows the red border and cross until the learner continues.
  const wrong = round?.phase === 'feedback' && !!latest && latest.outcome !== 'correct';
  const outcomeText = (outcome: GameResult['outcome']) => outcome === 'timed-out' ? t.timedOut : t[outcome];
  function start(targets = eligible, preserveOriginal = false) {
    if (!targets.length) return;
    stop(); composing.current = false;
    if (!preserveOriginal) setOriginal(null);
    setReviewPage(0); setReviewInputs({}); setReviewChecks({});
    setRound(createRound(shuffleTargets(targets), Number(clock)));
  }
  function next() { stop(); composing.current = false; dispatch({ type: 'next' }); }
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!composing.current && !document.hidden && phase === 'playing') dispatch({ type: 'submit', value: input.current?.value ?? '' });
  }
  function exit() { stop(); onExit(); }
  const missed = round ? retryTargets(round.results) : [];
  const summary = roundSummary(round?.results ?? []);

  return <section className={styles.game} aria-labelledby={`${gameId}-title`}>
    <LessonBackBar><header className={styles.header}><button type="button" onClick={exit}><ArrowLeft size={18} aria-hidden="true" />{round ? t.exit : t.back}</button><h1 id={`${gameId}-title`}>{t.title}</h1></header></LessonBackBar>
    <p className={styles.muted}>{t.note}</p>
    <p role="status" className={speech.error ? styles.error : styles.audioStatus}>{speech.error ? audio[speech.error] : speech.loading ? audio.loading : speech.playingId ? audio.playing : null}</p>
    {(speech.loading || speech.playingId) && <button type="button" onClick={stop}>{t.stop}</button>}
    {!round ? <AppCard className={styles.setup}>
      <div className={styles.options}>
        <label>{t.pool}<AppSelect aria-label={t.pool} value={pool} onValueChange={setPool}><option value="selected">{t.selected} · {selected.length}</option><option value="all">{t.all} · {catalog.length}</option></AppSelect></label>
        <label>{t.category}<AppSelect aria-label={t.category} value={category} onValueChange={value => setCategory(value as Category | 'mixed')}><option value="mixed">{t.mixed}</option><option value="On">On</option><option value="Kun">Kun</option></AppSelect></label>
        <label>{t.clock}<AppSelect aria-label={t.clock} value={clock} onValueChange={setClock}><option value="0">{t.untimed}</option><option value="15">15 {t.seconds}</option><option value="30">30 {t.seconds}</option></AppSelect></label>
      </div>
      <p className={styles.rules}>{t.rules}</p>
      <p role="status">{eligible.length ? `${eligible.length} ${t.targets}` : t.empty}</p>
      <button type="button" className={styles.primary} disabled={!eligible.length} onClick={() => start()}><Play size={18} aria-hidden="true" />{t.start}</button>
    </AppCard> : phase === 'results' ? <>
      <h2 tabIndex={-1} ref={resultHeading}>{t.results}</h2>
      <AppCard className={styles.summary}>
        <p>{t.score}<strong>{summary.percent}%</strong></p><p>{t.total}<strong>{summary.correct} / {summary.total}</strong></p>
        {(['incorrect', 'skipped', 'timed-out'] as const).map(outcome => <p key={outcome}>{outcomeText(outcome)}<b>{round.results.filter(result => result.outcome === outcome).length}</b></p>)}
      </AppCard>
      {original && <p className={styles.original}>{t.original}: {roundSummary(original).correct} / {original.length} · {roundSummary(original).percent}%. {t.retryNote}</p>}
      <div className={styles.controls}><button type="button" className={styles.primary} disabled={!missed.length} onClick={() => { setOriginal(current => current ?? round.results); start(missed, true); }}>{t.retry} · {missed.length}</button><button type="button" onClick={() => start(round.targets, !!original)}><RotateCcw size={18} aria-hidden="true" />{t.restart}</button></div>
      <h2>{t.review}</h2>
      {!missed.length && <p role="status">{t.complete}</p>}
      {round.results.filter(result => result.outcome !== 'correct').slice(reviewPage * 10, reviewPage * 10 + 10).map(result => <AppCard className={styles.review} key={result.target.id} data-review-target={result.target.id}>
        <div className={styles.reviewHeader}><h3><span lang="ja">{result.target.item.character}</span> · {result.target.kind}</h3><span>{outcomeText(result.outcome)}</span></div>
        <p>{t.submitted}: <span lang="ja">{result.submitted || '—'}</span></p>
        <details onToggle={event => { if (!event.currentTarget.open) stop(); }}><summary>{t.reveal}</summary><AnswerDetails target={result.target} speech={speech} labels={t} /></details>
        <form className={styles.retype} onSubmit={event => { event.preventDefault(); if (!composing.current && reviewInputs[result.target.id]?.trim()) setReviewChecks(current => ({ ...current, [result.target.id]: acceptsAnswer(result.target, reviewInputs[result.target.id]) })); }}>
          <label htmlFor={`${gameId}-${result.target.id}`}>{t.retype} {result.target.item.character} · {result.target.kind}</label>
          <input id={`${gameId}-${result.target.id}`} name={`review-${result.target.id}`} maxLength={100} autoComplete="off" autoCapitalize="none" spellCheck={false} value={reviewInputs[result.target.id] ?? ''} onChange={event => { setReviewInputs(current => ({ ...current, [result.target.id]: event.target.value })); setReviewChecks(current => { const copy = { ...current }; delete copy[result.target.id]; return copy; }); }} onCompositionStart={() => { composing.current = true; }} onCompositionEnd={() => { composing.current = false; }} onKeyDown={event => { if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault(); }} />
          <button type="submit" disabled={!reviewInputs[result.target.id]?.trim()}>{t.check}</button>
          <p role="status">{reviewChecks[result.target.id] === undefined ? null : reviewChecks[result.target.id] ? t.reviewCorrect : t.reviewWrong}</p>
        </form>
      </AppCard>)}
      {missed.length > 10 && <nav className={styles.controls} aria-label={t.page}><button type="button" disabled={!reviewPage} onClick={() => { stop(); setReviewPage(page => page - 1); }}>{t.previous}</button><span>{reviewPage + 1} / {Math.ceil(missed.length / 10)}</span><button type="button" disabled={(reviewPage + 1) * 10 >= missed.length} onClick={() => { stop(); setReviewPage(page => page + 1); }}>{t.nextPage}</button></nav>}
    </> : <>
      <div className={styles.progress}><span>{round.index + 1} / {round.targets.length} · {summary.correct} {t.correct.toLocaleLowerCase()}</span>{round.duration > 0 && <span role="timer" aria-label={t.clock}>{Math.ceil(round.remaining / 1000)} {t.seconds}</span>}</div>
      <progress max={round.targets.length} value={round.results.length} aria-label={t.progress} />
      <div className={styles.controls}><button type="button" disabled={phase === 'hit' || phase === 'paused'} onClick={() => { stop(); dispatch({ type: 'pause' }); }}><Pause size={18} aria-hidden="true" />{t.pause}</button><button type="button" onClick={() => start(round.targets, !!original)}><RotateCcw size={18} aria-hidden="true" />{t.restart}</button></div>
      {phase === 'paused' ? <AppCard className={styles.paused}><h2>{t.paused}</h2><p>{t.pauseNote}</p><button ref={resumeButton} type="button" className={styles.primary} onClick={() => dispatch({ type: 'resume' })}>{t.resume}</button></AppCard> : target && <>
        <AppCard className={`${styles.stage} ${phase === 'hit' ? `${styles.hit} ${styles.correct}` : wrong ? styles.wrong : ''}`} data-game-stage data-kind={target.kind} data-result={phase === 'hit' ? 'correct' : wrong ? 'wrong' : undefined}>
          {phase === 'hit' && <span aria-hidden="true" className={`${styles.badge} ${styles.badgeCorrect}`}><Check size={26} strokeWidth={3} /></span>}
          {wrong && <span aria-hidden="true" className={`${styles.badge} ${styles.badgeWrong}`}><X size={26} strokeWidth={3} /></span>}
          <p>{t.prompt} <b>{target.kind}</b></p><span lang="ja" className={styles.target} data-game-target>{target.item.character}</span>
          {phase === 'hit' ? <p role="status">{t.hit}</p> : <Crosshair size={26} aria-hidden="true" className={styles.crosshair} />}
          {phase === 'hit' && <span aria-hidden="true" className={styles.projectile} />}
        </AppCard>
        {phase === 'playing' && <form className={styles.fireForm} onSubmit={submit}>
          <label htmlFor={`${gameId}-answer`}>{t.input} · {target.kind}</label>
          <div><input ref={input} id={`${gameId}-answer`} name="kanji-game-answer" placeholder={t.placeholder} maxLength={100} autoComplete="off" autoCapitalize="none" spellCheck={false} value={round.draft} onChange={event => dispatch({ type: 'draft', value: event.target.value })} onCompositionStart={() => { composing.current = true; }} onCompositionEnd={() => { composing.current = false; }} onKeyDown={event => { if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault(); }} /><button type="submit" className={styles.primary} disabled={!round.draft.trim()}><Crosshair size={18} aria-hidden="true" />{t.fire}</button></div>
          <button type="button" onClick={() => { if (!composing.current) dispatch({ type: 'skip' }); }}>{t.skip}</button>
        </form>}
        {phase === 'feedback' && latest && <section className={styles.feedback}>
          <h2 aria-live="polite">{outcomeText(latest.outcome)}</h2><p>{t.submitted}: {latest.submitted || '—'}</p>
          <button ref={nextButton} type="button" className={styles.primary} onClick={next}>{t.next}</button>
          <AnswerDetails target={target} speech={speech} labels={t} />
          <button type="button" onClick={next}>{t.next}</button>
        </section>}
      </>}
    </>}
    <footer className={styles.footer}><a href={`https://github.com/evanclan/OpenJLPT/tree/${snapshot.revision}`}>OpenJLPT · CC BY-SA 4.0</a><span>EDRDG · KANJIDIC2 / JMdict · Tatoeba CC BY 2.0 FR</span></footer>
  </section>;
}
