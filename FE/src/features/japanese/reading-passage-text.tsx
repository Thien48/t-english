"use client";

import { Fragment, useId, useState } from 'react';
import { useLocale } from '@/i18n/locale-provider';
import { japaneseSentenceTranslationCopy } from '@/i18n/japanese-sentence-translation';
import { KanjiFurigana } from './kanji-furigana';
import styles from './japanese-minna.module.css';
import reading from './japanese-reading.module.css';

/** A numbered item ("1. ", "2. ") opens a new group so several short readings do not run together. */
export const startsItem = (line: string) => /^\d{1,2}\. /.test(line);

/** Puts each "A: … B: …" turn of a one-line dialogue on its own line (render with white-space: pre-line). */
export const splitTurns = (text: string) => text.replace(/(?<=\S) (?=[AB][:：])/g, '\n');

/** Same split for inline text such as feedback, using <br> so it needs no extra CSS. */
export const TurnLines = ({ text }: { text: string }) => splitTurns(text).split('\n').map((line, index) => <Fragment key={index}>{index > 0 && <br />}{line}</Fragment>);

export type ReadingSentence = { text: string; translation: string };

/** Authored pairs preserve Japanese sentence boundaries and Vietnamese meaning, including dialogue. */
export function ReadingPassageText({ text, sentences }: { text: string; sentences: readonly ReadingSentence[] }) {
  const { locale } = useLocale();
  const t = japaneseSentenceTranslationCopy[locale];
  const id = useId();
  const [sentenceMode, setSentenceMode] = useState(false);
  const [revealed, setRevealed] = useState<number[]>([]);
  const toggle = (index: number) => setRevealed(current => current.includes(index) ? current.filter(value => value !== index) : [...current, index]);

  return <div className={reading.sentenceReader}>
    <button type="button" className={styles.button} aria-pressed={sentenceMode} aria-controls={`${id}-text`} onClick={() => setSentenceMode(value => !value)}>{t.mode}</button>
    <div id={`${id}-text`} className={reading.sentenceList}>
      {sentenceMode ? <>
        <p className={styles.muted}>{t.hint}</p>
        {sentences.map((sentence, index) => {
          const expanded = revealed.includes(index);
          const translationId = `${id}-${index}`;
          return <div key={index} className={reading.sentence}>
            <p lang="ja" className={`${reading.text} ${styles.jp}`}><KanjiFurigana text={sentence.text} /></p>
            <button type="button" className={styles.button} aria-expanded={expanded} aria-controls={translationId} onClick={() => toggle(index)}>{expanded ? t.hide(index + 1) : t.show(index + 1)}</button>
            <div id={translationId} hidden={!expanded} className={reading.translation}><p lang="vi">{sentence.translation}</p></div>
          </div>;
        })}
      </> : text.split('\n').map((paragraph, index) => <p key={index} lang="ja" className={`${reading.text} ${styles.jp} ${startsItem(paragraph) ? reading.itemStart : ''}`}><KanjiFurigana text={paragraph} /></p>)}
    </div>
  </div>;
}
