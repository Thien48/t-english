import type { ReactNode } from "react";
import { Info } from "lucide-react";
import styles from "./info-note.module.css";

/** Background information that is worth keeping but not worth reading on every visit: one line, opened on demand. */
export function InfoNote({ title, children }: { title: string; children: ReactNode }) {
  return <details className={styles.note} data-info-note>
    <summary><Info size={18} aria-hidden="true" />{title}</summary>
    <div className={styles.body}>{children}</div>
  </details>;
}
