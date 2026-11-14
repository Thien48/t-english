"use client";

import { useEffect, useId, useReducer, useRef, useState } from "react";
import { ArrowLeft, Check, Quote, RotateCcw, Volume2 } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { wordReviewCopy } from "@/i18n/word-review";
import { readingWordCopy } from "@/i18n/reading-words";
import { useQuizSpeech } from "@/features/ipa/use-quiz-speech";
import type { WordNote } from "../word-notes-api";
import { WordPartOfSpeech } from "./word-part-of-speech";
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

export function WordReview({ notes, onClose, onEnriched }: { notes: WordNote[]; onClose: () => void; onEnriched?: (note: WordNote) => void }) {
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
  const [parts, setParts] = useState<Record<string, string>>({});
  return <dialog ref={dialog} className={styles.dialog} aria-labelledby={id} aria-describedby={id + "-session"} lang={locale} onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className={styles.top}>
      <header className={styles.header}><button ref={close} type="button" aria-label={t.close} onClick={onClose}><ArrowLeft size={20} aria-hidden="true" /></button><h2 id={id}><span aria-hidden="true">Flashcard</span><span className={styles.srOnly}>{t.title}</span></h2></header>
      <div className={styles.progressGroup}>
        <p id={id + "-session"} className={styles.srOnly}>{t.session}</p>
        <p role="status" className={styles.progress}>{t.progress}: {round.remembered}/{total} · {t.remaining}: {round.queue.length}</p>
        {total > 0 && <progress className={styles.bar} value={round.remembered} max={total} aria-label={t.progress} />}
      </div>
    </div>
    <div className={styles.content} data-flashcard-content>
      {card ? <div className={round.revealed ? styles.card + " " + styles.back : styles.card} data-app-card="accent" data-flashcard-face={round.revealed ? "back" : "front"}>
        <svg className={styles.waves} viewBox="0 0 560 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30C130-20 225 125 390 58S530 15 560 4V90H0Z" /><path d="M0 53C170 5 270 133 440 66S530 35 560 24V90H0Z" /></svg>
        <WordPartOfSpeech key={card.id} autoLookup={!(card.id in parts)} note={parts[card.id] ? { ...card, partOfSpeech: parts[card.id] } : card} onEnriched={note => { setParts(current => ({ ...current, [note.id]: note.partOfSpeech ?? "" })); onEnriched?.(note); }} />
        <h3 lang="en">{card.term}</h3>
        <div className={styles.pronunciation}><p className={styles.ipa}>{card.ipa || w.noIpa}</p>
        <div className={styles.audio}><button title={w.voice} type="button" disabled={!!speech.playingWord} onClick={() => speech.speak(card.term)}><Volume2 size={18} aria-hidden="true" /><span className={styles.srOnly}>{speech.playingWord ? w.playing : w.play}</span></button></div></div>
        {speech.audioError && <p role="alert">{w.audioError}</p>}
        {round.revealed && <div className={styles.answer} ref={answer} tabIndex={-1} role="region" aria-label={w.meaning}>
          <p className={styles.mainMeaning} lang={meaningLocale}>{meaning || fallback}</p>
          {card.meaningVi && meaningLocale !== "vi" && <p lang="vi" className={styles.vietnamese}>{card.meaningVi}</p>}
          {card.meaningEn && card.meaningEn !== (meaning || fallback) && <div className={styles.definition}><span>{w.englishMeaning}</span><p lang="en">{card.meaningEn}</p></div>}
          {!meaning && <p className={styles.fallback}>{t.fallback}</p>}
          {card.example && <div className={styles.exampleGroup}><span>{w.example}</span><p className={styles.example} lang="en"><Quote size={18} aria-hidden="true" />{card.example}</p></div>}
        </div>}
      </div> : <div className={styles.card + " " + styles.finished}>
        <h3 tabIndex={-1} ref={finish}>{total ? t.complete : t.empty}</h3>{total > 0 && <><p>{t.summary}</p><button type="button" onClick={() => { speech.stop(); dispatch({ type: "restart", notes: initial.current }); }}>{t.restart}</button></>}
      </div>}
    </div>
    <footer className={styles.footer}>
      {card && (!round.revealed
        ? <button className={styles.reveal} ref={reveal} type="button" onClick={() => dispatch({ type: "reveal" })}><RotateCcw size={17} aria-hidden="true" />{t.reveal}</button>
        : <div className={styles.actions}><button type="button" onClick={() => grade("again")}><RotateCcw size={17} aria-hidden="true" />{t.again}</button><button className={styles.primary} type="button" onClick={() => grade("known")}><Check size={17} aria-hidden="true" />{t.known}</button></div>)}
      <p className={styles.srOnly}>{w.voice}</p>
    </footer>
  </dialog>;
}
