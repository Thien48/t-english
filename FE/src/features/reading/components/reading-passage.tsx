"use client";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/i18n/locale-provider";
import { readingWordCopy } from "@/i18n/reading-words";
import { normalizeTerm, validTerm } from "@/features/vocabulary/word-notes-api";
import { readingParts } from "../word-entries";
import type { ReadingLesson } from "../catalog";
import { ReadingWordDialog } from "./reading-word-dialog";
import styles from "./reading-passage.module.css";

export function ReadingPassage({ lesson }: { lesson: ReadingLesson }) {
  const { locale } = useLocale(); const t = readingWordCopy[locale];
  const passage = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState("");
  const [term, setTerm] = useState<string>();
  const seen = new Set<string>();
  useEffect(() => {
    const change = () => {
      const selection = window.getSelection(); const node = passage.current;
      if (!selection || !node || selection.isCollapsed) return;
      if (!node.contains(selection.anchorNode) || !node.contains(selection.focusNode)) { setSelected(""); return; }
      const value = normalizeTerm(selection.toString().replace(/^[\s.,!?;:"“”()]+|[\s.,!?;:"“”()]+$/g, ""));
      setSelected(validTerm(value) ? value : "");
    };
    document.addEventListener("selectionchange", change);
    return () => document.removeEventListener("selectionchange", change);
  }, []);
  function open(value: string) { if (!validTerm(value)) return; setTerm(normalizeTerm(value)); setSelected(""); }
  return <>
    <p className={styles.hint}>{t.hint}</p>
    {selected && <div className={styles.selection} role="status"><span>{t.selection}: <b lang="en">{selected}</b></span><button type="button" onClick={() => open(selected)}>{t.lookup} “{selected}”</button></div>}
    <div ref={passage} lang="en" className={styles.text} data-reading-passage>{lesson.paragraphs.map((paragraph, index) => <p key={index}>{readingParts(paragraph, lesson.vocabulary.map(word => word.word), seen).map((part, partIndex) => part.word
      ? <button className={styles.word} key={partIndex} type="button" aria-haspopup="dialog" onClick={() => open(part.word!)}>{part.text}</button>
      : part.text)}</p>)}</div>
    {term && <ReadingWordDialog key={`${term}:${locale}`} term={term} lesson={lesson} onClose={() => setTerm(undefined)} />}
  </>;
}
