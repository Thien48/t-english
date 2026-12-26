"use client";

import { BusyIcon } from "@/components/busy-icon";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Bookmark, BookOpen, Check, ChevronRight, Mic2, Search, Volume2, X } from "lucide-react";
import { openQuickDictionaryEvent, type OpenDictionaryDetail } from "./quick-dictionary-button";
import { useLocale } from "@/i18n/locale-provider";
import { floatingDictionaryCopy } from "@/i18n/floating-dictionary";
import { endingPronunciationCopy } from "@/i18n/ending-pronunciation";
import { useQuizSpeech } from "@/features/ipa/use-quiz-speech";
import { analyzeEnding, type EndingAnalysis } from "../inflection-pronunciation";
import { listWordNotes, lookupWord, saveWordNote, validTerm, WordApiError, type DictionaryEntry } from "../word-notes-api";
import styles from "./floating-dictionary.module.css";
import { irregularVerbsCopy } from "@/i18n/irregular-verbs";
import { learningContentLocale, type Locale } from "@/i18n/messages";
import { findIrregularVerbs, formatForms } from "@/features/irregular-verbs/verbs";

type State = "empty" | "loading" | "ready" | "notFound" | "rate" | "unavailable" | "expired";
type Mode = "menu" | "dictionary" | "endings";

export function FloatingDictionary() {
  const pathname = usePathname(); const canSave = pathname === "/home" || pathname.startsWith("/home/"); const { locale } = useLocale(); const t = floatingDictionaryCopy[locale]; const e = endingPronunciationCopy[locale]; const speech = useQuizSpeech();
  const titleId = useId(), firstMenu = useRef<HTMLButtonElement>(null), input = useRef<HTMLInputElement>(null), endingInput = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const restoreFocus = useRef(false); const [open, setOpen] = useState(false); const [mode, setMode] = useState<Mode>("menu"); const [term, setTerm] = useState("");
  const [state, setState] = useState<State>("empty"); const [searched, setSearched] = useState(""); const [entry, setEntry] = useState<DictionaryEntry>(); const [invalid, setInvalid] = useState(false);
  const [saved, setSaved] = useState(false); const [saving, setSaving] = useState(false); const [saveError, setSaveError] = useState(false);
  const [endingTerm, setEndingTerm] = useState(""); const [endingInvalid, setEndingInvalid] = useState(false); const [analysis, setAnalysis] = useState<EndingAnalysis>();
  // The panel opens from the header button (UI-011), so nothing floats over lesson content; closing returns focus there.
  const trigger = useRef<HTMLElement | null>(null);
  // Opening on another word while one is loading must not show the earlier answer.
  const lookupId = useRef(0); const searchRef = useRef(search); useEffect(() => { searchRef.current = search; });
  useEffect(() => {
    const onOpen = (event: Event) => {
      const detail = (event as CustomEvent<OpenDictionaryDetail>).detail;
      trigger.current = detail?.trigger ?? null; setOpen(true);
      if (!detail?.term) { setMode("menu"); return; }
      setMode("dictionary"); setTerm(detail.term); void searchRef.current(detail.term);
    };
    window.addEventListener(openQuickDictionaryEvent, onOpen);
    return () => window.removeEventListener(openQuickDictionaryEvent, onOpen);
  }, []);
  useEffect(() => { if (!open && restoreFocus.current) { restoreFocus.current = false; if (trigger.current?.isConnected) trigger.current.focus(); } }, [open]);
  useEffect(() => {
    if (!open) return;
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = "hidden";
    return () => { element?.close(); document.body.style.overflow = previousOverflow; };
  }, [open]);
  useEffect(() => { if (open) (mode === "menu" ? firstMenu : mode === "dictionary" ? input : endingInput).current?.focus(); }, [open, mode]);
  function closePanel() { speech.stop(); restoreFocus.current = true; setOpen(false); setMode("menu"); }
  function chooseMode(next: Exclude<Mode, "menu">) { speech.stop(); setMode(next); }
  function back() { speech.stop(); setMode("menu"); }
  async function search(term: string) {
    if (!validTerm(term) || term.trim().includes(" ")) { setInvalid(true); input.current?.focus(); return; }
    const id = ++lookupId.current; setInvalid(false); setSearched(term); setState("loading"); setEntry(undefined); setSaved(false); setSaveError(false); speech.stop();
    try {
      const result = await lookupWord(term, locale); if (id !== lookupId.current) return; setEntry(result); setState("ready");
      if (canSave) try { const notes = await listWordNotes(0, result.resolvedTerm); if (id === lookupId.current) setSaved(notes.items.some(note => note.term.toLowerCase() === result.resolvedTerm.toLowerCase())); } catch { /* The idempotent POST remains available. */ }
    } catch (error) {
      if (id !== lookupId.current) return;
      const status = error instanceof WordApiError ? error.status : 0;
      setState(status === 404 ? "notFound" : status === 429 ? "rate" : status === 401 ? "expired" : "unavailable");
    }
  }
  async function save() {
    if (!entry || saved || saving) return; setSaving(true); setSaveError(false);
    try { await saveWordNote(entry); setSaved(true); } catch (error) { if (error instanceof WordApiError && error.status === 401) setState("expired"); else setSaveError(true); } finally { setSaving(false); }
  }
  function analyze() { const result = analyzeEnding(endingTerm); setEndingInvalid(!result); setAnalysis(result); if (!result) endingInput.current?.focus(); speech.stop(); }
  const meaning = entry ? (locale === "vi" ? entry.meaningVi : locale === "es" ? entry.meaningEs : entry.meaningEn) : "";
  const header = mode === "menu" ? { title: e.menuTitle, hint: e.menuHint } : mode === "dictionary" ? { title: t.title, hint: t.hint } : { title: e.title, hint: e.hint };
  if (!open) return null;
  return <dialog ref={dialog} className={styles.panel} data-floating-dictionary-panel aria-modal="true" aria-labelledby={titleId} lang={locale} onCancel={event => { event.preventDefault(); closePanel(); }} onClick={event => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closePanel();
      }}>
        <header>{mode !== "menu" && <button type="button" aria-label={e.back} onClick={back}><ArrowLeft aria-hidden="true" /></button>}<div><strong id={titleId}>{header.title}</strong><small>{header.hint}</small></div><button type="button" aria-label={e.close} onClick={closePanel}><X aria-hidden="true" /></button></header>
        {mode === "menu" && <div className={styles.modeMenu}>
          <button ref={firstMenu} type="button" aria-label={e.dictionary} onClick={() => chooseMode("dictionary")}><span><BookOpen aria-hidden="true" /></span><span><strong>{e.dictionary}</strong><small>{e.dictionaryHint}</small></span><ChevronRight aria-hidden="true" /></button>
          <button type="button" aria-label={e.endings} onClick={() => chooseMode("endings")}><span><Mic2 aria-hidden="true" /></span><span><strong>{e.endings}</strong><small>{e.endingsHint}</small></span><ChevronRight aria-hidden="true" /></button>
        </div>}
        {mode === "dictionary" && <>
          <form onSubmit={event => { event.preventDefault(); void search(term); }}><label htmlFor="floating-dictionary-term">{t.label}</label><div><input ref={input} id="floating-dictionary-term" value={term} maxLength={80} autoComplete="off" placeholder={t.placeholder} onChange={event => { setTerm(event.target.value); setInvalid(false); }} /><button type="submit" aria-label={t.search} disabled={state === "loading"} aria-busy={state === "loading"}><BusyIcon busy={state === "loading"} size={20}><Search aria-hidden="true" /></BusyIcon><span>{t.search}</span></button></div>{invalid && <p role="alert">{t.invalid}</p>}</form>
          <div className={styles.result} aria-live="polite">
            {state !== "empty" && <IrregularForms term={searched} locale={locale} guest={!canSave} onOpen={closePanel} />}
            {state === "empty" && <p className={styles.muted}>{t.empty}</p>}{state === "loading" && <p role="status">{t.loading}</p>}
            {(["notFound", "rate", "unavailable"] as State[]).includes(state) && <div role="alert"><p>{t[state as "notFound" | "rate" | "unavailable"]}</p><button type="button" onClick={() => void search(term)}>{t.retry}</button></div>}
            {state === "expired" && <p role="alert">{t.expired} <Link href="/login">{t.retry}</Link></p>}
            {state === "ready" && entry && <>
              {entry.searchedTerm !== entry.resolvedTerm && <p className={styles.inflection}>{t.plural.replace("{searched}", entry.searchedTerm).replace("{base}", entry.resolvedTerm)}</p>}
              <div className={styles.word}><div><h2 lang="en">{entry.term}</h2><p>{entry.ipa || t.noIpa}</p></div><button type="button" aria-label={speech.playingWord ? t.playing : t.hear} disabled={!!speech.playingWord} onClick={() => speech.speak(entry.term)}><Volume2 aria-hidden="true" /></button></div>
              <section><strong>{t.meaning}</strong><p>{meaning || entry.meaningEn || t.noMeaning}</p></section>
              <section><strong>{t.example}</strong>{entry.example ? <><p lang="en">{entry.example}</p><details><summary>{t.exampleMeaning}</summary><p>{locale === "en" ? entry.meaningEn : entry.exampleTranslation || t.translationMissing}</p></details></> : <p className={styles.muted}>{t.noExample}</p>}</section>
              {canSave && <div className={styles.actions}><button type="button" disabled={saved || saving} aria-busy={saving} onClick={() => void save()}><BusyIcon busy={saving}>{saved ? <Check aria-hidden="true" /> : <Bookmark aria-hidden="true" />}</BusyIcon>{saving ? t.saving : saved ? t.saved : t.save}</button><Link href="/home/vocabulary">{t.notebook}</Link></div>}
              {saveError && <p role="alert">{t.saveError}</p>}{entry.partial && <p className={styles.muted}>{t.partial}</p>}
            </>}
          </div><p className={styles.privacy}>{t.privacy}</p>
        </>}
        {mode === "endings" && <div className={styles.endings}>
          <form onSubmit={event => { event.preventDefault(); analyze(); }}><div><input ref={endingInput} aria-label={e.hint} value={endingTerm} maxLength={40} autoComplete="off" placeholder={e.placeholder} onChange={event => { setEndingTerm(event.target.value); setEndingInvalid(false); }} /><button type="submit" aria-label={e.search}><Search aria-hidden="true" /></button></div>{endingInvalid && <p role="alert">{e.invalid}</p>}</form>
          {!analysis ? <p className={styles.endingsEmpty}>{e.empty}</p> : <EndingResults value={analysis} copy={e} playingWord={speech.playingWord} speak={speech.speak} />}
          {speech.audioError && <p role="alert" className={styles.endingsError}>{e.audioError}</p>}
        </div>}
      </dialog>;
}

function EndingResults({ value, copy, playingWord, speak }: { value: EndingAnalysis; copy: typeof endingPronunciationCopy.en; playingWord?: string; speak: (word: string) => void }) {
  const sReason = value.sSound === "/s/" ? copy.sVoiceless : value.sSound === "/ɪz/" ? copy.sSibilant : copy.sVoiced;
  const edReason = value.edSound === "/t/" ? copy.edVoiceless : value.edSound === "/ɪd/" ? copy.edTd : copy.edVoiced;
  const audioButton = (word: string) => <button className={styles.miniAudio} type="button" aria-label={`${playingWord === word ? copy.playing : copy.hear}: ${word}`} disabled={!!playingWord} onClick={() => speak(word)}><Volume2 aria-hidden="true" /></button>;
  return <div className={styles.endingResults} aria-live="polite">
    <p>{copy.word}: <strong lang="en">{value.base}</strong> {audioButton(value.base)}</p>
    <article><header><span>{copy.sTitle}</span><small>{copy.addS}</small></header><div><strong lang="en">{value.sForm}</strong>{audioButton(value.sForm)}<b>{value.sSound}</b></div><p>{sReason}</p></article>
    <article><header><span>{copy.edTitle}</span><small>{copy.addEd}</small></header><div><strong lang="en">{value.edForm}</strong>{audioButton(value.edForm)}<b>{value.edSound}</b></div><p>{edReason}</p></article>
    <small className={styles.caveat}>{copy.caveat}</small>
  </div>;
}

/** VOCAB-016: the three forms of an irregular verb, found locally from any form (went → go), even when the online lookup fails. */
function IrregularForms({ term, locale, guest, onOpen }: { term: string; locale: Locale; guest: boolean; onOpen: () => void }) {
  const verbs = findIrregularVerbs(term);
  if (!verbs.length) return null;
  const t = irregularVerbsCopy[locale];
  const language = learningContentLocale(locale);
  return <section className={styles.irregular} aria-label={t.dictionaryTitle}>
    <strong>{t.dictionaryTitle}</strong>
    {verbs.map(verb => <p key={verb.base}><span lang="en" className={styles.irregularForms}>{verb.base} · {formatForms(verb.past)} · {formatForms(verb.participle)}</span> <span lang={language}>({verb.meaning[language]})</span></p>)}
    <Link href={`${guest ? "/guest" : "/home"}/irregular-verbs`} onClick={onOpen}>{t.dictionaryOpen}</Link>
  </section>;
}
