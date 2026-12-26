"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, X, ArrowLeft } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { DictionarySenses, type SavedMeaning } from "./dictionary-senses";
import popup from "./word-details.module.css";
import styles from "./word-notebook.module.css";

export function WordDetails({ term, saved, children, actions, primary, initiallyExpanded = false }: {
  term: string; saved: SavedMeaning; children: ReactNode; actions: ReactNode; primary: ReactNode; initiallyExpanded?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [desktopExpanded, setDesktopExpanded] = useState(initiallyExpanded);
  const [tab, setTab] = useState("primary");
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const { locale } = useLocale();
  const copy = locale === "vi" ? ["Xem chi tiết", "Đóng", "Nghĩa & Ví dụ", "Các nghĩa khác", "Quay lại danh sách", "Thu gọn"] : locale === "ja" ? ["詳細を見る", "閉じる", "意味と例文", "その他の意味", "一覧に戻る", "折りたたむ"] : locale === "es" ? ["Ver detalles", "Cerrar", "Significado y ejemplos", "Otros significados", "Volver a la lista", "Contraer"] : ["View details", "Close", "Meaning & examples", "Other meanings", "Back to list", "Collapse"];
  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const node = dialog.current;
    const overflow = document.body.style.overflow;
    node?.showModal();
    document.body.style.overflow = "hidden";
    return () => { node?.close(); document.body.style.overflow = overflow; trigger?.focus(); };
  }, [open]);
  return <>
    <details className={styles.desktopDetails} open={desktopExpanded} onToggle={event => setDesktopExpanded(event.currentTarget.open)}>
      <summary>{desktopExpanded ? copy[5] : copy[0]}<ChevronDown size={16} aria-hidden="true" /></summary>
      <div className={styles.expandedContent}>{children}<DictionarySenses term={term} saved={saved} /></div>
    </details>
    <button className={`${styles.mobileDetails} ${popup.trigger}`} type="button" aria-label={copy[0]} aria-haspopup="dialog" onClick={() => { setTab("primary"); setOpen(true); }}><ChevronDown size={18} aria-hidden="true" /></button>
    {open && createPortal(<dialog ref={dialog} className={`${styles.sheet} ${popup.dialog}`} aria-label={term} onCancel={() => setOpen(false)} onClick={event => {
      if (event.target !== event.currentTarget) return;
      const r = event.currentTarget.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) setOpen(false);
    }}>
      <header className={popup.header}><div className={popup.titleRow}><h2 lang="en">{term}</h2><button type="button" aria-label={copy[1]} onClick={() => setOpen(false)}><X size={18} aria-hidden="true" /></button></div>
      {actions}
      <div className={styles.detailTabs} role="tablist" aria-label={term}>
        {["primary", "senses"].map((value, index) => <button key={value} type="button" role="tab" id={id + value} aria-controls={id + "panel"} aria-selected={tab === value} tabIndex={tab === value ? 0 : -1} onClick={() => setTab(value)} onKeyDown={event => {
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
          event.preventDefault();
          const next = event.key === "Home" ? "primary" : event.key === "End" ? "senses" : tab === "primary" ? "senses" : "primary";
          setTab(next);
          document.getElementById(id + next)?.focus();
        }}>{copy[index + 2]}</button>)}
      </div>
      </header>
      <div className={popup.body} role="tabpanel" id={id + "panel"} aria-labelledby={id + tab} tabIndex={0}>
        {tab === "primary" ? <>{primary}{children}</> : <DictionarySenses term={term} saved={saved} initiallyExpanded />}
      </div>
      <footer className={popup.footer}><button className={styles.backToList} type="button" onClick={() => setOpen(false)}><ArrowLeft size={16} aria-hidden="true" />{copy[4]}</button></footer>
    </dialog>, document.body)}
  </>;
}
