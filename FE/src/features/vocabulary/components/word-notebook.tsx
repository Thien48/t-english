"use client";
import { BusyIcon } from "@/components/busy-icon";
import { AppCard } from "@/components/app-card";
import { AppSelect } from "@/components/app-select";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { WordQuiz } from "./word-quiz";
import { wordQuizCopy } from "@/i18n/word-quiz";
import { WordReview } from "./word-review";
import { wordReviewCopy } from "@/i18n/word-review";
import { BookOpen, Folders, Search, Trash2, Trophy, Volume2 } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { readingWordCopy } from "@/i18n/reading-words";
import { useQuizSpeech } from "@/features/ipa/use-quiz-speech";
import { listWordNotes, removeWordNote, safeWordSource, WordApiError, type WordNotePage } from "../word-notes-api";
import { WordDetails } from "./word-details";
import { MissedReviewPanel } from "@/features/review/missed-panel";
import { DueReviewPanel } from "./due-summary";
import styles from "./word-notebook.module.css";

export function WordNotebook() {
  const { locale } = useLocale(); const t = readingWordCopy[locale];
  const [result, setResult] = useState<WordNotePage>(); const [page, setPage] = useState(0); const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error" | "expired" | "forbidden">("loading");
  const [busy, setBusy] = useState<string>(); const pending = useRef(false); const mounted = useRef(false); const [actionError, setActionError] = useState(false);
  const speech = useQuizSpeech();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const copy = locale === "vi" ? { title: "Từ vựng", hint: "Học và ôn tập từ vựng hiệu quả, ghi nhớ lâu hơn.", search: "Tìm trong các từ đã tải…", newest: "Mới nhất", alphabet: "A–Z", count: "Từ đã tải", empty: "Không có từ phù hợp." } : locale === "ja" ? { title: "語彙", hint: "保存した単語を学習・復習しましょう。", search: "読み込み済みの単語を検索…", newest: "新しい順", alphabet: "A–Z", count: "読み込み済み", empty: "該当する単語はありません。" } : locale === "es" ? { title: "Vocabulario", hint: "Aprende y repasa tus palabras guardadas.", search: "Buscar palabras cargadas…", newest: "Más recientes", alphabet: "A–Z", count: "Palabras cargadas", empty: "No hay coincidencias." } : { title: "Vocabulary", hint: "Learn and review your saved words.", search: "Search loaded words…", newest: "Newest", alphabet: "A–Z", count: "Loaded words", empty: "No matching words." };
  const visibleWords = [...(result?.items ?? [])].filter(item => (item.term + " " + item.meaningVi + " " + item.meaningEn).toLowerCase().includes(search.trim().toLowerCase())).sort((a, b) => sort === "alphabet" ? a.term.localeCompare(b.term) : (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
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
    <header className={styles.heading}><div><h2 id="word-notebook-title"><BookOpen size={27} aria-hidden="true" />{copy.title}</h2><p>{copy.hint}</p></div></header>
    {/* Only after the notebook loaded: a failed notebook already shows one error and one retry. */}
    {status === "ready" && <DueReviewPanel onReviewed={() => { setPage(0); setAttempt(value => value + 1); }} />}
    {status === "ready" && <MissedReviewPanel />}
    {status === "ready" && !!result?.items.length && <div className={styles.review}><button type="button" disabled={!!busy} onClick={() => { speech.stop(); setReviewing(true); }}><Folders size={17} aria-hidden="true" />{wordReviewCopy[locale].open} · {result.items.length}</button><button type="button" disabled={!!busy} onClick={() => { speech.stop(); setQuizzing(true); }}><Trophy size={17} aria-hidden="true" />{wordQuizCopy[locale].open}</button><p>{wordReviewCopy[locale].scope}</p></div>}
    {status === "ready" && <div className={styles.toolbar}><label className={styles.search}><Search size={18} aria-hidden="true" /><input type="search" aria-label={copy.search} placeholder={copy.search} value={search} onChange={event => setSearch(event.target.value)} /></label><div className={styles.listMeta}><span>{copy.count} · {visibleWords.length} / {result?.items.length ?? 0}</span><AppSelect aria-label={copy.newest} value={sort} onValueChange={value => setSort(value)}><option value="newest">{copy.newest}</option><option value="alphabet">{copy.alphabet}</option></AppSelect></div>{visibleWords.length === 0 && !!result?.items.length && <p>{copy.empty}</p>}</div>}
    {quizzing && status === "ready" && result && <WordQuiz notes={result.items} onClose={() => setQuizzing(false)} />}
    {reviewing && status === "ready" && result && <WordReview notes={result.items} onEnriched={note => setResult(current => current ? { ...current, items: current.items.map(item => item.id === note.id ? note : item) } : current)} onClose={() => setReviewing(false)} />}
    {status === "loading" && <p role="status">{t.load}</p>}
    {status === "error" && <div role="alert"><p>{t.loadError}</p><button type="button" onClick={() => setAttempt(value => value + 1)}>{t.retry}</button></div>}
    {(status === "expired" || status === "forbidden") && <p role="alert">{t[status]} {status === "expired" && <Link href="/login">{t.login}</Link>}</p>}
    {actionError && <p role="alert">{t.actionError}</p>}
    {speech.playingWord && <p role="status">{t.playing} <span lang="en">{speech.playingWord}</span></p>}
    {speech.audioError && <p role="alert">{t.audioError}</p>}
    {status === "ready" && result?.items.length === 0 && <p>{t.empty}</p>}
    {status !== "expired" && status !== "forbidden" && visibleWords.map(item => {
      const source = safeWordSource(item.sourceUrl); const license = safeWordSource(item.licenseUrl);
      return <AppCard className={styles.card} key={item.id}>
        <div className={styles.cardTop}>
          <h3 lang="en">{item.term}</h3>
          <div className={styles.cardActions}>
            <button type="button" aria-label={t.play} title={t.play} disabled={speech.playingWord === item.term} onClick={() => speech.speak(item.term)}><Volume2 size={18} aria-hidden="true" /></button>
            <button type="button" aria-label={busy === item.id ? t.removing : t.remove} title={t.remove} disabled={!!busy} aria-busy={busy === item.id} onClick={() => void remove(item.id, item.term)}><BusyIcon busy={busy === item.id} size={18}><Trash2 size={18} aria-hidden="true" /></BusyIcon></button>
          </div>
        </div>
        <p className={styles.ipa}><span>{t.ipaLabel}:</span> {item.ipa || t.noIpa}</p>
        <dl><dt>{t.vietnameseMeaning}</dt><dd lang="vi">{item.meaningVi || t.noVietnameseMeaning}</dd></dl>
        <WordDetails term={item.term} saved={item} initiallyExpanded={item.id === visibleWords[0]?.id} primary={<dl className={styles.meanings}><dt>{t.vietnameseMeaning}</dt><dd lang="vi">{item.meaningVi || t.noVietnameseMeaning}</dd></dl>} actions={<div className={styles.sheetActions}><p>{item.ipa || t.noIpa}</p><button aria-label={t.play} type="button" disabled={speech.playingWord === item.term} onClick={() => speech.speak(item.term)}><Volume2 size={18} aria-hidden="true" /></button><button aria-label={t.remove} type="button" disabled={!!busy} aria-busy={busy === item.id} onClick={() => void remove(item.id, item.term)}><BusyIcon busy={busy === item.id} size={18}><Trash2 size={18} aria-hidden="true" /></BusyIcon></button></div>}>
        <dl className={styles.meanings}>
          <div><dt>{t.englishMeaning}</dt><dd lang="en">{item.meaningEn || t.noEnglishMeaning}</dd></div>

          {locale === "es" && <div><dt>{t.spanishMeaning}</dt><dd lang="es">{item.meaningEs || t.noSpanishMeaning}</dd></div>}
        </dl>
        {item.example && <p lang="en" className={styles.example}>{item.example}</p>}
        {item.sourceTitle && <small>{t.source}: {source ? <a href={source} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{item.sourceTitle}</a> : item.sourceTitle}{license && <> · <a href={license} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{item.licenseName || "License"}</a></>}</small>}
        </WordDetails>
      </AppCard>;
    })}
    {status === "ready" && result?.hasMore && <button type="button" onClick={() => { setStatus("loading"); setPage(value => value + 1); }}>{t.more}</button>}
  </section>;
}
