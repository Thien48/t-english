import type { SetWord } from './data-types';
import styles from './word-sets.module.css';

/** British IPA for a word; transcriptions written for this project carry a small "AI" mark. */
export function Ipa({ word, label }: { word: SetWord; label: string }) {
  if (!word.ipa) return null;
  return <span className={styles.ipa}>/{word.ipa}/{word.ipaAi && <abbr className={styles.ipaAi} title={label} aria-label={label}>AI</abbr>}</span>;
}
