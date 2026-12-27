"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, CircleAlert, LoaderCircle, MessageSquareText } from "lucide-react";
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
  const [revealed, setRevealed] = useState<readonly string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [focusSerial, setFocusSerial] = useState(0);
  const [inputError, setInputError] = useState("");
  const [lastGoal, setLastGoal] = useState<FeedbackGoal>("correct");
  const firstGoal = (goal: FeedbackGoal): FeedbackGoal => request.trim() ? "auto" : goal;
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const finishedHeading = useRef<HTMLHeadingElement>(null);
  const reviewToggle = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (state.kind === "result") heading.current?.focus(); }, [state.kind]);

  /** `auto` lets the router read the request. Choosing a goal after "unsure", or a retry, must not send the request again. */
  async function send(goal: FeedbackGoal) {
    if (guest || !consent) return;
    if (!draft.trim()) { setInputError(copy.empty); return; }
    if (draft.length > maxFeedbackTextChars) { setInputError(copy.tooLong(maxFeedbackTextChars)); return; }
    setInputError(""); setWorking(null); setDismissed([]); setRevealed([]); setSelected(null); setFocusSerial(0); onReviewChange(false);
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
  const activeIndex = Math.max(0, visible.findIndex(item => item.id === selected));
  const active = visible[activeIndex];
  const errorsKnown = reviewed && (reviewed.status !== "partial" || !reviewed.missing.some(part => part.part === "errors"));
  // The server only trims and removes invisible characters, so the reviewed text may differ from the draft without being older.
  const stale = Boolean(reviewed && state.kind === "result" && draft !== (working?.text ?? state.submittedText));
  useEffect(() => {
    if (focusSerial > 0 && reviewed && visible.length === 0 && reviewed.corrections.length > 0) finishedHeading.current?.focus();
  }, [focusSerial, reviewed, visible.length]);

  function choose(index: number) {
    setSelected(visible[index].id);
    setFocusSerial(n => n + 1);
  }

  function moveAfter(id: string, nextCorrections: readonly FeedbackCorrection[], nextDismissed: readonly string[]) {
    const remaining = nextCorrections.filter(item => !nextDismissed.includes(item.id));
    const oldIndex = visible.findIndex(item => item.id === id);
    setSelected(remaining[Math.min(oldIndex, remaining.length - 1)]?.id ?? null);
    setFocusSerial(n => n + 1);
  }

  function apply(id: string) {
    if (stale || !reviewed) return;
    const next = applyFeedbackCorrection(shownText, corrections, id);
    if (!next) return;
    setWorking(next); onDraftChange(next.text);
    moveAfter(id, next.corrections, dismissed);
  }

  function dismiss(id: string) {
    const next = [...dismissed, id];
    setDismissed(next);
    moveAfter(id, corrections, next);
  }

  const form = <div className={styles.form}>
    <label className={styles.field}><span>{copy.request}</span><span className={styles.note}>{copy.requestHint}</span>
      <input type="text" aria-label={copy.request} value={request} maxLength={maxFeedbackRequestChars} onChange={event => setRequest(event.target.value)} /></label>
    <label className={styles.consent}><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} /><span>{copy.consent}</span></label>
    <div className={styles.actions}>
      <button type="button" className={styles.primary} disabled={!consent || state.kind === "loading"} onClick={() => void send(firstGoal("correct"))}>{copy.correct}</button>
      <button type="button" className={styles.secondary} disabled={!consent || state.kind === "loading"} onClick={() => void send(firstGoal("coach"))}>{copy.coach}</button>
    </div>
    {inputError && <p role="alert" className={styles.message}>{inputError}</p>}
  </div>;

  return <section className={styles.panel} aria-labelledby={`${id}-title`}>
    <div className={styles.header}><MessageSquareText aria-hidden="true" size={22} /><div>
      <h3 id={`${id}-title`} ref={heading} tabIndex={-1}>{copy.title}</h3>
      <p className={styles.note}>{copy.note}</p>
    </div></div>
    {guest ? <p className={styles.message}>{copy.signedOut} <Link href="/login" prefetch={false}>{copy.signIn}</Link></p> : response ? null : form}
    {state.kind === "loading" && <div role="status" className={styles.status}><LoaderCircle aria-hidden="true" className={styles.spinner} size={18} /><span>{copy.loading}</span><button type="button" className={styles.quiet} onClick={cancel}>{copy.cancel}</button></div>}
    {state.kind === "cancelled" && <p role="status" className={styles.message}>{copy.cancelled}</p>}
    {state.kind === "error" && <p role="alert" className={styles.message}>{state.status === 401 ? <>{copy.signedOut} <Link href="/login" prefetch={false}>{copy.signIn}</Link></> : state.status === 429 ? copy.limit : state.status === 503 ? copy.unavailable : copy.failed}</p>}
    {response?.status === "cannot_assess" && <p role="status" className={styles.message}>{copy.cannot[response.reason]}</p>}
    {response?.status === "unsure" && <div role="status" className={styles.message}><p>{copy.unsure}</p><div className={styles.actions}>
      <button type="button" className={styles.primary} disabled={!consent} onClick={() => void send("correct")}>{copy.correct}</button>
      <button type="button" className={styles.secondary} disabled={!consent} onClick={() => void send("coach")}>{copy.coach}</button>
    </div></div>}
    {response && !reviewed && !guest && <details className={styles.recheck}><summary>{copy.checkAgain}</summary>{form}</details>}
    {reviewed && <div className={styles.result}>
      <div className={styles.summary} role="group" aria-label={copy.summary}>
        {errorsKnown && reviewed.corrections.length > 0 && <span className={visible.length ? styles.dangerChip : styles.doneChip}>{visible.length ? <CircleAlert size={16} aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}{copy.mistakesLeft(visible.length)}</span>}
        {reviewed.level && <span className={styles.chip}>{copy.level}: {reviewed.level.estimate}</span>}
        {reviewed.upgrade && <span className={styles.chip}>{copy.targetLevel}: {reviewed.upgrade.targetLevel}</span>}
      </div>
      {stale && <p role="status" className={styles.stale}>{copy.stale}</p>}
      {reviewed.status === "partial" && <div role="status" className={styles.notice}><p>{copy.partial}</p><ul>{reviewed.missing.map((part, index) => <li key={index}>{copy.missing(part.part, part.paragraph)}</li>)}</ul>
        <button type="button" className={styles.secondary} disabled={!consent} onClick={() => void send(lastGoal)}>{copy.retry}</button></div>}
      {reviewed.status === "no_errors" && <p role="status" className={styles.message}>{copy.noErrors}</p>}
      {reviewing && <section className={styles.section}><div className={styles.sectionHeading}><h4>{copy.reviewed}</h4><button ref={reviewToggle} type="button" className={styles.quiet} onClick={() => onReviewChange(false)}>{copy.keepEditing}</button></div>
        <MarkedText text={shownText} corrections={visible} locale={locale} selectedId={active?.id} onSelect={id => choose(visible.findIndex(item => item.id === id))} /></section>}
      {!reviewing && <div className={styles.actions}><button ref={reviewToggle} type="button" className={styles.secondary} onClick={() => onReviewChange(true)}>{copy.reviewed}</button></div>}
      {visible.length > 0 ? <section className={styles.section} aria-label={copy.title}>
        <div className={styles.stepHeading}><h4 className={styles.stepCount}>{copy.mistakeStep(activeIndex + 1, visible.length)}</h4>
          <div className={styles.stepControls}>
            <button type="button" className={styles.iconButton} aria-label={copy.previous} title={copy.previous} disabled={activeIndex === 0} onClick={() => choose(activeIndex - 1)}><ChevronLeft size={20} aria-hidden="true" /></button>
            <button type="button" className={styles.iconButton} aria-label={copy.next} title={copy.next} disabled={activeIndex === visible.length - 1} onClick={() => choose(activeIndex + 1)}><ChevronRight size={20} aria-hidden="true" /></button>
          </div></div>
        <CorrectionCard key={active.id} correction={active} number={activeIndex + 1} locale={locale} stale={stale} active focusSerial={focusSerial}
          shown={revealed.includes(active.id)} onReveal={() => setRevealed(list => [...list, active.id])}
          onApply={apply} onDismiss={dismiss} onLookUp={onLookUp} />
      </section> : reviewed.corrections.length > 0 && <section className={styles.section}><h4 ref={finishedHeading} tabIndex={-1}>{copy.finished}</h4></section>}
      <UpgradeView locale={locale} upgrade={reviewed.upgrade} vocabulary={reviewed.vocabulary} />
      {reviewed.level && <section className={styles.section}><h4>{copy.level}</h4><p>{reviewed.level.reason}</p></section>}
      {!guest && <details className={styles.recheck}><summary>{copy.checkAgain}</summary>{form}</details>}
    </div>}
  </section>;
}
