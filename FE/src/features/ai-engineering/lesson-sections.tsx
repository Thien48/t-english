"use client";

import { useEffect, useRef, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, List } from "lucide-react";
import styles from "./guide.module.css";
import { groupLessonParts, lessonPartPurposes } from "./lesson-navigation";

export type LessonPart = { id: string; label: string; body: ReactNode };
const changeEvent = "ai-lesson-section-change";
const getHash = () => window.location.hash.slice(1);
const serverHash = () => "";
function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  window.addEventListener("popstate", listener);
  window.addEventListener(changeEvent, listener);
  return () => {
    window.removeEventListener("hashchange", listener);
    window.removeEventListener("popstate", listener);
    window.removeEventListener(changeEvent, listener);
  };
}
function isOrdinaryClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export function LessonSections({ parts: sourceParts }: { parts: LessonPart[] }) {
  const groups=groupLessonParts(sourceParts);
  const parts=groups.flatMap(group=>group.parts);
  const hash = useSyncExternalStore(subscribe, getHash, serverHash);
  const index = Math.max(0, parts.findIndex(part => part.id === hash));
  const selected = parts[index];
  const menu = useRef<HTMLElement>(null);

  // An existing bookmarked section opens that section and keeps its menu in reach.
  useEffect(() => {
    if (sourceParts.some(part => part.id === getHash())) {
      const frame = requestAnimationFrame(() => menu.current?.scrollIntoView({ block: "start", behavior: "instant" }));
      return () => cancelAnimationFrame(frame);
    }
  }, [sourceParts]);

  function select(event: MouseEvent<HTMLAnchorElement>, id: string, fromFooter = false) {
    if (!isOrdinaryClick(event)) return;
    event.preventDefault();
    const href = "#" + id;
    if (window.location.hash !== href) {
      window.history.pushState(null, "", href);
      window.dispatchEvent(new Event(changeEvent));
    }
    if (fromFooter) {
      requestAnimationFrame(() => {
        menu.current?.scrollIntoView({ block: "start", behavior: "instant" });
        menu.current?.querySelector<HTMLAnchorElement>('a[href="' + href + '"]')?.focus({ preventScroll: true });
      });
    }
  }
  function followInternal(event: MouseEvent<HTMLDivElement>) {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest<HTMLAnchorElement>("a[href^='#']");
    const id = link?.getAttribute("href")?.slice(1);
    if (!id || !parts.some(part => part.id === id) || event.defaultPrevented) return;
    if (!isOrdinaryClick(event)) return;
    event.preventDefault();
    if (window.location.hash !== "#" + id) {
      window.history.pushState(null, "", "#" + id);
      window.dispatchEvent(new Event(changeEvent));
    }
    requestAnimationFrame(() => {
      menu.current?.scrollIntoView({ block: "start", behavior: "instant" });
      menu.current?.querySelector<HTMLAnchorElement>('a[href="#' + id + '"]')?.focus({ preventScroll: true });
    });
  }

  return <div className={styles.lessonSections} data-lesson-sections>
    <nav className={styles.sectionMenu} id="lesson-section-menu" ref={menu} aria-label="Trong bài học">
      <div className={styles.sectionMenuHeader}>
        <span><List size={18} aria-hidden /> <strong>Nội dung bài học</strong></span>
        <span className={styles.sectionCount} aria-live="polite">Phần {index + 1}/{parts.length}</span>
      </div>
      <div className={styles.sectionGroups}>
        {groups.map(group=><div key={group.id} className={styles.sectionGroup} data-lesson-group={group.id}>
          <span id={"lesson-group-"+group.id} className={styles.sectionGroupLabel}>{group.label}</span>
          <div className={styles.sectionChips} role="group" aria-labelledby={"lesson-group-"+group.id}>
            {group.parts.map(part => <a key={part.id} href={"#" + part.id}
              aria-current={part.id === selected.id ? "location" : undefined}
              aria-controls={"lesson-panel-" + part.id}
              onClick={event => select(event, part.id)}>
              <span>{part.label}</span>{part.id === selected.id && <Check size={15} aria-hidden />}
            </a>)}
          </div>
        </div>)}
      </div>
      <p className={styles.sectionPurpose} data-lesson-purpose aria-live="polite"><strong>{selected.label}:</strong> {lessonPartPurposes[selected.id] ?? "Đọc thêm kiến thức liên quan đến chủ đề."}</p>
      <div className={styles.sectionTrack} aria-hidden><span style={{transform: "scaleX(" + ((index + 1) / parts.length) + ")"}} /></div>
    </nav>
    <div className={styles.sectionViewport} onClick={followInternal}>
      {parts.map(part => <div key={part.id} id={"lesson-panel-" + part.id}
        data-lesson-part={part.id} hidden={part.id !== selected.id}
        role="region" aria-label={part.label} className={styles.lessonPart}>
        {part.body}
      </div>)}
    </div>
    <nav className={styles.sectionPager} aria-label="Phần trước và phần tiếp theo">
      {index > 0 ? <a href={"#" + parts[index-1].id} onClick={event => select(event, parts[index-1].id, true)}><ArrowLeft size={18} aria-hidden/><span><small>Phần trước</small><strong>{parts[index-1].label}</strong></span></a> : <span className={styles.sectionStart}>Bắt đầu bài học</span>}
      {index < parts.length - 1 ? <a className={styles.sectionNext} href={"#" + parts[index+1].id} onClick={event => select(event, parts[index+1].id, true)}><span><small>Phần tiếp theo</small><strong>{parts[index+1].label}</strong></span><ArrowRight size={18} aria-hidden/></a> : <span className={styles.sectionStart}>Đã đến phần cuối</span>}
    </nav>
  </div>;
}
