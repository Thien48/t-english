import type { ReactNode, Ref } from "react";
import styles from "./page-header.module.css";

type PageHeaderProps = {
  id: string;
  title: string;
  /** Set when a page moves focus back to its title after closing a lesson. */
  titleRef?: Ref<HTMLHeadingElement>;
  /** Short fixed label such as a JLPT level. Never a sentence and never a repeat of the title. */
  badge?: string;
  meta?: ReactNode;
  intro?: string;
  /** Buttons that belong to the whole page. At most one is the page's main action. */
  actions?: ReactNode;
  /** The learner's status or the current selection, shown as an inset panel. */
  aside?: ReactNode;
};

/** UI-02: the one page heading. Every section opens with the same band, so moving between sections keeps its place. */
export function PageHeader({ id, title, titleRef, badge, meta, intro, actions, aside }: PageHeaderProps) {
  return <header className={styles.head} data-page-header>
    <div className={styles.main}>
      <div className={styles.heading}>
        <h1 id={id} ref={titleRef} tabIndex={titleRef ? -1 : undefined} className={styles.title}>{title}</h1>
        {badge && !title.includes(badge) && <span className={styles.badge}>{badge}</span>}
      </div>
      {meta && <p className={styles.meta}>{meta}</p>}
      {intro && <p className={`${styles.intro} ${meta ? styles.optional : ""}`}>{intro}</p>}
    </div>
    {actions && <div className={styles.actions}>{actions}</div>}
    {aside && <div className={styles.aside}>{aside}</div>}
  </header>;
}
