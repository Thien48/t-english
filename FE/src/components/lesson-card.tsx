"use client";

import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { AppCard } from "./app-card";
import styles from "./lesson-card.module.css";

type LessonCardProps = {
  title: string;
  /** Language of the title when it differs from the page. */
  titleLang?: string;
  /** What the item is: a unit number, a test part, a task type. */
  tag?: ReactNode;
  level?: string;
  badge?: ReactNode;
  description?: ReactNode;
  descriptionLang?: string;
  meta?: ReactNode;
  /** The single action. The whole card triggers it. */
  action: { label: string; name: string; id?: string; disabled?: boolean; onClick: () => void };
  /** Secondary controls, kept above the card-wide click area. */
  children?: ReactNode;
};

/** UI-04: the one list card. Same order everywhere: tag and level, title, description, then facts beside the action. */
export function LessonCard({ title, titleLang, tag, level, badge, description, descriptionLang, meta, action, children }: LessonCardProps) {
  return <AppCard className={styles.card}>
    {/* Without a tag the level sits beside the title, so it does not open an empty row. */}
    {tag && <div className={styles.top}>
      <span className={styles.tag}>{tag}</span>{badge}{level && <span className={styles.level}>{level}</span>}
    </div>}
    <div className={styles.top}><h2 lang={titleLang} className={styles.title}>{title}</h2>{!tag && badge}{level && !tag && <span className={styles.level}>{level}</span>}</div>
    {description && <p lang={descriptionLang} className={styles.description}>{description}</p>}
    <div className={styles.foot}>
      {meta && <p className={styles.meta}>{meta}</p>}
      <button type="button" data-card-link id={action.id} className={styles.action} disabled={action.disabled} aria-label={action.name} onClick={action.onClick}>{action.label}<ArrowRight size={17} aria-hidden="true" /></button>
    </div>
    {children && <div className={styles.more}>{children}</div>}
  </AppCard>;
}

/** Grid for LessonCard. Pass `ordered` when the order is a learning sequence; children are then `<li>` items. */
export function CardGrid({ children, ordered = false }: { children: ReactNode; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "div";
  return <Tag className={styles.grid}>{children}</Tag>;
}
