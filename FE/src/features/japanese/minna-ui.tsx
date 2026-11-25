"use client";

import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import { japaneseAudioCopy } from '@/i18n/japanese-audio';
import type { Locale } from '@/i18n/messages';
import { speakable } from './minna-content';
import type { useJapaneseSpeech } from './use-japanese-speech';
import styles from './japanese-minna.module.css';

export type Speech = ReturnType<typeof useJapaneseSpeech>;

export function SpeakButton({ id, text, label, speech }: { id: string; text: string; label: string; speech: Speech }) {
  const playing = speech.playingId === id;
  return <button type="button" className={styles.speak} aria-label={label} aria-pressed={playing} onClick={event => { event.stopPropagation(); speech.speak(id, speakable(text)); }}>
    <Volume2 size={18} aria-hidden="true" fill={playing ? 'currentColor' : 'none'} />
  </button>;
}

export function AudioStatus({ speech, locale }: { speech: Speech; locale: Locale }) {
  const audio = japaneseAudioCopy[locale];
  const text = speech.error ? audio[speech.error] : speech.loading ? audio.loading : speech.playingId ? audio.playing : null;
  return <p role="status" className={`${styles.status} ${speech.error ? styles.error : ''}`}>{text}</p>;
}

/**
 * UI-015 header band shared by the Japanese screens: identity on the left (level badge, title, meta, a short intro),
 * the learner's status or the screen's primary context on the right.
 */
export function PageHead({ id, title, meta, intro, aside, level = 'N5' }: { id: string; title: string; meta?: ReactNode; intro?: string; aside?: ReactNode; level?: string }) {
  return <header className={styles.head}>
    <div className={styles.headMain}>
      <span className={styles.level}>{level}</span>
      <h1 id={id} className={styles.title}>{title}</h1>
      {meta && <p className={styles.meta}>{meta}</p>}
      {intro && <p className={styles.headIntro}>{intro}</p>}
    </div>
    {aside && <div className={styles.headAside}>{aside}</div>}
  </header>;
}

/** Page numbers around the current page, with gaps marked as null (1 … 4 5 6 … 58). */
export function pageWindow(page: number, pages: number): (number | null)[] {
  const wanted = new Set([0, pages - 1, page - 1, page, page + 1].filter(index => index >= 0 && index < pages));
  const sorted = [...wanted].sort((a, b) => a - b);
  return sorted.flatMap((index, position) => position > 0 && index - sorted[position - 1] > 1 ? [null, index] : [index]);
}

export type PagerLabels = { pages: string; page: (n: number) => string; previous: string; next: string };

/** UI-015 shared pager: previous, a window of numbered pages (aria-current) and next; focus stays on the used control. */
export function Pager({ page, pages, onChange, labels }: { page: number; pages: number; onChange: (page: number) => void; labels: PagerLabels }) {
  return <nav className={styles.pager} aria-label={labels.pages}>
    <button type="button" className={styles.pageButton} aria-label={labels.previous} disabled={page === 0} onClick={() => onChange(page - 1)}><ChevronLeft size={18} aria-hidden="true" /></button>
    {pageWindow(page, pages).map((index, position) => index === null
      ? <span key={`gap-${position}`} className={styles.pageGap} aria-hidden="true">…</span>
      : <button key={index} type="button" className={styles.pageButton} aria-label={labels.page(index + 1)} aria-current={index === page ? 'page' : undefined} onClick={() => onChange(index)}>{index + 1}</button>)}
    <button type="button" className={styles.pageButton} aria-label={labels.next} disabled={page === pages - 1} onClick={() => onChange(page + 1)}><ChevronRight size={18} aria-hidden="true" /></button>
  </nav>;
}
