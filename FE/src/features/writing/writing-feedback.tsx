"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useGuest } from "@/features/guest/guest-context";
import { useLocale } from "@/i18n/locale-provider";
import { writingFeedbackCopy } from "@/i18n/writing-feedback";
import { maxFeedbackRequestChars, maxFeedbackTextChars, type FeedbackCorrection, type FeedbackGoal, type FeedbackLevel } from "./feedback-contract";
import { applyFeedbackCorrection } from "./feedback-text";
import { MarkedText } from "./marked-text";
import { CorrectionCard } from "./correction-card";
import { UpgradeView } from "./upgrade-view";
import { useWritingFeedback } from "./use-writing-feedback";
import styles from "./writing-feedback.module.css";

/** Off unless the build turns it on: the only provider so far is refused in production (AI-003). Display only, the server decides. */
export const writingFeedbackEnabled = () => process.env.NEXT_PUBLIC_WRITING_FEEDBACK === "true";

type Working = { text: string; corrections: readonly FeedbackCorrection[] };

export function WritingFeedback({ draft, onDraftChange, level, reviewing, onReviewChange, onLookUp }: {
  draft: string; onDraftChange: (text: string) => void; level: FeedbackLevel; reviewing: boolean;
  onReviewChange: (reviewing: boolean) => void; onLookUp?: (word: string) => void;
}) {
  const { locale } = useLocale();
  const copy = writingFeedbackCopy[locale];
  const guest = useGuest();
  const { state, submit, cancel } = useWritingFeedback();
  const [consent, setConsent] = useState(false);
  const [request, setRequest] = useState("");
  const [working, setWorking] = useState<Working | null>(null);
  const [dismissed, setDismissed] = useState<readonly string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [focusSerial, setFocusSerial] = useState(0);
  const [inputError, setInputError] = useState("");
  const [lastGoal, setLastGoal] = useState<FeedbackGoal>("correct");
  const firstGoal = (goal: FeedbackGoal): FeedbackGoal => request.trim() ? "auto" : goal;
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const reviewToggle = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (state.kind === "result") heading.current?.focus(); }, [state.kind]);

  /** `auto` lets the router read the request. Choosing a goal after "unsure", or a retry, must not send the request again. */
  async function send(goal: FeedbackGoal) {
    if (guest || !consent) return;
    if (!draft.trim()) { setInputError(copy.empty); return; }
    if (draft.length > maxFeedbackTextChars) { setInputError(copy.tooLong(maxFeedbackTextChars)); return; }
    setInputError(""); setWorking(null); setDismissed([]); setSelected(null); onReviewChange(false);
    const sent = goal === "auto" ? { goal, request: request.trim() } : { goal };
    setLastGoal(goal);
    const value = await submit({ text: draft, level, locale: locale === "ja" ? "en" : locale, ...sent, consent: true });
    if (value && (value.status === "ok" || value.status === "partial" || value.status === "no_errors")) onReviewChange(true);
  }

  const response = state.kind === "result" ? state.value : null;
  const reviewed = response && (response.status === "ok" || response.status === "partial" || response.status === "no_errors") ? response : null;
  const shownText = working?.text ?? reviewed?.reviewedText ?? "";
  const corrections = working?.corrections ?? reviewed?.corrections ?? [];
  const visible = corrections.filter(item => !dismissed.includes(item.id));
  // The server only trims and removes invisible characters, so the reviewed text may differ from the draft without being older.
  const stale = Boolean(reviewed && state.kind === "result" && draft !== (working?.text ?? state.submittedText));

  function apply(id: string) {
    if (stale || !reviewed) return;
    const next = applyFeedbackCorrection(shownText, corrections, id);
    if (!next) return;
    reviewToggle.current?.focus();
    setWorking(next); onDraftChange(next.text);
    setSelected(null);
  }

  return <section className={styles.panel} aria-labelledby={`${id}-title`}>
    <h3 id={`${id}-title`} ref={heading} tabIndex={-1}>{copy.title}</h3>
    <p className={styles.note}>{copy.note}</p>
    {guest ? <p className={styles.note}>{copy.signedOut} <Link href="/login" prefetch={false}>{copy.signIn}</Link></p> : <>
      <label className={styles.field}><span>{copy.request}</span><span className={styles.note}>{copy.requestHint}</span>
        <input type="text" aria-label={copy.request} value={request} maxLength={maxFeedbackRequestChars} onChange={event => setRequest(event.target.value)} /></label>
      <label className={styles.consent}><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} /><span>{copy.consent}</span></label>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} disabled={!consent || state.kind === "loading"} onClick={() => void send(firstGoal("correct"))}>{copy.correct}</button>
        <button type="button" className={styles.secondary} disabled={!consent || state.kind === "loading"} onClick={() => void send(firstGoal("coach"))}>{copy.coach}</button>
      </div>
    </>}
    {inputError && <p role="alert">{inputError}</p>}
    {state.kind === "loading" && <div role="status" className={styles.status}><p>{copy.loading}</p><button type="button" className={styles.secondary} onClick={cancel}>{copy.cancel}</button></div>}
    {state.kind === "cancelled" && <p role="status">{copy.cancelled}</p>}
    {state.kind === "error" && <p role="alert">{state.status === 401 ? <>{copy.signedOut} <Link href="/login" prefetch={false}>{copy.signIn}</Link></> : state.status === 429 ? copy.limit : state.status === 503 ? copy.unavailable : copy.failed}</p>}
    {response?.status === "cannot_assess" && <p role="status">{copy.cannot[response.reason]}</p>}
    {response?.status === "unsure" && <div role="status"><p>{copy.unsure}</p><div className={styles.actions}>
      <button type="button" className={styles.primary} disabled={!consent} onClick={() => void send("correct")}>{copy.correct}</button>
      <button type="button" className={styles.secondary} disabled={!consent} onClick={() => void send("coach")}>{copy.coach}</button>
    </div></div>}
    {reviewed && <div className={styles.result}>
      {stale && <p role="status" className={styles.stale}>{copy.stale}</p>}
      {reviewed.status === "no_errors" && <p role="status">{copy.noErrors}</p>}
      {reviewed.status === "partial" && <div role="status"><p>{copy.partial}</p><ul>{reviewed.missing.map((part, index) => <li key={index}>{copy.missing(part.part, part.paragraph)}</li>)}</ul>
        <button type="button" className={styles.secondary} disabled={!consent} onClick={() => void send(lastGoal)}>{copy.retry}</button></div>}
      {reviewing && <><h4>{copy.reviewed}</h4><MarkedText text={shownText} corrections={visible} locale={locale} onSelect={id => { setSelected(id); setFocusSerial(n => n + 1); }} /></>}
      <button ref={reviewToggle} type="button" className={styles.secondary} onClick={() => onReviewChange(!reviewing)}>{reviewing ? copy.keepEditing : copy.reviewed}</button>
      {visible.length > 0 && <section aria-label={copy.title} className={styles.cards}>
        {visible.map((item, index) => <CorrectionCard key={item.id} correction={item} number={index + 1} locale={locale} stale={stale} focusSerial={focusSerial}
          active={selected === item.id} onApply={apply} onDismiss={id => { reviewToggle.current?.focus(); setDismissed(list => [...list, id]); setSelected(null); }} onLookUp={onLookUp} />)}
      </section>}
      {reviewed.level && <section className={styles.detail}><h4>{copy.level}: {reviewed.level.estimate}</h4><p>{reviewed.level.reason}</p></section>}
      <UpgradeView locale={locale} upgrade={reviewed.upgrade} vocabulary={reviewed.vocabulary} />
    </div>}
  </section>;
}
