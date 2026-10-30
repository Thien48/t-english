"use client";

import { useEffect, useId, useRef, type MouseEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import styles from "./ipa-modal.module.css";

export function IpaModal({ title, eyebrow, description, closeLabel, onClose, children, compact = false, closeOnBackdrop = false }: {
  title: string; eyebrow: string; description: string; closeLabel: string; onClose: () => void; children: ReactNode; compact?: boolean; closeOnBackdrop?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const node = dialog.current;
    const previousOverflow = document.body.style.overflow;
    node?.showModal(); close.current?.focus(); document.body.style.overflow = "hidden";
    return () => { node?.close(); document.body.style.overflow = previousOverflow; if (trigger?.isConnected) trigger.focus(); };
  }, []);
  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (!closeOnBackdrop || event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const outsideDialog = event.clientX < bounds.left || event.clientX > bounds.right
      || event.clientY < bounds.top || event.clientY > bounds.bottom;
    if (outsideDialog) onClose();
  }

  return <dialog ref={dialog} className={`${styles.dialog} ${compact ? styles.compact : ""}`} aria-labelledby={id}
    onClick={handleBackdropClick}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onKeyDown={event => {
      if (event.key !== "Tab") return;
      const controls = event.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled), a[href], input:not(:disabled), iframe, select:not(:disabled), textarea:not(:disabled)");
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }}>
    <header className={styles.header}><div><p className="eyebrow">{eyebrow}</p><h2 id={id}>{title}</h2><p lang="en">{description}</p></div><button ref={close} type="button" onClick={onClose} aria-label={closeLabel}><X aria-hidden="true" /></button></header>
    {children}
  </dialog>;
}
