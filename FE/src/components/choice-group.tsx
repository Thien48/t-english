"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./choice-group.module.css";

export type Choice<T extends string> = { value: T; label: ReactNode; detail?: ReactNode };

/** Keeps the selected option visible in the swipeable phone row. Moves only the row, never the page. */
function useSelectedInView(value: string) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = row.current;
    const selected = box?.querySelector<HTMLElement>("[data-selected]");
    if (!box || !selected || box.scrollWidth <= box.clientWidth) return;
    const outer = box.getBoundingClientRect(), inner = selected.getBoundingClientRect();
    if (inner.left < outer.left + 16) box.scrollLeft += inner.left - outer.left - 16;
    else if (inner.right > outer.right - 16) box.scrollLeft += inner.right - outer.right + 16;
  }, [value]);
  return row;
}

/**
 * UI-03: the one filter control. Native radios, so arrow keys and screen readers work as the browser defines them.
 * On phones the options stay on one row that scrolls sideways.
 */
export function ChoiceGroup<T extends string>({ legend, name, value, options, onChange }: {
  legend: string; name: string; value: T; options: readonly Choice<T>[]; onChange: (value: T) => void;
}) {
  const row = useSelectedInView(value);
  return <fieldset className={styles.group}>
    <legend className={styles.legend}>{legend}</legend>
    <div ref={row} className={styles.row}>
      {options.map(option => <label key={option.value} data-selected={value === option.value || undefined} className={styles.choice}>
        <input type="radio" name={name} checked={value === option.value} onChange={() => onChange(option.value)} />{option.label}
        {option.detail && <small>{option.detail}</small>}
      </label>)}
    </div>
  </fieldset>;
}

/** The same look for switching what a page shows. These are buttons (`aria-pressed`), because they change the view at once. */
export function ChoiceButtons<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: readonly Choice<T>[]; onChange: (value: T) => void;
}) {
  const row = useSelectedInView(value);
  return <div ref={row} className={`${styles.row} ${styles.buttons}`} role="group" aria-label={label}>
    {options.map(option => <button key={option.value} type="button" data-selected={value === option.value || undefined} className={styles.choice} aria-pressed={value === option.value} onClick={() => onChange(option.value)}>
      {option.label}{option.detail && <small>{option.detail}</small>}
    </button>)}
  </div>;
}

/** Lays several groups out side by side where there is room. */
export function FilterBar({ children }: { children: ReactNode }) {
  return <div className={styles.bar}>{children}</div>;
}
