"use client";

import Link from "next/link";
import { useId, type MouseEvent } from "react";
import { ArrowRight, Check, Route } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { pathNextCopy } from "@/i18n/path-next";
import { LESSON_PARAM_EVENT, rememberPathTarget, type PathKind } from "./path-return";
import styles from "./path-next.module.css";

/** The task after the one just finished. `href` is null for tasks done on the path page itself (grammar notes, ticks). */
export type NextStep = { kind: string; label: string; lang?: string; href: string | null; section?: string; id?: string };

/** COURSE-007: next task of the path as the primary action, plus the way back to the path. */
export function PathNextView({ path, step, pathHref, heading: Heading = "h3" }: { path: PathKind; step: NextStep | null; pathHref: string; heading?: "h2" | "h3" }) {
  const { locale } = useLocale();
  const titleId = useId();
  const t = pathNextCopy[locale];

  function follow(event: MouseEvent<HTMLAnchorElement>) {
    if (!step?.href || !step.section || !step.id) return;
    rememberPathTarget(path, step.section, step.id);
    // The next lesson can live on this same page (another word set): Next keeps the page mounted, so hand the link to
    // the page's lesson parameter reader instead of navigating (the URL stays clean, as after any deep link).
    const url = new URL(step.href, window.location.href);
    if (url.pathname !== window.location.pathname || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    window.dispatchEvent(new CustomEvent(LESSON_PARAM_EVENT, { detail: url.href }));
  }

  return <section className={styles.block} aria-labelledby={titleId} data-path-next={path}>
    <Heading id={titleId} className={styles.head}>{step ? <Route size={18} aria-hidden="true" /> : <Check size={18} aria-hidden="true" />}{t.title}</Heading>
    {step ? <p className={styles.kind}>{t.next(step.kind)}</p> : <p className={styles.kind}>{t.allDone}</p>}
    <div className={styles.actions}>
      {step && (step.href
        ? <Link className={`${styles.link} ${styles.primary}`} href={step.href} onClick={follow}><span lang={step.lang}>{step.label}</span><ArrowRight size={18} aria-hidden="true" /></Link>
        : <Link className={`${styles.link} ${styles.primary}`} href={pathHref}><span><span lang={step.lang}>{step.label}</span> · {t.onPath}</span><ArrowRight size={18} aria-hidden="true" /></Link>)}
      <Link className={styles.link} href={pathHref}>{t.back}</Link>
    </div>
  </section>;
}
