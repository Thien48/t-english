import type { SetWord } from './data-types';
import styles from './word-sets.module.css';

/** British IPA for a word; transcriptions written for this project carry a small "AI" mark. */
export function Ipa({ word, label }: { word: SetWord; label: string }) {
  if (!word.ipa) return null;
  return <span className={styles.ipa}>/{word.ipa}/{word.ipaAi && <abbr className={styles.ipaAi} title={label} aria-label={label}>AI</abbr>}</span>;
}

/** CONTENT-010: the word's CEFR level as a small badge; the full wording (CEFR-J level or frequency estimate) is read out. */
export function CefrBadge({ word, label }: { word: SetWord; label: (level: string, band: boolean) => string }) {
  if (!word.cefr) return null;
  const text = label(word.cefr, Boolean(word.cefrBand));
  return <span className={styles.cefr} title={text}><span aria-hidden="true">{word.cefr}{word.cefrBand ? '*' : ''}</span><span className="sr-only">{text}</span></span>;
}
