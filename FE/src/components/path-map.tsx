"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronRight, Star, type LucideIcon } from "lucide-react";
import { pathNextCopy } from "@/i18n/path-next";
import { useLocale } from "@/i18n/locale-provider";
import styles from "./path-map.module.css";

export type PathMapItem = {
  id: string;
  done: boolean;
  Icon: LucideIcon;
  /** The line above the title: kind, time, tags. Each part stays whole when a narrow card wraps. */
  meta: ReactNode[];
  title: string;
  titleLang?: string;
  preview?: string;
  /** Null when the task has no page of its own; `children` then holds its notes. */
  href: string | null;
  onOpen?: () => void;
  /** A task the learner ticks. Without it the task completes on its own and `autoLabel` says how. */
  tick?: { label: string; onChange: (value: boolean) => void };
  autoLabel?: string;
  /** Passed practice modes of a word set, 0 to 2. Only for tasks that record them. */
  stars?: number;
  children?: ReactNode;
};

/** Done tasks per map when it was last on screen, so a lesson finished elsewhere is shown as it arrives. This page view only. */
const lastSeen = new Map<string, ReadonlySet<string>>();
/** Test hook. */
export const resetPathMapSeen = () => lastSeen.clear();

/**
 * COURSE-008: a path week or unit as a zigzag map, shared by the TOEIC and course paths. Each row is a node followed by
 * its card; even rows mirror in CSS only, so reading and Tab order stay node, card, next node (the direction the line
 * runs). Nothing is locked: later tasks are labelled and still open.
 */
export function PathMap({ mapId, items, ordered = true }: { mapId: string; items: PathMapItem[]; /** False for optional tasks: no "up next" or "better later". */ ordered?: boolean }) {
  const { locale } = useLocale(); const t = pathNextCopy[locale];
  const uid = useId();
  const list = useRef<HTMLOListElement>(null);
  const opened = useRef(0);
  useEffect(() => { opened.current = performance.now(); }, []);
  const [before] = useState(() => lastSeen.get(mapId));
  /** Tasks ticked on this screen, and whether each was the next one at that moment. */
  const [ticked, setTicked] = useState<ReadonlyMap<string, boolean>>(new Map());
  const next = ordered ? items.find(item => !item.done) : undefined;
  const arrived = items.find(item => item.done && before && !before.has(item.id) && !ticked.has(item.id))?.id;

  useEffect(() => { lastSeen.set(mapId, new Set(items.filter(item => item.done).map(item => item.id))); });
  // Back from a finished lesson: bring that task into view (a jump, not a scroll) so its sequence is seen. It waits
  // for the router's own scroll to the top, and lands before the sequence starts at 250 ms.
  useEffect(() => {
    // Only just after opening: progress that syncs in later never moves the page under the reader.
    if (!arrived || performance.now() - opened.current > 2000) return;
    const timer = setTimeout(() => {
      const row = list.current?.querySelector<HTMLElement>(`[data-path-task="${CSS.escape(arrived)}"]`);
      if (!row) return;
      // The task that lights up next has to be on screen too.
      const end = (row.nextElementSibling ?? row).getBoundingClientRect().bottom;
      if (row.getBoundingClientRect().top < 96 || end > window.innerHeight) row.scrollIntoView({ block: "center", behavior: "instant" });
    }, 120);
    return () => clearTimeout(timer);
  }, [arrived]);

  const finishedAs = (item?: PathMapItem) => item?.done ? (ticked.has(item.id) ? "ticked" : before && !before.has(item.id) ? "returned" : undefined) : undefined;

  const label = (text: string) => <><span className={styles.dot}>· </span><span>{text}</span></>;
  // `leaving` copies are what the row showed a moment ago, out of flow and hidden from assistive tech, so states hand over.
  return <ol className={styles.map} ref={list} role="list">{items.map((item, index) => {
    const state = item.done ? "done" : item === next ? "next" : "upcoming";
    const finished = finishedAs(item);
    // Settled when the task finished: earlier tasks done afterwards must not replay its hand-over.
    const wasNext = finished === "ticked" ? ticked.get(item.id) : finished === "returned" && ordered && items.slice(0, index).every(other => before?.has(other.id));
    const litNow = state === "next" && finishedAs(items[index - 1]);
    const metaId = `${uid}-${index}`;
    // Only the title is the link, so its name matches what is read on it; its ::after makes the whole card the target.
    const link = { className: styles.link, lang: item.titleLang, "aria-describedby": metaId };
    const title = item.href === null ? item.title
      // An in-page target is a plain anchor, so the browser fires hashchange.
      : item.href.startsWith("#") ? <a {...link} href={item.href}>{item.title}</a>
      : <Link {...link} href={item.href} onClick={item.onOpen}>{item.title}</Link>;
    const text = <span className={styles.text}>
      <span className={styles.meta} id={metaId}>
        <item.Icon size={16} aria-hidden="true" />{item.meta.map((part, at) => <span key={at} className={styles.part}>{at > 0 && "· "}{part} </span>)}
        {item.stars !== undefined && <span className={styles.srOnly}>· {t.stars(item.stars)} </span>}
        {/* Every state has its label in the same place, so a card keeps its height when the state changes. */}
        {(ordered || item.done) && <span className={styles.state}>
          {(wasNext || litNow) && <span className={styles.leaving} aria-hidden="true">{wasNext ? <span className={styles.nextTag}>{t.upNext}</span> : label(t.later)}</span>}
          <span className={styles.now}>{state === "done" ? label(t.done) : state === "next" ? <><span className={styles.srOnly}>· </span><span className={styles.nextTag}>{t.upNext}</span></> : label(t.later)}</span>
        </span>}
      </span>
      <span className={styles.title} lang={item.href === null ? item.titleLang : undefined}>{title}</span>
      {item.preview && <span className={styles.preview} lang="en">{item.preview}</span>}
    </span>;
    const face = <>
      <span className={styles.face} aria-hidden="true">{finished && <span className={styles.old}>{index + 1}</span>}{item.done
        ? <svg viewBox="0 0 24 24" width="28" height="28"><path d="M5 12.5 10 17.5 19 7.5" pathLength={1} /></svg>
        : index + 1}</span>
      {item.tick && (!item.done || finished) && <span className={styles.tickHint} aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12"><path d="M5 12.5 10 17.5 19 7.5" /></svg></span>}
      {item.stars !== undefined && <span className={styles.stars} aria-hidden="true">{[1, 2].map(star => <Star key={star} size={14} data-on={star <= item.stars! ? "" : undefined} />)}</span>}
    </>;
    return <li key={item.id} className={styles.row} data-path-task={item.id} data-state={state} data-finished={finished} data-was-next={wasNext ? "" : undefined}>
      {item.tick
        ? <label className={styles.node}><input type="checkbox" checked={item.done} aria-label={item.tick.label} onChange={event => {
          const value = event.target.checked;
          if (value) setTicked(ids => new Map(ids).set(item.id, state === "next"));
          item.tick!.onChange(value);
        }} />{face}</label>
        : <span className={styles.node}>{face}<span className={styles.srOnly}>{item.autoLabel}</span></span>}
      {item.href === null ? <div className={styles.card}><div className={styles.stack}>{text}{item.children}</div></div>
        : <div className={`${styles.card} ${styles.open}`}>{text}<ChevronRight className={styles.chevron} size={20} aria-hidden="true" /></div>}
      {index < items.length - 1 && <span className={styles.bend} aria-hidden="true" />}
    </li>;
  })}</ol>;
}
