"use client";

import { useLocale } from '@/i18n/locale-provider';
import { japaneseContentCopy } from '@/i18n/japanese-content';
import type { catalog } from './catalog';
import styles from './japanese-example-notes.module.css';

type Example = NonNullable<(typeof catalog)[number]['readings'][number]['example']>;
export function JapaneseExampleNotes({ example }: { example: Example }) {
  const { locale } = useLocale();
  const t = japaneseContentCopy[locale];
  return <div className={styles.notes} data-example-provenance data-annotation-review={example.annotationNeedsReview ? 'pending' : 'source'}>
    {example.vocabularyLevel && <span>{t.level} {example.vocabularyLevel}</span>}
    {example.annotationNeedsReview && <span>{t.annotation}</span>}
  </div>;
}
