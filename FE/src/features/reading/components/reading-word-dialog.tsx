"use client";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Bookmark, Check, Volume2, X } from "lucide-react";
import { useGuest } from "@/features/guest/guest-context";
import { guestCopy } from "@/i18n/guest";
import { useLocale } from "@/i18n/locale-provider";
import { readingAccessCopy } from "@/i18n/reading-access";
import { readingWordCopy } from "@/i18n/reading-words";
import { useQuizSpeech } from "@/features/ipa/use-quiz-speech";
import type { ReadingLesson } from "../catalog";
import { listWordNotes, lookupWord, removeWordNote, saveWordNote, safeWordSource, WordApiError, type DictionaryEntry, type WordNote, normalizeTerm } from "@/features/vocabulary/word-notes-api";
import { BusyIcon } from "@/components/busy-icon";
import { learningContentLocale } from "@/i18n/messages";
import styles from "./reading-word-dialog.module.css";

/** The example sentence; tapping it toggles a bubble with the whole sentence's meaning when one is available. */
function ExampleSentence({ entry, lesson }: { entry: DictionaryEntry; lesson: ReadingLesson }) {
  const { locale } = useLocale(); const t = readingWordCopy[locale]; const content = learningContentLocale(locale); const id = useId();
  const [open, setOpen] = useState(false);
  // Lesson words use authored sentence translations; looked-up words carry the provider's machine translation.
  const authored = entry.translationSource === "authored";
  const meaning = content === "en" ? "" : authored ? lesson.exampleTranslations?.[entry.example]?.[content] ?? "" : entry.exampleTranslation;
  if (!meaning) return <p lang="en">{entry.example}</p>;
  return <div className={styles.example}>
    <button type="button" className={styles.exampleSentence} lang="en" aria-expanded={open} aria-controls={`${id}-meaning`} aria-describedby={`${id}-hint`}
      onClick={() => setOpen(value => !value)} onKeyDown={event => { if (open && event.key === "Escape") { event.preventDefault(); event.stopPropagation(); setOpen(false); } }}>{entry.example}</button>
    <p id={`${id}-hint`} className={styles.exampleHint}>{t.exampleHint}</p>
    <div id={`${id}-meaning`} className={styles.exampleBubble} hidden={!open} role="note" aria-label={t.exampleMeaning}>
      <strong>{t.exampleMeaning}</strong><p lang={content}>{meaning}</p>
    </div>
  </div>;
}

export function ReadingWordDialog({ term, lesson, onClose }: { term: string; lesson: ReadingLesson; onClose: () => void }) {
  const { locale } = useLocale(); const t = readingWordCopy[locale]; const access = readingAccessCopy[locale]; const guest = useGuest(); const g = guestCopy[locale];
  const id = useId(); const dialog = useRef<HTMLDialogElement>(null); const close = useRef<HTMLButtonElement>(null);
  const mounted = useRef(false); const busyRef = useRef(false);
  const [entry, setEntry] = useState<DictionaryEntry>();
  const [lookupStatus, setLookupStatus] = useState<"loading" | "ready" | "notFound" | "unavailable" | "guest">("loading");
  const [note, setNote] = useState<WordNote>();
  const [status, setStatus] = useState<"loading" | "ready" | "error" | "expired" | "forbidden">(guest ? "ready" : "loading");
  const [actionError, setActionError] = useState(false); const [busy, setBusy] = useState(false); const [attempt, setAttempt] = useState(0);
  const speech = useQuizSpeech();
  useEffect(() => {
    mounted.current = true;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previous = document.body.style.overflow; const node = dialog.current;
    node?.showModal(); close.current?.focus(); document.body.style.overflow = "hidden";
    return () => { mounted.current = false; node?.close(); document.body.style.overflow = previous; if (trigger?.isConnected) trigger.focus(); };
  }, []);
  useEffect(() => {
    const controller = new AbortController(); let active = true;
    const known = knownWord(term, lesson);
    // Both requests are private/no-store; no lookup history is written.
    const resolve = known ? Promise.resolve(known) : guest ? Promise.reject(new Error("guest-lookup")) : lookupWord(term, locale, controller.signal);
    void resolve.then(value => { if (active) { setEntry(value); setLookupStatus("ready"); } }).catch(error => { if (active && !controller.signal.aborted) setLookupStatus(guest ? "guest" : error instanceof WordApiError && error.status === 404 ? "notFound" : "unavailable"); });
    if (!guest) void listWordNotes(0, term, controller.signal).then(page => { if (active) { setNote(page.items[0]); setStatus("ready"); } }).catch(error => { if (active && !controller.signal.aborted) setStatus(error instanceof WordApiError && error.status === 401 ? "expired" : error instanceof WordApiError && error.status === 403 ? "forbidden" : "error"); });
    return () => { active = false; controller.abort(); };
  }, [term, lesson, locale, attempt, guest]);
  async function toggleSaved() {
    if (guest || !entry || status !== "ready" || busyRef.current) return;
    busyRef.current = true; setBusy(true); setActionError(false);
    try {
      if (note) { await removeWordNote(note.id); if (mounted.current) setNote(undefined); }
      else { const saved = await saveWordNote(entry); if (mounted.current) setNote(saved); }
    } catch (error) {
      if (mounted.current) { if (error instanceof WordApiError && error.status === 401) { setNote(undefined); setStatus("expired"); } else if (error instanceof WordApiError && error.status === 403) setStatus("forbidden"); else setActionError(true); }
    } finally { busyRef.current = false; if (mounted.current) setBusy(false); }
  }
  const meaning = entry ? (locale === "vi" ? entry.meaningVi : locale === "es" ? entry.meaningEs : entry.meaningEn) : "";
  const fallback = entry?.meaningEn || entry?.meaningVi || entry?.meaningEs || "";
  const fallbackLocale = entry?.meaningEn ? "en" : entry?.meaningVi ? "vi" : "es";
  const source = entry && safeWordSource(entry.sourceUrl); const license = entry && safeWordSource(entry.licenseUrl);
  return <dialog className={styles.dialog} ref={dialog} aria-labelledby={id} lang={locale} onCancel={event => { event.preventDefault(); onClose(); }} onKeyDown={event => {
    if (event.key !== "Tab") return;
    const buttons = event.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled), a[href]"); const first = buttons[0], last = buttons[buttons.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }}>
    <header><div><p className="eyebrow">{t.title}</p><h2 id={id} lang="en">{term}</h2></div><button ref={close} type="button" aria-label={t.close} onClick={onClose}><X aria-hidden="true" /></button></header>
    {lookupStatus === "loading" && <p role="status" className={styles.loading}><BusyIcon busy />{t.loading}</p>}
    {(lookupStatus === "notFound" || lookupStatus === "unavailable") && <div role="alert"><p>{t[lookupStatus]}</p><button type="button" onClick={() => setAttempt(value => value + 1)}>{t.retry}</button></div>}
    {lookupStatus === "guest" && <p>{g.unknown} <Link href="/login" prefetch={false}>{g.login}</Link></p>}
    {entry && <>
      <p className={styles.ipa}>{entry.ipa || t.noIpa}</p>
      <div className={styles.audio}><button type="button" disabled={!!speech.playingWord} onClick={() => speech.speak(entry.term)}><Volume2 size={17} aria-hidden="true" />{speech.playingWord ? t.playing : t.play}</button></div>
      <p className={styles.hint}>{t.voice}</p>{speech.audioError && <p role="alert">{t.audioError}</p>}
      <h3>{meaning ? t.meaning : t.englishFallback}</h3><p className={styles.meaning} lang={meaning ? locale : fallbackLocale}>{meaning || fallback}</p>
      {entry.example && <><h3>{t.example}</h3><ExampleSentence entry={entry} lesson={lesson} /></>}
      {entry.translationSource === "authored" && <p className={styles.hint}>{t.authored}</p>}{entry.translationSource === "MyMemory" && <p className={styles.hint}>{t.machine}</p>}
      {entry.partial && <p className={styles.hint}>{t.partial}</p>}
      {source && <p className={styles.hint}>{t.source}: <a href={source} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{entry.sourceTitle || "Dictionary"}</a>{license && <> · <a href={license} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{entry.licenseName || "License"}</a></>}</p>}
      {guest ? <p>{g.personal} <Link href="/login" prefetch={false}>{g.save}</Link></p> : <div className={styles.save}><button type="button" disabled={busy || status !== "ready"} aria-busy={busy} onClick={() => void toggleSaved()}><BusyIcon busy={busy || status === "loading"}>{note ? <Check size={17} aria-hidden="true" /> : <Bookmark size={17} aria-hidden="true" />}</BusyIcon>{busy ? note ? t.removing : t.saving : note ? t.remove : t.save}</button><Link href="/home/vocabulary">{t.open}</Link></div>}
      {note && status === "ready" && <><p role="status">{t.saved}</p>{(note.meaningEn !== entry.meaningEn || note.meaningVi !== entry.meaningVi || note.meaningEs !== entry.meaningEs) && <p className={styles.hint}>{t.previousMeaning}</p>}</>}
    </>}
    {status === "loading" && <p role="status">{t.load}</p>}
    {status === "error" && <div role="alert"><p>{t.loadError}</p><button type="button" onClick={() => setAttempt(value => value + 1)}>{t.retry}</button></div>}
    {status === "expired" && <p role="alert">{t.expired} <Link href="/login" prefetch={false}>{t.login}</Link></p>}
    {status === "forbidden" && <p role="alert">{access.learnerRequired}</p>}
    {actionError && <p role="alert">{t.actionError}</p>}
    {!guest && !knownWord(term, lesson) && <p className={styles.hint}>{t.privacy}</p>}
  </dialog>;
}

function knownWord(term: string, lesson: ReadingLesson) {
  return lesson.authoredWords?.[normalizeTerm(term)];
}
