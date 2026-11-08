"use client";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/i18n/locale-provider";
import { enrichWordPartOfSpeech, type WordNote } from "../word-notes-api";
import styles from "./word-review.module.css";

const labels = {
  vi: ["Bổ sung loại từ", "Đang tra loại từ…", "Chưa tìm được loại từ khớp nghĩa đã lưu.", "Không tải được loại từ. Thử lại."],
  en: ["Find word type", "Finding word type…", "No word type matched your saved meaning.", "Could not load word type. Try again."],
  es: ["Buscar tipo de palabra", "Buscando…", "No hay un tipo que coincida con el significado guardado.", "No se pudo cargar. Reintentar."],
  ja: ["品詞を調べる", "品詞を検索中…", "保存した意味に一致する品詞がありません。", "読み込めませんでした。再試行してください。"],
};

export function WordPartOfSpeech({ note, onEnriched, autoLookup = true }: { note: WordNote; autoLookup?: boolean; onEnriched: (note: WordNote) => void }) {
  const { locale } = useLocale(); const t = labels[locale];
  const [state, setState] = useState<"idle" | "loading" | "empty" | "error">(autoLookup ? "loading" : "empty");
  const [attempt, setAttempt] = useState(0);
  const callback = useRef(onEnriched);
  const request = useRef<Promise<WordNote> | null>(null);
  useEffect(() => { callback.current = onEnriched; }, [onEnriched]);
  useEffect(() => {
    if (note.partOfSpeech || (!autoLookup && attempt === 0)) return;
    let active = true;
    request.current ??= enrichWordPartOfSpeech(note.id);
    void request.current.then(updated => {
      if (!active) return;
      callback.current(updated);
      setState(updated.partOfSpeech ? "idle" : "empty");
    }).catch(() => { if (active) setState("error"); });
    return () => { active = false; };
  }, [note.id, note.partOfSpeech, attempt, autoLookup]);
  function retry() { request.current = null; setState("loading"); setAttempt(value => value + 1); }
  if (note.partOfSpeech) return <span className={styles.partOfSpeech} lang="en">{note.partOfSpeech}</span>;
  return <div className={styles.partLookup}>
    {state === "loading" ? <span role="status">{t[1]}</span> : <button type="button" onClick={retry}>{t[0]}</button>}
    {(state === "empty" || state === "error") && <p role="status">{t[state === "empty" ? 2 : 3]}</p>}
  </div>;
}
