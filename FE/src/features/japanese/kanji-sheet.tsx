"use client";

import { useId, useState } from 'react';
import { ChevronDown, Volume2 } from 'lucide-react';
import { AppCard } from '@/components/app-card';
import type { Locale } from '@/i18n/messages';
import { KanjiFurigana } from './kanji-furigana';
import { sentenceKana, toHiragana } from './source-alignment';
import type { KanjiSheetData, SheetColumn } from './kanji-sheets';
import styles from './kanji-sheet.module.css';

type Speech = { playingId: string | null; speak: (id: string, text: string) => void };

export const kanjiSheetCopy = {
  vi: { on: 'Âm On', kun: 'Âm Kun', meaning: 'Ý nghĩa', example: 'Ví dụ', special: 'Cách đọc đặc biệt', rare: 'Âm ít gặp', noOn: 'Chữ này không có âm On.', noKun: 'Chữ này không có âm Kun.', expand: 'Xem đầy đủ', collapse: 'Thu gọn', listen: 'Nghe', review: 'Hán Việt, nghĩa và bản dịch do AI soạn · Chưa được duyệt', choose: 'Chọn', unchoose: 'Bỏ chọn', source: 'Tatoeba' },
  en: { on: 'On reading', kun: 'Kun reading', meaning: 'Meaning', example: 'Example', special: 'Special readings', rare: 'Rare readings', noOn: 'This kanji has no On reading.', noKun: 'This kanji has no Kun reading.', expand: 'Show all', collapse: 'Show less', listen: 'Listen to', review: 'Sino-Vietnamese, meanings and translations by AI · Awaiting review', choose: 'Select', unchoose: 'Deselect', source: 'Tatoeba' },
  es: { on: 'Lectura On', kun: 'Lectura Kun', meaning: 'Significado', example: 'Ejemplo', special: 'Lecturas especiales', rare: 'Lecturas poco comunes', noOn: 'Este kanji no tiene lectura On.', noKun: 'Este kanji no tiene lectura Kun.', expand: 'Ver todo', collapse: 'Ver menos', listen: 'Escuchar', review: 'Sino-vietnamita, significados y traducciones por IA · Pendiente de revisión', choose: 'Seleccionar', unchoose: 'Deseleccionar', source: 'Tatoeba' },
  ja: { on: '音読み', kun: '訓読み', meaning: '意味', example: '例文', special: '特別な読み', rare: 'まれな読み', noOn: 'この漢字に音読みはありません。', noKun: 'この漢字に訓読みはありません。', expand: 'すべて表示', collapse: '閉じる', listen: '聞く', review: '漢越音・意味・翻訳はAI作成・確認待ち', choose: '選択', unchoose: '選択解除', source: 'Tatoeba' },
} satisfies Record<Locale, Record<string, string>>;

// Readings are stored as KANJIDIC strings (イチ, ひと-, みっ.つ); learners see the plain kana stem.
const displayReading = (reading: string) => reading.replaceAll('-', '').split('.')[0];

function SpeakButton({ id, text, label, speech }: { id: string; text: string; label: string; speech: Speech }) {
  const playing = speech.playingId === id;
  return <button type="button" className={styles.speak} aria-label={label} aria-pressed={playing} onClick={() => speech.speak(id, text)}>
    <Volume2 size={18} aria-hidden="true" fill={playing ? 'currentColor' : 'none'} />
  </button>;
}

function Column({ sheet, kind, column, t, speech }: { sheet: KanjiSheetData; kind: 'on' | 'kun'; column: SheetColumn; t: typeof kanjiSheetCopy.vi; speech: Speech }) {
  const headingId = `${sheet.id}-${kind}`;
  return <section className={styles.column} aria-labelledby={headingId} data-sheet-column={kind}>
    <h3 id={headingId} className={styles.columnHead}>
      <span className={kind === 'on' ? styles.on : styles.kun}>{kind === 'on' ? t.on : t.kun}</span>
      <span lang="ja" className={styles.readingList}>{column.readings.length ? column.readings.map(displayReading).filter((value, index, all) => all.indexOf(value) === index).map(value => kind === 'on' ? toHiragana(value) : value).join('・') : '—'}</span>
    </h3>
    {column.words.length ? <ul className={styles.words}>{column.words.map(word => <li key={word.word}>
      <span className={styles.word}><ruby lang="ja">{word.word}<rp>(</rp><rt>{word.reading}</rt><rp>)</rp></ruby><span className={styles.wordMeaning} lang="vi">{word.meaningVi}</span></span>
      <SpeakButton id={`${sheet.id}-${kind}-${word.word}`} text={word.reading} label={`${t.listen} ${word.word}`} speech={speech} />
    </li>)}</ul> : <p className={styles.empty}>{kind === 'on' ? t.noOn : t.noKun}</p>}
    {column.example && <div className={styles.example}>
      <p className={styles.exampleLabel}>{t.example}</p>
      <div className={styles.exampleRow}>
        <p lang="ja" className={styles.sentence}><KanjiFurigana text={column.example.furigana} /></p>
        <SpeakButton id={`${sheet.id}-${kind}-example`} text={sentenceKana(column.example.furigana)} label={`${t.listen} ${t.example}`} speech={speech} />
      </div>
      <p lang="vi" className={styles.translation}>{column.example.translation}</p>
      {column.example.tatoebaId && <a className={styles.source} href={`https://tatoeba.org/en/sentences/show/${column.example.tatoebaId}`}>{t.source} #{column.example.tatoebaId}</a>}
    </div>}
  </section>;
}

export function KanjiSheet({ sheet, locale, selected, onToggle, speech }: { sheet: KanjiSheetData; locale: Locale; selected: boolean; onToggle: () => void; speech: Speech }) {
  const t = kanjiSheetCopy[locale];
  // Below 760px the sheet starts collapsed: each reading shows its first word only. Desktop always shows everything.
  const [expanded, setExpanded] = useState(false);
  const bodyId = useId();
  return <AppCard as="article" className={`${styles.sheet} ${selected ? styles.selected : ''}`} aria-labelledby={`${sheet.id}-title`} data-kanji-sheet={sheet.character} data-expanded={expanded}>
    <div className={styles.identity}>
      <button type="button" className={styles.select} data-kanji-select aria-pressed={selected} aria-label={`${selected ? t.unchoose : t.choose} ${sheet.character}`} aria-describedby={`${sheet.id}-review`} onClick={onToggle}>
        <span aria-hidden="true" className={styles.check}>{selected ? '✓' : ''}</span>
      </button>
      <h2 id={`${sheet.id}-title`} className={styles.title}><span lang="ja" className={styles.kanji}>{sheet.character}</span><span className={styles.hanViet}>{sheet.hanViet}</span></h2>
      <p className={styles.meaning}><span>{t.meaning}:</span> <strong lang="vi">{sheet.meaningVi}</strong></p>
      <span id={`${sheet.id}-review`} role="img" className={styles.reviewBadge} aria-label={t.review} title={t.review}>AI</span>
    </div>
    <Column sheet={sheet} kind="on" column={sheet.on} t={t} speech={speech} />
    <Column sheet={sheet} kind="kun" column={sheet.kun} t={t} speech={speech} />
    <button type="button" className={styles.expand} aria-expanded={expanded} aria-controls={`${bodyId}-extras`} onClick={() => setExpanded(value => !value)}>
      <ChevronDown size={18} aria-hidden="true" />{expanded ? t.collapse : t.expand}
    </button>
    {(sheet.special.length > 0 || sheet.rare.length > 0) && <div id={`${bodyId}-extras`} className={styles.extras}>
      {sheet.special.length > 0 && <p className={styles.special}><strong>{t.special}:</strong> {sheet.special.map((word, index) => <span key={word.word}>{index > 0 && ' · '}<ruby lang="ja">{word.word}<rp>(</rp><rt>{word.reading}</rt><rp>)</rp></ruby> <span lang="vi">{word.meaningVi}</span></span>)}</p>}
      {sheet.rare.length > 0 && <details className={styles.rare}><summary>{t.rare} ({sheet.rare.length})</summary><p lang="ja">{sheet.rare.map(reading => `${reading.kind} ${displayReading(reading.reading)}`).join(' · ')}</p></details>}
    </div>}
  </AppCard>;
}
