"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { WordQuiz } from "./word-quiz";
import { wordQuizCopy } from "@/i18n/word-quiz";
import { WordReview } from "./word-review";
import { wordReviewCopy } from "@/i18n/word-review";
import { Trash2, Volume2 } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { readingWordCopy } from "@/i18n/reading-words";
import { useQuizSpeech } from "@/features/ipa/use-quiz-speech";
import { listWordNotes, removeWordNote, safeWordSource, WordApiError, type WordNotePage } from "../word-notes-api";
import styles from "./word-notebook.module.css";

export function WordNotebook() {
  const { locale } = useLocale(); const t = readingWordCopy[locale];
  const [result, setResult] = useState<WordNotePage>(); const [page, setPage] = useState(0); const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error" | "expired" | "forbidden">("loading");
  const [busy, setBusy] = useState<string>(); const pending = useRef(false); const mounted = useRef(false); const [actionError, setActionError] = useState(false);
  const speech = useQuizSpeech();
  const [reviewing, setReviewing] = useState(false);
  const [quizzing, setQuizzing] = useState(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    const controller = new AbortController(); let active = true;
    void listWordNotes(page, undefined, controller.signal).then(value => {
      if (!active) return;
      setResult(current => page === 0 ? value : { ...value, items: [...(current?.items ?? []).filter(item => !value.items.some(next => next.id === item.id)), ...value.items] }); setStatus("ready");
    }).catch(error => { if (active && !controller.signal.aborted) { const expired = error instanceof WordApiError && error.status === 401; if (expired) setResult(undefined); setStatus(expired ? "expired" : error instanceof WordApiError && error.status === 403 ? "forbidden" : "error"); } });
    return () => { active = false; controller.abort(); };
  }, [page, attempt]);
  async function remove(id: string, term: string) {
    if (pending.current) return; pending.current = true; setBusy(id); setActionError(false);
    if (speech.playingWord === term) speech.stop();
    try { await removeWordNote(id); if (mounted.current) setResult(current => current ? { ...current, items: current.items.filter(item => item.id !== id) } : current); if (mounted.current) { setPage(0); setAttempt(value => value + 1); } }
    catch (error) { if (mounted.current) { if (error instanceof WordApiError && error.status === 401) { setResult(undefined); setStatus("expired"); } else setActionError(true); } }
    finally { pending.current = false; if (mounted.current) setBusy(undefined); }
  }
  return <section className={styles.panel} aria-labelledby="word-notebook-title" lang={locale}>
    <header><h2 id="word-notebook-title">{t.notebook}</h2><p>{t.notebookHint}</p><p className={styles.voice}>{t.voice}</p><Link href="/home/reading">{t.reading}</Link></header>
    {status === "ready" && !!result?.items.length && <div className={styles.review}><button type="button" disabled={!!busy} onClick={() => { speech.stop(); setReviewing(true); }}>{wordReviewCopy[locale].open} · {result.items.length}</button><button type="button" disabled={!!busy} onClick={() => { speech.stop(); setQuizzing(true); }}>{wordQuizCopy[locale].open}</button><p>{wordReviewCopy[locale].scope}</p></div>}
    {quizzing && status === "ready" && result && <WordQuiz notes={result.items} onClose={() => setQuizzing(false)} />}
    {reviewing && status === "ready" && result && <WordReview notes={result.items} onClose={() => setReviewing(false)} />}
    {status === "loading" && <p role="status">{t.load}</p>}
    {status === "error" && <div role="alert"><p>{t.loadError}</p><button type="button" onClick={() => setAttempt(value => value + 1)}>{t.retry}</button></div>}
    {(status === "expired" || status === "forbidden") && <p role="alert">{t[status]} {status === "expired" && <Link href="/login">{t.login}</Link>}</p>}
    {actionError && <p role="alert">{t.actionError}</p>}
    {speech.playingWord && <p role="status">{t.playing} <span lang="en">{speech.playingWord}</span></p>}
    {speech.audioError && <p role="alert">{t.audioError}</p>}
    {status === "ready" && result?.items.length === 0 && <p>{t.empty}</p>}
    {status !== "expired" && status !== "forbidden" && result?.items.map(item => {
      const source = safeWordSource(item.sourceUrl); const license = safeWordSource(item.licenseUrl);
      return <article className={styles.card} key={item.id}>
        <div className={styles.cardTop}>
          <h3 lang="en">{item.term}</h3>
          <div className={styles.cardActions}>
            <button type="button" aria-label={t.play} title={t.play} disabled={speech.playingWord === item.term} onClick={() => speech.speak(item.term)}><Volume2 size={18} aria-hidden="true" /></button>
            <button type="button" aria-label={busy === item.id ? t.removing : t.remove} title={t.remove} disabled={!!busy} onClick={() => void remove(item.id, item.term)}><Trash2 size={18} aria-hidden="true" /></button>
          </div>
        </div>
        <p className={styles.ipa}><span>{t.ipaLabel}:</span> {item.ipa || t.noIpa}</p>
        <dl className={styles.meanings}>
          <div><dt>{t.englishMeaning}</dt><dd lang="en">{item.meaningEn || t.noEnglishMeaning}</dd></div>
          <div><dt>{t.vietnameseMeaning}</dt><dd lang="vi">{item.meaningVi || t.noVietnameseMeaning}</dd></div>
          {locale === "es" && <div><dt>{t.spanishMeaning}</dt><dd lang="es">{item.meaningEs || t.noSpanishMeaning}</dd></div>}
        </dl>
        {item.example && <p lang="en" className={styles.example}>{item.example}</p>}
        {item.sourceTitle && <small>{t.source}: {source ? <a href={source} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{item.sourceTitle}</a> : item.sourceTitle}{license && <> · <a href={license} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{item.licenseName || "License"}</a></>}</small>}
      </article>;
    })}
    {status === "ready" && result?.hasMore && <button type="button" onClick={() => { setStatus("loading"); setPage(value => value + 1); }}>{t.more}</button>}
  </section>;
}
