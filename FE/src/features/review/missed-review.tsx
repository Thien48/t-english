"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, X } from "lucide-react";
import { OptionFeedbackText } from "@/components/option-feedback";
import { KanjiFurigana } from "@/features/japanese/kanji-furigana";
import { localizedText } from "@/features/lesson-content";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale, type LearningContentLocale } from "@/i18n/messages";
import { missedReviewCopy } from "@/i18n/missed-review";
import styles from "@/features/vocabulary/components/word-review.module.css";
import own from "./missed-review.module.css";
import { resolveMissedItem, type ResolvedItem } from "./item-catalog";
import { getMissedQueue, isMissedQueue, MissedItemApiError, rateMissedItem, removeMissedItem, type ReviewRating } from "./missed-items-api";

type Status = "loading" | "ready" | "error" | "expired";
type Entry = { item: ResolvedItem; preview: Record<ReviewRating, number> };
type Texts = Partial<Record<LearningContentLocale, string>>;

/**
 * REVIEW-001 session: serves only missed questions the server says are due today. The learner answers again, sees the
 * same "why wrong, why right" feedback as in the lesson, then rates it. A wrong answer can only be scheduled again soon;
 * a right one chooses Hard, Good or Easy. A key the catalog no longer has is dropped and removed from the schedule.
 */
export function MissedReview({ onClose }: { onClose: (practised: number) => void }) {
  const { locale } = useLocale();
  const t = missedReviewCopy[locale];
  const contentLocale = learningContentLocale(locale);
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null), close = useRef<HTMLButtonElement>(null);
  const feedback = useRef<HTMLDivElement>(null), promptHeading = useRef<HTMLHeadingElement>(null), checkButton = useRef<HTMLButtonElement>(null), doneHeading = useRef<HTMLHeadingElement>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [cards, setCards] = useState<Entry[]>([]);
  const [dueLeft, setDueLeft] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [practised, setPractised] = useState(0);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<"conflict" | "rateError" | null>(null);
  const [attempt, setAttempt] = useState(0);
  const practisedRef = useRef(0), loadNext = useRef(true), orphanReloads = useRef(0);
  const card = cards[0];

  const finish = useCallback(() => onClose(practisedRef.current), [onClose]);

  useEffect(() => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const node = dialog.current, overflow = document.body.style.overflow;
    node?.showModal(); close.current?.focus(); document.body.style.overflow = "hidden";
    return () => { node?.close(); document.body.style.overflow = overflow; if (trigger?.isConnected) trigger.focus(); };
  }, []);

  // Load the due queue on mount and again whenever a batch is used up (`loadNext`). Cleanup re-arms a load that was cut short,
  // so React Strict Mode's second mount still loads. A batch made only of removed content reloads at most three times.
  useEffect(() => {
    if (cards.length || !loadNext.current) return;
    loadNext.current = false;
    const controller = new AbortController();
    let settled = false;
    getMissedQueue(20, controller.signal).then(async value => {
      if (!isMissedQueue(value)) throw new Error("Unexpected missed queue");
      const resolved = await Promise.all(value.items.map(async entry => ({ entry, item: await resolveMissedItem(entry.itemKey) })));
      if (controller.signal.aborted) return;
      settled = true;
      const usable = resolved.filter((row): row is { entry: typeof row.entry; item: ResolvedItem } => row.item !== null).map(row => ({ item: row.item, preview: row.entry.reviewPreview }));
      for (const row of resolved) if (!row.item) void removeMissedItem(row.entry.itemKey).catch(() => undefined); // renamed or removed content
      setCards(usable); setDueLeft(Math.max(0, value.dueToday - (value.items.length - usable.length))); setChosen(null); setChecked(false); setStatus("ready");
      if (!usable.length && value.items.length && orphanReloads.current < 3) { orphanReloads.current += 1; loadNext.current = true; setAttempt(count => count + 1); }
    }).catch(error => {
      if (controller.signal.aborted) return;
      settled = true;
      setStatus(error instanceof MissedItemApiError && error.status === 401 ? "expired" : "error");
    });
    return () => { controller.abort(); if (!settled) loadNext.current = true; };
  }, [cards.length, attempt]);

  useEffect(() => {
    if (status !== "ready") return;
    if (checked) feedback.current?.focus();
    else (promptHeading.current ?? doneHeading.current)?.focus(); // the Check button is disabled until an option is chosen
  }, [checked, status, card?.item.key]);

  const remaining = cards.length;
  const next = useCallback((counted: boolean) => {
    if (counted) { practisedRef.current += 1; setPractised(practisedRef.current); }
    if (remaining <= 1) loadNext.current = true; // the batch is used up: ask the server whether more are due
    setDueLeft(value => Math.max(0, value - 1)); setCards(list => list.slice(1)); setChosen(null); setChecked(false);
  }, [remaining]);

  const rate = useCallback(async (rating: ReviewRating) => {
    if (!card || !checked || saving) return;
    setSaving(true); setNotice(null);
    try { await rateMissedItem(card.item.key, rating); next(true); }
    catch (error) {
      if (error instanceof MissedItemApiError && error.status === 409) { setNotice("conflict"); next(false); }
      else if (error instanceof MissedItemApiError && error.status === 401) setStatus("expired");
      else setNotice("rateError");
    } finally { setSaving(false); }
  }, [card, checked, saving, next]);

  const item = card?.item;
  const correct = item !== undefined && checked && chosen === item.correctIndex;
  const finished = status === "ready" && !card;
  const render = (text: Texts) => localizedText(text, contentLocale);
  const ja = item?.language === "ja", lang = ja ? "ja" : "en"; // Japanese items: furigana text, Vietnamese notes
  const plain = (text: string) => text.replace(/\{([^{}|]+)\|[^}]+\}/g, "$1");

  return <dialog ref={dialog} className={styles.dialog} aria-labelledby={id} lang={locale} onCancel={event => { event.preventDefault(); finish(); }}>
    <div className={styles.top}>
      <header className={styles.header}>
        <button ref={close} type="button" aria-label={t.close} onClick={finish}><ArrowLeft size={20} aria-hidden="true" /></button>
        <h2 id={id}>{t.title}</h2>
      </header>
      <div className={styles.progressGroup}>
        <p role="status" className={styles.progress}>{t.progress(practised, dueLeft)}</p>
        {practised + dueLeft > 0 && <progress className={styles.bar} value={practised} max={practised + dueLeft} aria-label={t.progress(practised, dueLeft)} />}
      </div>
    </div>
    <div className={styles.content} data-flashcard-content>
      {status === "loading" && <p role="status" aria-busy="true">{t.loading}</p>}
      {status === "error" && <div role="alert"><p>{t.loadError}</p><button type="button" onClick={() => { loadNext.current = true; setStatus("loading"); setAttempt(value => value + 1); }}>{t.retry}</button></div>}
      {status === "expired" && <p role="alert">{t.expired} <Link href="/login">{t.login}</Link></p>}
      {status === "ready" && item && <div className={own.question} data-testid="missed-question">
        <p className={own.source} lang={lang}>{t.lessonFrom(plain(item.lessonTitle))}</p>
        {item.context && <details className={own.context}><summary>{t.showText}</summary><p lang={lang}>{ja ? <KanjiFurigana text={item.context} /> : item.context}</p></details>}
        <h3 className={own.prompt} lang={lang} ref={promptHeading} tabIndex={-1}>{ja ? <KanjiFurigana text={item.prompt} /> : item.prompt}</h3>
        <fieldset className={own.options} disabled={checked}>
          <legend>{t.choose}</legend>
          {item.options.map((option, index) => {
            const state = !checked ? undefined : index === item.correctIndex ? "key" : index === chosen ? "wrong" : undefined;
            return <label key={option} className={own.option} data-state={state}>
              <input type="radio" name={`missed-${item.key}`} value={index} checked={chosen === index} onChange={() => setChosen(index)} />
              <span lang={lang}>{ja ? <KanjiFurigana text={option} /> : option}</span>
              {state === "key" && <span className={own.mark}><Check size={16} aria-hidden="true" />{t.correctAnswer}</span>}
              {state === "wrong" && <span className={own.mark}><X size={16} aria-hidden="true" />{t.yourAnswer}</span>}
            </label>;
          })}
        </fieldset>
        {checked && chosen !== null && <div className={own.feedback} ref={feedback} tabIndex={-1} role="region" aria-label={correct ? t.correct : t.incorrect}>
          <strong className={own.verdict}>{correct ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}{correct ? t.correct : t.incorrect}</strong>
          {ja
            ? <OptionFeedbackText<string> item={{ answer: item.correctIndex, explanation: item.explanation as string, optionNotes: item.optionNotes as readonly (string | null)[] | undefined, explanationBy: item.explanationBy, optionNotesBy: item.optionNotesBy }} chosen={chosen} render={text => text} lang="vi" />
            : <OptionFeedbackText<Texts> item={{ answer: item.correctIndex, explanation: item.explanation as Texts, optionNotes: item.optionNotes as readonly (Texts | null)[] | undefined }} chosen={chosen} render={text => render(text)} lang={contentLocale} />}
          {item.evidence && <p className={own.evidence} lang="en"><strong>{t.evidence}:</strong> {item.evidence}</p>}
        </div>}
      </div>}
      {finished && <div className={`${styles.card} ${styles.finished}`}>
        <h3 tabIndex={-1} ref={doneHeading}>{practised ? t.done : t.empty}</h3>
        {practised > 0 && <p>{t.doneSummary(practised)}</p>}
        <button type="button" onClick={finish}>{t.close}</button>
      </div>}
      {notice && <p role={notice === "rateError" ? "alert" : "status"} className={own.notice}>{t[notice]}</p>}
    </div>
    <footer className={styles.footer}>
      {status === "ready" && card && (!checked
        ? <button className={styles.reveal} ref={checkButton} type="button" disabled={chosen === null} onClick={() => setChecked(true)}><Check size={17} aria-hidden="true" />{t.check}</button>
        : correct
          ? <div className={own.actions} role="group" aria-label={t.ratePrompt}>
            {(["hard", "good", "easy"] as const).map(rating => <button key={rating} type="button" data-rating={rating} disabled={saving} onClick={() => void rate(rating)}>
              <strong>{t.ratings[rating]}</strong><span>{t.interval(card.preview[rating])}</span></button>)}
          </div>
          : <div className={`${own.actions} ${own.single}`}>
            <button type="button" data-rating="again" disabled={saving} onClick={() => void rate("again")}><strong>{t.nextAgain}</strong><span>{t.interval(card.preview.again)}</span></button>
          </div>)}
    </footer>
  </dialog>;
}
