"use client";

import { useEffect, useRef, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, List, ChevronLeft, ChevronRight, LayoutList } from "lucide-react";
import styles from "./guide.module.css";
import { openModuleMenuEvent } from "./module-menu";
import { groupLessonParts, lessonPartPurposes, expandReadingPages, canonicalReadingPage, pageNeighborsInSection, type ReadingPage } from "./lesson-navigation";

export type LessonPart = { id: string; label: string; body: ReactNode; pages?:readonly ReadingPage[] };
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

// Keep the section title/menu stable while showing only one authored slice.
export function LessonReadingPages({pages}:{pages:readonly (ReadingPage & {body:ReactNode})[]}) {
  const hash=canonicalReadingPage(useSyncExternalStore(subscribe,getHash,serverHash));
  const active=pages.find(page=>page.id===hash)?.id ?? pages[0].id;
  return <div className={styles.readingPages}>
    {pages.map(page=><div key={page.id} data-reading-page={page.id} hidden={page.id!==active} className={styles.readingPage} aria-label={page.label} role="region">{page.body}</div>)}
  </div>;
}

type LessonLink = {href:string;label:string};
export function LessonSections({ parts: sourceParts, previousLesson, nextLesson }: { parts: LessonPart[]; previousLesson:LessonLink; nextLesson:LessonLink }) {
  const groups=groupLessonParts(sourceParts);
  const parts=groups.flatMap(group=>group.parts);
  const pages=expandReadingPages(parts);
  const hash=canonicalReadingPage(useSyncExternalStore(subscribe,getHash,serverHash));
  const pageIndex=Math.max(0,pages.findIndex(page=>page.id===hash));
  const selectedPage=pages[pageIndex];
  const index=parts.findIndex(part=>part.id===selectedPage.partId);
  const selected=parts[index];
  const {previous:previousPage,next:nextPage}=pageNeighborsInSection(pages,selectedPage);
  const menu=useRef<HTMLElement>(null);
  const pageContent = useRef<HTMLDivElement>(null);

  // A bookmark opens the actual reading surface rather than the long section menu.
  useEffect(() => {
    if (sourceParts.some(part => part.id === canonicalReadingPage(getHash()) || part.pages?.some(page=>page.id===canonicalReadingPage(getHash())))) {
      const frame = requestAnimationFrame(() => pageContent.current?.scrollIntoView({ block: "start", behavior: "instant" }));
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
        pageContent.current?.scrollIntoView({ block: "start", behavior: "instant" });
        pageContent.current?.focus({preventScroll:true});
      });
    }
  }
  function followInternal(event: MouseEvent<HTMLDivElement>) {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest<HTMLAnchorElement>("a[href^='#']");
    const rawId = link?.getAttribute("href")?.slice(1);
    const id = rawId === "ai-steps" ? "ai-theory" : rawId;
    if (!id || !pages.some(page => page.id === id) || event.defaultPrevented) return;
    if (!isOrdinaryClick(event)) return;
    event.preventDefault();
    if (window.location.hash !== "#" + id) {
      window.history.pushState(null, "", "#" + id);
      window.dispatchEvent(new Event(changeEvent));
    }
    requestAnimationFrame(() => {
      pageContent.current?.scrollIntoView({ block: "start", behavior: "instant" });
      pageContent.current?.focus({preventScroll:true});
    });
  }

  return <div className={styles.lessonSections} data-lesson-sections data-has-pages={selectedPage.total>1}>
    <div className={styles.readingNavigation}>
      <nav className={styles.topicControls} aria-label="Bài trước và bài tiếp theo">
        <button type="button" className={styles.mobileModules} aria-label="Mở menu module" onClick={()=>window.dispatchEvent(new Event(openModuleMenuEvent))}><LayoutList size={17} aria-hidden/><span>Module</span></button>
        <Link href={previousLesson.href} aria-label={previousLesson.label}><ChevronLeft size={18} aria-hidden/><span>{previousLesson.label}</span></Link>
        <button type="button" aria-controls="lesson-section-menu" aria-label="Mục lục bài học" onClick={()=>{menu.current?.scrollIntoView({block:"start",behavior:"instant"});menu.current?.querySelector<HTMLAnchorElement>('a[aria-current="location"]')?.focus({preventScroll:true});}}><List size={17} aria-hidden/><span>Mục lục bài</span></button>
        <Link href={nextLesson.href} aria-label={nextLesson.label}><span>{nextLesson.label}</span><ChevronRight size={18} aria-hidden/></Link>
      </nav>
      {selectedPage.total>1 && <nav className={styles.bookControls} aria-label="Lật trang trong mục">
        {previousPage ? <a href={"#" + previousPage.id} aria-label="Trang trước" title={previousPage.label} onClick={event=>select(event,previousPage.id,true)}><ArrowLeft size={18} aria-hidden/><span className={styles.pageArrowLabel}>Trang trước</span></a> : <button type="button" disabled aria-label="Trang trước"><ArrowLeft size={18} aria-hidden/><span className={styles.pageArrowLabel}>Trang trước</span></button>}
        <div className={styles.bookPosition} aria-live="polite">
          <strong>{selectedPage.label}</strong>
          <span>Trang {selectedPage.position}/{selectedPage.total} · {selected.label}</span>
        </div>
        {nextPage ? <a className={styles.bookNext} href={"#" + nextPage.id} aria-label="Trang tiếp theo" title={nextPage.label} onClick={event=>select(event,nextPage.id,true)}><span className={styles.pageArrowLabel}>Trang sau</span><ArrowRight size={18} aria-hidden/></a> : <button type="button" disabled aria-label="Trang tiếp theo"><span className={styles.pageArrowLabel}>Trang sau</span><ArrowRight size={18} aria-hidden/></button>}
      </nav>}
    </div>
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
              onClick={event => select(event, part.id, true)}>
              <span>{part.label}</span>{part.id === selected.id && <Check size={15} aria-hidden />}
            </a>)}
          </div>
        </div>)}
      </div>
      <p className={styles.sectionPurpose} data-lesson-purpose aria-live="polite"><strong>{selected.label}:</strong> {lessonPartPurposes[selected.id] ?? "Đọc thêm kiến thức liên quan đến chủ đề."}</p>
      <div className={styles.sectionTrack} aria-hidden><span style={{transform: "scaleX(" + ((index + 1) / parts.length) + ")"}} /></div>
    </nav>
    <div className={styles.sectionViewport} onClick={followInternal} ref={pageContent} tabIndex={-1}>
      {parts.map(part => <div key={part.id} id={"lesson-panel-" + part.id}
        data-lesson-part={part.id} hidden={part.id !== selected.id}
        role="region" aria-label={part.label} className={styles.lessonPart}>
        {part.body}
      </div>)}
    </div>
  </div>;
}
