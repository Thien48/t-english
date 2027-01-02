import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { AppCard } from "./app-card";
import styles from "./start-picker.module.css";

export type StartOption<T extends string> = { level: T; label: string; description: string };

/** UI-11: "Where do you start?" for both study paths: the question on one side, the starting points on the other. */
export function StartPicker<T extends string>({ id, title, hint, facts, options, suggested, suggestedLabel, isCurrent, onPick, links, footer }: {
  id: string; title: string; hint: string; facts?: readonly { label: string; value: string }[]; options: readonly StartOption<T>[];
  suggested?: string | null; suggestedLabel: string; isCurrent: (level: T) => boolean; onPick: (level: T) => void; links?: ReactNode; footer?: ReactNode;
}) {
  return <AppCard as="section" className={styles.start} aria-labelledby={id}>
    <div className={styles.lead}>
      <h2 id={id}>{title}</h2>
      <p>{hint}</p>
      {facts && <dl className={styles.facts}>{facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>}
      {links}
    </div>
    <div className={styles.pick}>
      <ul>{options.map(option => <li key={option.level}>
        <button type="button" className={styles.option} data-suggested={option.level === suggested ? "" : undefined} aria-pressed={isCurrent(option.level)} onClick={() => onPick(option.level)}>
          <span className={styles.level}>{option.level}</span>
          <span className={styles.text}><strong>{option.label}{option.level === suggested && <span className={styles.badge}>{suggestedLabel}</span>}</strong><span>{option.description}</span></span>
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </li>)}</ul>
      {footer}
    </div>
  </AppCard>;
}
