"use client";
import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "@/i18n/locale-provider";
import type { CsrfResponse } from "@/features/progress/types";
import type { SavedVocabulary, SavedVocabularyPage } from "../types";
import { WordNotebook } from "./word-notebook";
import styles from "./saved-vocabulary.module.css";

type Result = { locale: string; status: "ready" | "error" | "unauthenticated"; items: SavedVocabulary[] };
export function SavedVocabularyPanel() {
  const { locale, t } = useLocale();
  const [result, setResult] = useState<Result | null>(null); const [attempt, setAttempt] = useState(0);
  const [vocabularyId, setVocabularyId] = useState(""); const [busy, setBusy] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<"saved" | "error" | null>(null);
  useEffect(() => {
    const controller = new AbortController(); let active = true;
    void fetch(`/api/v1/me/saved-vocabulary?page=0&size=50&locale=${locale}`, { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" }, signal: controller.signal })
      .then(async response => { if (!active) return; if (response.status === 401) return setResult({ locale, status: "unauthenticated", items: [] }); if (!response.ok) return setResult({ locale, status: "error", items: [] }); const page = await response.json() as SavedVocabularyPage; if (active) setResult({ locale, status: "ready", items: page.items }); })
      .catch(() => { if (active && !controller.signal.aborted) setResult({ locale, status: "error", items: [] }); });
    return () => { active = false; controller.abort(); };
  }, [locale, attempt]);
  async function csrf(): Promise<CsrfResponse> { const response = await fetch("/api/v1/auth/csrf", { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } }); if (!response.ok) throw new Error("csrf"); return response.json() as Promise<CsrfResponse>; }
  async function save(event: FormEvent) { event.preventDefault(); const id = vocabularyId.trim(); if (!id) return; setBusy("save"); setFeedback(null); try { const token = await csrf(); const response = await fetch(`/api/v1/me/saved-vocabulary/${encodeURIComponent(id)}`, { method: "PUT", credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json", [token.headerName]: token.token } }); if (!response.ok && response.status !== 204) throw new Error("save"); setVocabularyId(""); setFeedback("saved"); setAttempt(value => value + 1); } catch { setFeedback("error"); } finally { setBusy(null); } }
  async function remove(item: SavedVocabulary) { const previous = result; setBusy(item.id); setFeedback(null); setResult(current => current ? { ...current, items: current.items.filter(saved => saved.id !== item.id) } : current); try { const token = await csrf(); const response = await fetch(`/api/v1/me/saved-vocabulary/${encodeURIComponent(item.vocabularyId)}`, { method: "DELETE", credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json", [token.headerName]: token.token } }); if (!response.ok && response.status !== 204) throw new Error("remove"); } catch { setResult(previous); setFeedback("error"); } finally { setBusy(null); } }
  const loaded = result?.locale === locale ? result : null;
  return <section className={styles.panel} aria-labelledby="saved-vocabulary-title" aria-busy={!loaded}>
    <header className={styles.heading}><p className="eyebrow">{t.vocabularyEyebrow}</p><h1 id="saved-vocabulary-title">{t.vocabularyTitle}</h1><p>{t.vocabularyDescription}</p></header>
    <WordNotebook />
    <form className={styles.saveForm} onSubmit={event => void save(event)}><label htmlFor="vocabulary-id">{t.vocabularyIdLabel}</label><input id="vocabulary-id" value={vocabularyId} onChange={event => setVocabularyId(event.target.value)} placeholder={t.vocabularyIdPlaceholder} required /><button className={styles.button} disabled={busy === "save"} type="submit">{busy === "save" ? t.vocabularySaving : t.vocabularySave}</button>{feedback === "saved" && <p className={styles.feedback} role="status">{t.vocabularySaved}</p>}{feedback === "error" && <p className={`${styles.feedback} ${styles.error}`} role="alert">{t.vocabularyActionFailed}</p>}</form>
    {!loaded && <p className={styles.message} role="status">{t.vocabularyLoading}</p>}
    {loaded?.status === "error" && <div className={styles.message} role="alert"><p>{t.vocabularyLoadFailed}</p><button className={styles.button} onClick={() => setAttempt(value => value + 1)} type="button">{t.progressRetry}</button></div>}
    {loaded?.status === "unauthenticated" && <div className={styles.message} role="alert"><p>{t.vocabularyUnauthenticated}</p><Link href="/login">{t.login}</Link></div>}
    {loaded?.status === "ready" && loaded.items.length === 0 && <p className={styles.message}>{t.vocabularyEmpty}</p>}
    {loaded?.status === "ready" && loaded.items.length > 0 && <div className={styles.list}>{loaded.items.map(item => <article className={styles.card} key={item.id}><div><h2>{item.headword}</h2><p>{item.definition}</p>{item.examples && <p className={styles.examples}>{item.examples}</p>}</div><button className={`${styles.button} ${styles.remove}`} disabled={busy === item.id} onClick={() => void remove(item)} type="button">{t.vocabularyRemove}</button></article>)}</div>}
  </section>;
}
