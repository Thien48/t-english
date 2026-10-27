"use client";

import { useEffect, useId, useReducer, useRef } from "react";
import { Check, RotateCcw, Volume2, X } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { wordReviewCopy } from "@/i18n/word-review";
import { readingWordCopy } from "@/i18n/reading-words";
import { useQuizSpeech } from "@/features/ipa/use-quiz-speech";
import type { WordNote } from "../word-notes-api";
import styles from "./word-review.module.css";

type Round = { queue: WordNote[]; remembered: number; revealed: boolean; turns: number };
type Action = { type: "reveal" | "known" | "again" } | { type: "restart"; notes: WordNote[] };
function start(notes: WordNote[]): Round { return { queue: [...notes], remembered: 0, revealed: false, turns: 0 }; }
function advance(state: Round, action: Action): Round {
  if (action.type === "restart") return { ...start(action.notes), turns: state.turns + 1 };
  if (!state.queue.length) return state;
  if (action.type === "reveal") return { ...state, revealed: true };
  if (!state.revealed) return state; // A repeated activation cannot grade the next hidden card.
  return { queue: action.type === "again" ? [...state.queue.slice(1), state.queue[0]] : state.queue.slice(1), remembered: state.remembered + (action.type === "known" ? 1 : 0), revealed: false, turns: state.turns + 1 };
}

export function WordReview({ notes, onClose }: { notes: WordNote[]; onClose: () => void }) {
  // Snapshot the explicitly loaded words for a stable, session-only round.
  const initial = useRef(notes); const [round, dispatch] = useReducer(advance, notes, start);
  const { locale } = useLocale(); const t = wordReviewCopy[locale]; const w = readingWordCopy[locale];
  const id = useId(); const dialog = useRef<HTMLDialogElement>(null); const close = useRef<HTMLButtonElement>(null);
  const answer = useRef<HTMLDivElement>(null); const reveal = useRef<HTMLButtonElement>(null); const finish = useRef<HTMLHeadingElement>(null);
  const speech = useQuizSpeech(); const card = round.queue[0]; const total = round.queue.length + round.remembered;
  useEffect(() => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const node = dialog.current; const overflow = document.body.style.overflow;
    node?.showModal(); close.current?.focus(); document.body.style.overflow = "hidden";
    return () => { node?.close(); document.body.style.overflow = overflow; if (trigger?.isConnected) trigger.focus(); };
  }, []);
  useEffect(() => { if (round.revealed) answer.current?.focus(); else if (round.turns > 0) (reveal.current ?? finish.current)?.focus(); }, [round.turns, round.revealed]);
  function grade(type: "known" | "again") { speech.stop(); dispatch({ type }); }
  const meaning = card ? (locale === "vi" ? card.meaningVi : locale === "es" ? card.meaningEs : card.meaningEn) : "";
  const fallback = card?.meaningEn || card?.meaningVi || card?.meaningEs;
  const meaningLocale = meaning ? locale : card?.meaningEn ? "en" : card?.meaningVi ? "vi" : "es";
  return <dialog ref={dialog} className={styles.dialog} aria-labelledby={id} aria-describedby={`${id}-session`} lang={locale} onCancel={event => { event.preventDefault(); onClose(); }}>
    <header className={styles.header}><h2 id={id}>{t.title}</h2><button ref={close} type="button" aria-label={t.close} onClick={onClose}><X size={20} aria-hidden="true" /></button></header>
    <p id={`${id}-session`} className={styles.hint}>{t.session}</p>
    <p role="status" className={styles.progress}>{t.progress}: {round.remembered}/{total} · {t.remaining}: {round.queue.length}</p>
    {total > 0 && <progress className={styles.bar} value={round.remembered} max={total} aria-label={t.progress} />}
    {card ? <>
      <div className={styles.card}>
        <p className={styles.hint}>{t.prompt}</p><h3 lang="en">{card.term}</h3>
        <div className={styles.audio}><button type="button" disabled={!!speech.playingWord} onClick={() => speech.speak(card.term)}><Volume2 size={17} aria-hidden="true" />{speech.playingWord ? w.playing : w.play}</button>{speech.playingWord && <button type="button" onClick={speech.stop}>{w.stop}</button>}</div>
        {speech.audioError && <p role="alert">{w.audioError}</p>}
        {round.revealed ? <div className={styles.answer} ref={answer} tabIndex={-1} role="region" aria-label={w.meaning}>
          <p className={styles.ipa}>{card.ipa || w.noIpa}</p><p lang={meaningLocale}>{meaning || fallback}</p>
          {!meaning && <p className={styles.hint}>{t.fallback}</p>}{card.example && <p className={styles.example} lang="en">{card.example}</p>}
        </div> : <button className={styles.reveal} ref={reveal} type="button" onClick={() => dispatch({ type: "reveal" })}>{t.reveal}</button>}
      </div>
      {round.revealed && <div className={styles.actions}><button type="button" onClick={() => grade("again")}><RotateCcw size={17} aria-hidden="true" />{t.again}</button><button className={styles.primary} type="button" onClick={() => grade("known")}><Check size={17} aria-hidden="true" />{t.known}</button></div>}
      <p className={styles.hint}>{w.voice}</p>
    </> : <div className={styles.card}>
      <h3 tabIndex={-1} ref={finish}>{total ? t.complete : t.empty}</h3>{total > 0 && <><p>{t.summary}</p><button type="button" onClick={() => { speech.stop(); dispatch({ type: "restart", notes: initial.current }); }}>{t.restart}</button></>}
    </div>}
  </dialog>;
}
