"use client";
import { Fragment, useEffect, useId, useRef, useState } from "react";
import { Languages, X } from "lucide-react";
import { BusyIcon } from "@/components/busy-icon";
import { useGuest } from "@/features/guest/guest-context";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale } from "@/i18n/messages";
import { readingWordCopy } from "@/i18n/reading-words";
import { lookupWord, normalizeTerm, validTerm, WordApiError, type DictionaryEntry } from "@/features/vocabulary/word-notes-api";
import { readingParts, splitSentences } from "../reading-text";
import type { ReadingLesson } from "../catalog";
import { ReadingWordDialog } from "./reading-word-dialog";
import styles from "./reading-passage.module.css";

type Tip = { term: string; top: number; left: number };
export type TranslationMode = "off" | "paragraph" | "sentence";
const MODE_KEY = "tenglish.readingTranslation";
const modes: readonly TranslationMode[] = ["off", "paragraph", "sentence"];
/** The chosen mode is a per-browser convenience; storage may be unavailable, so every access is guarded. */
function storedMode(): TranslationMode {
  try { const value = localStorage.getItem(MODE_KEY); return modes.includes(value as TranslationMode) ? value as TranslationMode : "off"; } catch { return "off"; }
}

/**
 * READING-004: an evidence span to mark in the passage after checking; `id` is the question number it links back to.
 * READING-005: `anchor` names the element when a question has a second span (another text); identical spans of several
 * questions share one mark with one link per question.
 */
export type EvidenceMark = { id: number; text: string; label: string; link: string; anchor?: string };

export function ReadingPassage({ lesson, evidence, activeEvidence, onEvidence, labels, hideHint }: { lesson: ReadingLesson; evidence?: readonly EvidenceMark[]; activeEvidence?: number | null; onEvidence?: (id: number) => void; labels?: readonly string[]; hideHint?: boolean }) {
  const { locale } = useLocale(); const t = readingWordCopy[locale];
  const frame = useRef<HTMLDivElement>(null); const passage = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip>();
  const [term, setTerm] = useState<string>();
  const seen = new Set<string>();
  // Inline translations (vi/es): the whole passage by paragraph or by sentence, or one paragraph at a time.
  const contentLocale = learningContentLocale(locale);
  const translations = contentLocale === "en" ? undefined : lesson.sentenceTranslations?.[contentLocale];
  // The passage only renders after the learner opens a lesson (client-side), so reading storage here is safe.
  const [mode, setModeState] = useState<TranslationMode>(storedMode);
  const setMode = (next: TranslationMode) => { setModeState(next); setOpenParagraphs(new Set()); try { localStorage.setItem(MODE_KEY, next); } catch { /* per-browser convenience only */ } };
  const [openParagraphs, setOpenParagraphs] = useState<Set<number>>(() => new Set());
  const toggleParagraph = (index: number) => setOpenParagraphs(current => { const next = new Set(current); if (next.has(index)) next.delete(index); else next.add(index); return next; });
  const words = lesson.vocabulary.map(word => word.word);
  const parts = (text: string) => readingParts(text, words, seen).map((part, partIndex) => part.word
    ? <button className={styles.word} key={partIndex} type="button" aria-haspopup="dialog" onClick={() => open(part.word!)}>{part.text}</button>
    : part.text);
  /** Paragraph text with the evidence spans wrapped in <mark>; a numbered link goes back to the question's review. */
  /** `plain` (heading lines) marks evidence but never turns words into lookup buttons. */
  const renderText = (text: string, plain = false) => {
    const words_ = plain ? (value: string) => value : parts;
    const found = (evidence ?? []).map(mark => ({ mark, at: text.indexOf(mark.text) })).filter(item => item.at >= 0).sort((a, b) => a.at - b.at);
    const marks: { at: number; text: string; list: EvidenceMark[] }[] = []; let reach = 0;
    for (const item of found) {
      const last = marks.at(-1);
      if (last && last.at === item.at && last.text === item.mark.text) last.list.push(item.mark);
      else if (item.at >= reach) { marks.push({ at: item.at, text: item.mark.text, list: [item.mark] }); reach = item.at + item.mark.text.length; }
    }
    if (!marks.length) return words_(text);
    const out = []; let position = 0;
    for (const { at, text: span, list } of marks) {
      const [first] = list;
      if (at > position) out.push(<Fragment key={`t${position}`}>{words_(text.slice(position, at))}</Fragment>);
      out.push(<mark key={`m${first.anchor ?? first.id}`} id={first.anchor ?? `evidence-${first.id}`} className={styles.evidence} data-active={list.some(mark => activeEvidence === mark.id) ? "" : undefined}>
        <span className="sr-only">{list.map(mark => mark.label).join(", ")}: </span>{words_(span)}
        {/* A shared span keeps one id on the <mark>; the other questions' links carry their own ids so jumps still land. */}
        {list.map((mark, index) => <button key={mark.id} id={index > 0 ? mark.anchor ?? `evidence-${mark.id}` : undefined} type="button" className={styles.evidenceLink} aria-label={mark.link} onClick={() => onEvidence?.(mark.id)}>{mark.id}</button>)}</mark>);
      position = at + span.length;
    }
    if (position < text.length) out.push(<Fragment key="tail">{words_(text.slice(position))}</Fragment>);
    return out;
  };
  useEffect(() => {
    const change = () => {
      const selection = window.getSelection(); const node = passage.current; const box = frame.current;
      if (!selection || !node || !box || selection.isCollapsed || !selection.rangeCount) return;
      if (!node.contains(selection.anchorNode) || !node.contains(selection.focusNode)) { setTip(undefined); return; }
      // Selecting inside a translation is not an English lookup.
      const inTranslation = (target: Node | null) => Boolean((target instanceof Element ? target : target?.parentElement)?.closest("[data-translation]"));
      if (inTranslation(selection.anchorNode) || inTranslation(selection.focusNode)) { setTip(undefined); return; }
      const value = normalizeTerm(selection.toString().replace(/^[\s.,!?;:"“”()]+|[\s.,!?;:"“”()]+$/g, ""));
      if (!validTerm(value)) { setTip(undefined); return; }
      // Anchor the tooltip just below the selection (phones show their own copy menu above it).
      const range = selection.getRangeAt(0);
      const rect = typeof range.getBoundingClientRect === "function" ? range.getBoundingClientRect() : node.getBoundingClientRect();
      const outer = box.getBoundingClientRect();
      const width = Math.min(320, outer.width);
      const left = Math.max(0, Math.min(rect.left - outer.left + rect.width / 2 - width / 2, outer.width - width));
      setTip(current => current?.term === value ? current : { term: value, top: rect.bottom - outer.top + 8, left });
    };
    document.addEventListener("selectionchange", change);
    return () => document.removeEventListener("selectionchange", change);
  }, []);
  function open(value: string) { if (!validTerm(value)) return; setTerm(normalizeTerm(value)); setTip(undefined); }
  return <>
    {!hideHint && <p className={styles.hint}>{t.hint}</p>}
    {translations && <div className={styles.modes} role="group" aria-label={t.transLabel}>
      <span aria-hidden="true">{t.transLabel}</span>
      {modes.map(value => <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)}>{value === "off" ? t.transOff : value === "paragraph" ? t.transParagraph : t.transSentence}</button>)}
    </div>}
    <div ref={frame} className={styles.frame}>
      <div ref={passage} lang="en" className={styles.text} data-reading-passage>{lesson.heading && <p className={styles.heading}>{lesson.heading.map((line, index) => <span key={index}>{renderText(line, true)}</span>)}</p>}{lesson.paragraphs.map((paragraph, index) => {
        const translated = translations?.[index];
        if (mode === "sentence" && translated) return <div key={index} className={styles.sentences}>{splitSentences(paragraph).map((sentence, sentenceIndex) => <div key={sentenceIndex} className={styles.pair}>
          <p>{renderText(sentence)}</p>
          <p lang={contentLocale} className={styles.translation} data-translation>{translated[sentenceIndex]}</p>
        </div>)}</div>;
        const shown = mode === "paragraph" || openParagraphs.has(index);
        const id = `${lesson.id}-translation-${index}`;
        return <div key={index} className={styles.block}>
          <p>{labels?.[index] && <strong className={styles.paragraphLabel}>{labels[index]}</strong>}{renderText(paragraph)}</p>
          {translated && shown && <p id={id} lang={contentLocale} className={styles.translation} data-translation>{translated.join(" ")}</p>}
          {translated && mode === "off" && <button type="button" className={styles.paragraphToggle} aria-expanded={shown} aria-controls={shown ? id : undefined} onClick={() => toggleParagraph(index)}><Languages size={16} aria-hidden="true" />{shown ? t.transHide : t.transShow}</button>}
        </div>;
      })}</div>
      {tip && <SelectionTip key={tip.term} tip={tip} lesson={lesson} onDetails={() => open(tip.term)} onClose={() => setTip(undefined)} />}
    </div>
    {term && <ReadingWordDialog key={`${term}:${locale}`} term={term} lesson={lesson} onClose={() => setTerm(undefined)} />}
  </>;
}

/** Quick translation next to a selected word or phrase; full details and saving stay in the word dialog. */
function SelectionTip({ tip, lesson, onDetails, onClose }: { tip: Tip; lesson: ReadingLesson; onDetails: () => void; onClose: () => void }) {
  const { locale } = useLocale(); const t = readingWordCopy[locale]; const guest = useGuest(); const id = useId();
  const [state, setState] = useState<"idle" | "loading" | "ready" | "notFound" | "unavailable" | "guest">("idle");
  const [entry, setEntry] = useState<DictionaryEntry>();
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  async function translate() {
    if (state === "loading") return;
    controller.current?.abort(); const current = new AbortController(); controller.current = current;
    setState("loading");
    try {
      const known = knownWord(tip.term, lesson);
      if (!known && guest) { setState("guest"); return; }
      const result = known ?? await lookupWord(tip.term, locale, current.signal);
      if (current.signal.aborted) return;
      setEntry(result); setState("ready");
    } catch (error) {
      if (!current.signal.aborted) setState(error instanceof WordApiError && error.status === 404 ? "notFound" : "unavailable");
    }
  }
  const meaning = entry ? (locale === "vi" ? entry.meaningVi : locale === "es" ? entry.meaningEs : entry.meaningEn) || entry.meaningEn : "";
  return <div className={styles.tip} style={{ top: tip.top, left: tip.left }} role="group" aria-labelledby={`${id}-term`} lang={locale}
    onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); onClose(); } }}>
    <div className={styles.tipHead}><p id={`${id}-term`}><span className={styles.tipLabel}>{t.selection}:</span> <b lang="en">{tip.term}</b></p>
      <button type="button" className={styles.tipClose} aria-label={t.closeTip} onClick={onClose}><X size={16} aria-hidden="true" /></button></div>
    <p className="sr-only" role="status">{state === "loading" ? t.loading : state === "ready" ? meaning : `${t.selection}: ${tip.term}`}</p>
    {state === "ready" && entry && <div className={styles.tipResult}>{entry.ipa && <p className={styles.tipIpa} lang="en">{entry.ipa}</p>}<p>{meaning}</p></div>}
    {(state === "notFound" || state === "unavailable") && <p className={styles.tipError} role="alert">{t[state]}</p>}
    {state === "guest" && <p className={styles.tipError}>{t.guestTranslate}</p>}
    <div className={styles.tipActions}>
      {state !== "ready" && <button type="button" className={styles.tipPrimary} disabled={state === "loading"} aria-busy={state === "loading"} onClick={() => void translate()}>
        <BusyIcon busy={state === "loading"}><Languages size={16} aria-hidden="true" /></BusyIcon>{state === "loading" ? t.loading : t.translate}</button>}
      <button type="button" aria-haspopup="dialog" onClick={onDetails}>{t.lookup} “{tip.term}”</button>
    </div>
  </div>;
}

function knownWord(term: string, lesson: ReadingLesson) {
  return lesson.authoredWords?.[normalizeTerm(term)];
}
