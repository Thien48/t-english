"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, Quote, Volume2 } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { readingWordCopy } from "@/i18n/reading-words";
import { wordDueReviewCopy } from "@/i18n/word-due-review";
import { useQuizSpeech } from "@/features/ipa/use-quiz-speech";
import { getReviewQueue, isReviewQueue, rateWordNote, reviewRatings, WordApiError, type ReviewCard, type ReviewRating } from "../word-notes-api";
import styles from "./word-review.module.css";
import due from "./due-review.module.css";

type Status = "loading" | "ready" | "error" | "expired";

/**
 * VOCAB-008 review session: serves only words the server says are due today, one card at a time. The learner
 * reveals the answer and rates recall; the server applies the SM-2 rule and returns the next due date.
 */
export function DueReview({ onClose }: { onClose: (reviewed: number) => void }) {
  const { locale } = useLocale();
  const t = wordDueReviewCopy[locale];
  const w = readingWordCopy[locale];
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null), close = useRef<HTMLButtonElement>(null);
  const answer = useRef<HTMLDivElement>(null), revealButton = useRef<HTMLButtonElement>(null), doneHeading = useRef<HTMLHeadingElement>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [cards, setCards] = useState<ReviewCard[]>([]);
  const [dueLeft, setDueLeft] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<"conflict" | "rateError" | null>(null);
  const [attempt, setAttempt] = useState(0);
  const reviewedRef = useRef(0);
  const speech = useQuizSpeech();
  const card = cards[0];

  const finish = useCallback(() => { speech.stop(); onClose(reviewedRef.current); }, [onClose, speech]);

  useEffect(() => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const node = dialog.current, overflow = document.body.style.overflow;
    node?.showModal(); close.current?.focus(); document.body.style.overflow = "hidden";
    return () => { node?.close(); document.body.style.overflow = overflow; if (trigger?.isConnected) trigger.focus(); };
  }, []);

  // Load (or reload after the batch is used up) the server's due queue.
  useEffect(() => {
    if (cards.length) return;
    const controller = new AbortController();
    getReviewQueue(20, controller.signal).then(value => {
      if (!isReviewQueue(value)) throw new Error("Unexpected review queue");
      setCards(value.items); setDueLeft(value.dueToday); setRevealed(false); setStatus("ready");
    }).catch(error => {
      if (controller.signal.aborted) return;
      setStatus(error instanceof WordApiError && error.status === 401 ? "expired" : "error");
    });
    return () => controller.abort();
  }, [cards.length, attempt]);

  useEffect(() => {
    if (status !== "ready") return;
    if (revealed) answer.current?.focus();
    else (revealButton.current ?? doneHeading.current)?.focus();
  }, [revealed, status, card?.note.id]);

  const rate = useCallback(async (rating: ReviewRating) => {
    if (!card || !revealed || saving) return;
    setSaving(true); setNotice(null); speech.stop();
    try {
      await rateWordNote(card.note.id, rating);
      reviewedRef.current += 1; setReviewed(reviewedRef.current);
      setDueLeft(value => Math.max(0, value - 1));
      setCards(list => list.slice(1)); setRevealed(false);
    } catch (error) {
      if (error instanceof WordApiError && error.status === 409) { setNotice("conflict"); setDueLeft(value => Math.max(0, value - 1)); setCards(list => list.slice(1)); setRevealed(false); }
      else if (error instanceof WordApiError && error.status === 401) setStatus("expired");
      else setNotice("rateError");
    } finally { setSaving(false); }
  }, [card, revealed, saving, speech]);

  function onKeyDown(event: React.KeyboardEvent) {
    if (!revealed || saving || event.altKey || event.ctrlKey || event.metaKey) return;
    const index = ["1", "2", "3", "4"].indexOf(event.key);
    if (index >= 0) { event.preventDefault(); void rate(reviewRatings[index]); }
  }

  const note = card?.note;
  const meaning = note ? (locale === "vi" ? note.meaningVi : locale === "es" ? note.meaningEs : note.meaningEn) || note.meaningEn || note.meaningVi || note.meaningEs : "";
  const finished = status === "ready" && !card;

  return <dialog ref={dialog} className={styles.dialog} aria-labelledby={id} lang={locale} onKeyDown={onKeyDown}
    onCancel={event => { event.preventDefault(); finish(); }}>
    <div className={styles.top}>
      <header className={styles.header}>
        <button ref={close} type="button" aria-label={t.close} onClick={finish}><ArrowLeft size={20} aria-hidden="true" /></button>
        <h2 id={id}>{t.title}</h2>
      </header>
      <div className={styles.progressGroup}>
        <p role="status" className={styles.progress}>{t.progress(reviewed, dueLeft)}</p>
        {reviewed + dueLeft > 0 && <progress className={styles.bar} value={reviewed} max={reviewed + dueLeft} aria-label={t.progress(reviewed, dueLeft)} />}
      </div>
    </div>
    <div className={styles.content} data-flashcard-content>
      {status === "loading" && <p role="status">{w.load}</p>}
      {status === "error" && <div role="alert" className={due.message}><p>{t.loadError}</p><button type="button" onClick={() => { setStatus("loading"); setAttempt(value => value + 1); }}>{t.retry}</button></div>}
      {status === "expired" && <p role="alert" className={due.message}>{w.expired} <Link href="/login">{w.login}</Link></p>}
      {status === "ready" && note && <div className={revealed ? `${styles.card} ${styles.back}` : styles.card} data-app-card="accent" data-flashcard-face={revealed ? "back" : "front"}>
        <h3 lang="en">{note.term}</h3>
        <div className={styles.pronunciation}><p className={styles.ipa}>{note.ipa || w.noIpa}</p>
          <div className={styles.audio}><button title={w.voice} type="button" disabled={!!speech.playingWord} onClick={() => speech.speak(note.term)}><Volume2 size={18} aria-hidden="true" /><span className={styles.srOnly}>{speech.playingWord ? w.playing : w.play}</span></button></div></div>
        {speech.audioError && <p role="alert">{w.audioError}</p>}
        {revealed && <div className={styles.answer} ref={answer} tabIndex={-1} role="region" aria-label={w.meaning}>
          <p className={styles.mainMeaning}>{meaning}</p>
          {note.meaningVi && locale !== "vi" && <p lang="vi" className={styles.vietnamese}>{note.meaningVi}</p>}
          {note.example && <div className={styles.exampleGroup}><span>{w.example}</span><p className={styles.example} lang="en"><Quote size={18} aria-hidden="true" />{note.example}</p></div>}
        </div>}
      </div>}
      {finished && <div className={`${styles.card} ${styles.finished}`}>
        <h3 tabIndex={-1} ref={doneHeading}>{reviewed ? t.done : t.empty}</h3>
        {reviewed > 0 && <p>{t.doneSummary(reviewed)}</p>}
        <button type="button" onClick={finish}>{t.close}</button>
      </div>}
      {notice && <p role={notice === "rateError" ? "alert" : "status"} className={due.message}>{t[notice]}</p>}
    </div>
    <footer className={styles.footer}>
      {status === "ready" && card && (!revealed
        ? <button className={styles.reveal} ref={revealButton} type="button" onClick={() => setRevealed(true)}><Eye size={17} aria-hidden="true" />{t.reveal}</button>
        : <div className={due.ratings} role="group" aria-label={t.prompt}>
          {reviewRatings.map((rating, index) => <button key={rating} type="button" data-rating={rating} disabled={saving} aria-keyshortcuts={String(index + 1)}
            onClick={() => void rate(rating)}>
            <strong>{t.ratings[rating]}</strong><span>{t.interval(card.reviewPreview[rating])}</span>
          </button>)}
        </div>)}
      <p className={styles.srOnly}>{t.keys}</p>
    </footer>
  </dialog>;
}
