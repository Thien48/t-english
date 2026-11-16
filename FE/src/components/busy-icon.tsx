import type { ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import styles from "./busy-icon.module.css";

/** Swaps an action's icon for a spinner while it runs. Decorative: pair it with a busy label or aria-busy. */
export function BusyIcon({ busy, children, size = 17 }: { busy: boolean; children?: ReactNode; size?: number }) {
  return busy ? <LoaderCircle className={styles.spin} size={size} aria-hidden="true" data-busy-icon /> : <>{children}</>;
}
