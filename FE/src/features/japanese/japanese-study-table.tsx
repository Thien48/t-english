"use client";

import { Check, Volume2 } from 'lucide-react';
import { AppCard } from '@/components/app-card';
import { useLocale } from '@/i18n/locale-provider';
import { japaneseStudyCopy } from '@/i18n/japanese-study';
import { japaneseAudioCopy } from '@/i18n/japanese-audio';
import type { catalog } from './catalog';
import type { useJapaneseSpeech } from './use-japanese-speech';
import { KanjiFurigana } from './kanji-furigana';
import { JapaneseExampleNotes } from './japanese-example-notes';
import styles from './japanese-study-table.module.css';

type Props = {
  items: typeof catalog;
  selected: string[];
  onToggle: (id: string) => void;
  speech: ReturnType<typeof useJapaneseSpeech>;
};

export function JapaneseStudyTable({ items, selected, onToggle, speech }: Props) {
  const { locale } = useLocale();
  const t = japaneseStudyCopy[locale], audio = japaneseAudioCopy[locale];
  function listen(id: string, text: string, label: string, description = label) {
    return <button type="button" className={styles.listen} aria-label={`${audio.listen} ${description}`} aria-pressed={speech.playingId === id} onClick={() => speech.speak(id, text)}><Volume2 size={17} aria-hidden="true" /><span>{label}</span></button>;
  }
  return <AppCard as="div" className={styles.frame}>
    <table className={styles.table}>
      <caption className={styles.caption}>{t.title}</caption>
      <colgroup><col className={styles.kanjiColumn} /><col /><col /><col className={styles.meaningColumn} /></colgroup>
      <thead><tr><th scope="col">{t.kanji}</th><th scope="col">On</th><th scope="col">Kun</th><th scope="col">{t.meaning}</th></tr></thead>
      <tbody>{items.map(item => <tr key={item.id} data-study-row data-selected={selected.includes(item.id)}>
        <th scope="row" className={styles.identity}>
          <span lang="ja" className={styles.character}>{item.character}</span>
          <button type="button" className={styles.select} aria-pressed={selected.includes(item.id)} aria-label={`${selected.includes(item.id) ? t.unchoose : t.choose} ${item.character}`} onClick={() => onToggle(item.id)}><Check size={18} aria-hidden="true" /></button>
        </th>
        {(['On', 'Kun'] as const).map(kind => <td key={kind} data-kind={kind}>
          <span className={`${styles.mobileLabel} ${kind === 'On' ? styles.on : styles.kun}`}>{kind}</span>
          {item.readings.filter(reading => reading.kind === kind).length ? item.readings.filter(reading => reading.kind === kind).map(reading => {
            const id = `${item.id}-${kind}-${reading.reading}`, example = reading.example;
            return <section key={reading.reading} className={styles.reading} data-study-reading>
              <div className={styles.readingHeader}><span lang="ja" className={styles.readingText}><b>{reading.stem}</b><span className={styles.okurigana}>{reading.okurigana}</span></span>{!reading.exceptional && listen(id, reading.answer, `${reading.stem}${reading.okurigana}`)}</div>
              {reading.exceptional ? <p className={styles.muted}>{t.bound}</p> : example ? <div className={styles.example}>
                <div className={styles.word}><ruby lang="ja">{example.word}<rt>{example.reading}</rt></ruby>{listen(`${id}-word`, example.reading, `${audio.word} ${example.word}`)}</div>
                <p className={styles.sentence} lang="ja"><KanjiFurigana text={example.furigana} /></p>
                {listen(`${id}-sentence`, example.kana, audio.sentence, `${audio.sentence} ${example.sentence}`)}
                <p className={styles.translation} lang="vi">{example.translation}</p>
                <JapaneseExampleNotes example={example} />
                <span className={styles.review}>{t.review}</span>
                <a className={styles.source} href={`https://tatoeba.org/en/sentences/show/${example.sentenceId}`}>{t.source} #{example.sentenceId}</a>
              </div> : <p className={styles.muted}>{t.unavailable}</p>}
            </section>;
          }) : <p className={styles.muted}>{t.missing}</p>}
        </td>)}
        <td className={styles.meaning}><span className={styles.mobileLabel}>{t.meaning}</span><span lang="vi">{item.meaningVi}</span></td>
      </tr>)}</tbody>
    </table>
  </AppCard>;
}
