"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Languages, X } from "lucide-react";
import { BusyIcon } from "@/components/busy-icon";
import { useGuest } from "@/features/guest/guest-context";
import { useLocale } from "@/i18n/locale-provider";
import { readingWordCopy } from "@/i18n/reading-words";
import { lookupWord, normalizeTerm, validTerm, WordApiError, type DictionaryEntry } from "@/features/vocabulary/word-notes-api";
import { authoredWord, readingParts } from "../word-entries";
import type { ReadingLesson } from "../catalog";
import { ReadingWordDialog } from "./reading-word-dialog";
import styles from "./reading-passage.module.css";

type Tip = { term: string; top: number; left: number };

export function ReadingPassage({ lesson }: { lesson: ReadingLesson }) {
  const { locale } = useLocale(); const t = readingWordCopy[locale];
  const frame = useRef<HTMLDivElement>(null); const passage = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip>();
  const [term, setTerm] = useState<string>();
  const seen = new Set<string>();
  useEffect(() => {
    const change = () => {
      const selection = window.getSelection(); const node = passage.current; const box = frame.current;
      if (!selection || !node || !box || selection.isCollapsed || !selection.rangeCount) return;
      if (!node.contains(selection.anchorNode) || !node.contains(selection.focusNode)) { setTip(undefined); return; }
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
    <p className={styles.hint}>{t.hint}</p>
    <div ref={frame} className={styles.frame}>
      <div ref={passage} lang="en" className={styles.text} data-reading-passage>{lesson.heading && <p className={styles.heading}>{lesson.heading.map((line, index) => <span key={index}>{line}</span>)}</p>}{lesson.paragraphs.map((paragraph, index) => <p key={index}>{readingParts(paragraph, lesson.vocabulary.map(word => word.word), seen).map((part, partIndex) => part.word
        ? <button className={styles.word} key={partIndex} type="button" aria-haspopup="dialog" onClick={() => open(part.word!)}>{part.text}</button>
        : part.text)}</p>)}</div>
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
      const known = authoredWord(tip.term, lesson);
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
