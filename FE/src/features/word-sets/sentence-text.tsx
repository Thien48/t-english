"use client";

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { Locale } from '@/i18n/messages';
import { wordSetsCopy } from '@/i18n/word-sets';
import type { SetWord } from './data-types';
import { splitWords, type SentenceWords } from './sentence-words';
import { Ipa } from './word-ipa';
import styles from './sentence-text.module.css';

const cambridge: Record<Locale, string> = { vi: 'english-vietnamese', en: 'english', es: 'english-spanish', ja: 'english-japanese' };
type Card = { at: string; text: string; entries: SetWord[]; top: number; left: number };

/**
 * VOCAB-019: an English sentence whose known words can be pressed for their meaning. With `after`, the sentence has a
 * blank between `before` and `after`, filled by `filled` once the question is answered. The card opens below the word,
 * so the word stays in sight; nothing here touches the Hard clock.
 */
export function SentenceText({ before, after, filled, words, locale }: { before: string; after?: string; filled?: string; words: SentenceWords | null; locale: Locale }) {
  const t = wordSetsCopy[locale]; const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [card, setCard] = useState<Card | null>(null);
  const parts = useMemo(() => ({
    before: splitWords(before, words),
    after: after === undefined ? [] : splitWords(after, words, false),
  }), [before, after, words]);

  useEffect(() => {
    if (!card) return;
    const press = (event: PointerEvent) => { if (!box.current?.contains(event.target as Node)) setCard(null); };
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') { setCard(null); opener.current?.focus(); } };
    document.addEventListener('pointerdown', press); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', press); document.removeEventListener('keydown', key); };
  }, [card]);

  function toggle(button: HTMLButtonElement, at: string, text: string, entries: SetWord[]) {
    if (card?.at === at) { setCard(null); return; }
    const outer = box.current!.getBoundingClientRect(); const rect = button.getBoundingClientRect();
    const width = Math.min(320, outer.width);
    opener.current = button;
    setCard({ at, text, entries, top: rect.bottom - outer.top + 6, left: Math.max(0, Math.min(rect.left - outer.left, outer.width - width)) });
  }
  const draw = (side: 'before' | 'after') => parts[side].map((part, index) => {
    const at = `${side}${index}`;
    if (!part.entries.length) return <span key={at}>{part.text}</span>;
    return <button key={at} type="button" className={styles.word} aria-expanded={card?.at === at} aria-controls={card?.at === at ? id : undefined}
      onClick={event => toggle(event.currentTarget, at, part.text, part.entries)}>{part.text}</button>;
  });

  const meaning = (word: SetWord) => locale === 'vi' ? word.vi : word.definition;
  return <div ref={box} className={styles.box}>
    <p className={styles.sentence} lang="en" data-sentence>
      {draw('before')}
      {after !== undefined && (filled ? <strong className={styles.filled}>{filled}</strong> : <span className={styles.blank}><span className="sr-only" lang={locale}>{t.blank}</span></span>)}
      {draw('after')}
    </p>
    <p className="sr-only" role="status">{card && card.entries.map(entry => `${entry.word}: ${meaning(entry)}`).join('. ')}</p>
    {card && <div id={id} className={styles.card} style={{ top: card.top, left: card.left }} role="group" aria-label={t.meaningOf(card.text)} data-word-card>
      <button type="button" className={styles.close} aria-label={t.closeMeaning} onClick={() => { setCard(null); opener.current?.focus(); }}><X size={18} aria-hidden="true" /></button>
      {card.entries.map(entry => <div key={entry.word} className={styles.entry}>
        <p><strong lang="en">{entry.word}</strong> <Ipa word={entry} label={t.ipaAi} />{entry.pos && <span className={styles.pos}> {t.detail.pos[entry.pos]}</span>}</p>
        <p lang={locale === 'vi' ? 'vi' : 'en'}>{meaning(entry)}</p>
      </div>)}
      <a className={styles.link} href={`https://dictionary.cambridge.org/dictionary/${cambridge[locale]}/${encodeURIComponent(card.entries[0].word.toLocaleLowerCase('en'))}`} target="_blank" rel="noopener noreferrer">{t.cambridge}<ExternalLink size={16} aria-hidden="true" /><span className="sr-only"> {t.newTab}</span></a>
    </div>}
  </div>;
}
