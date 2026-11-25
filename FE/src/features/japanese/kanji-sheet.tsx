"use client";

import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Check, Volume2, X } from 'lucide-react';
import { AppCard } from '@/components/app-card';
import type { Locale } from '@/i18n/messages';
import { KanjiFurigana } from './kanji-furigana';
import { sentenceKana, toHiragana } from './source-alignment';
import type { KanjiSheetData, SheetColumn } from './kanji-sheets';
import styles from './kanji-sheet.module.css';

// Stroke data (KanjiVG) is only downloaded when a learner opens a kanji's full sheet.
const KanjiStrokeOrder = lazy(() => import('./kanji-stroke-order'));

type Speech = { playingId: string | null; speak: (id: string, text: string) => void; stop?: () => void };
type Copy = typeof kanjiSheetCopy.vi;

export const kanjiSheetCopy = {
  vi: { onShort: 'On', kunShort: 'Kun', on: 'Âm On', kun: 'Âm Kun', meaning: 'Ý nghĩa', example: 'Ví dụ', special: 'Cách đọc đặc biệt', rare: 'Âm ít gặp', noOn: 'Chữ này không có âm On.', noKun: 'Chữ này không có âm Kun.', expand: 'Xem đầy đủ', close: 'Đóng', listen: 'Nghe', review: 'Hán Việt, nghĩa và bản dịch do AI soạn · Chưa được duyệt', choose: 'Chọn', unchoose: 'Bỏ chọn', source: 'Tatoeba', strokesLoading: 'Đang tải thứ tự nét…' },
  en: { onShort: 'On', kunShort: 'Kun', on: 'On reading', kun: 'Kun reading', meaning: 'Meaning', example: 'Example', special: 'Special readings', rare: 'Rare readings', noOn: 'This kanji has no On reading.', noKun: 'This kanji has no Kun reading.', expand: 'Show all', close: 'Close', listen: 'Listen to', review: 'Sino-Vietnamese, meanings and translations by AI · Awaiting review', choose: 'Select', unchoose: 'Deselect', source: 'Tatoeba', strokesLoading: 'Loading stroke order…' },
  es: { onShort: 'On', kunShort: 'Kun', on: 'Lectura On', kun: 'Lectura Kun', meaning: 'Significado', example: 'Ejemplo', special: 'Lecturas especiales', rare: 'Lecturas poco comunes', noOn: 'Este kanji no tiene lectura On.', noKun: 'Este kanji no tiene lectura Kun.', expand: 'Ver todo', close: 'Cerrar', listen: 'Escuchar', review: 'Sino-vietnamita, significados y traducciones por IA · Pendiente de revisión', choose: 'Seleccionar', unchoose: 'Deseleccionar', source: 'Tatoeba', strokesLoading: 'Cargando orden de trazos…' },
  ja: { onShort: '音', kunShort: '訓', on: '音読み', kun: '訓読み', meaning: '意味', example: '例文', special: '特別な読み', rare: 'まれな読み', noOn: 'この漢字に音読みはありません。', noKun: 'この漢字に訓読みはありません。', expand: 'すべて表示', close: '閉じる', listen: '聞く', review: '漢越音・意味・翻訳はAI作成・確認待ち', choose: '選択', unchoose: '選択解除', source: 'Tatoeba', strokesLoading: '書き順を読み込んでいます…' },
} satisfies Record<Locale, Record<string, string>>;

// Readings are stored as KANJIDIC strings (イチ, ひと-, みっ.つ); learners see the plain kana stem.
const displayReading = (reading: string) => reading.replaceAll('-', '').split('.')[0];

function SpeakButton({ id, text, label, speech }: { id: string; text: string; label: string; speech: Speech }) {
  const playing = speech.playingId === id;
  return <button type="button" className={styles.speak} aria-label={label} aria-pressed={playing} onClick={() => speech.speak(id, text)}>
    <Volume2 size={18} aria-hidden="true" fill={playing ? 'currentColor' : 'none'} />
  </button>;
}

// compact: reading + first word only (list card). full: every word, the example sentence (dialog).
function Column({ sheet, kind, column, t, speech, full, idPrefix }: { sheet: KanjiSheetData; kind: 'on' | 'kun'; column: SheetColumn; t: Copy; speech: Speech; full: boolean; idPrefix: string }) {
  const headingId = `${idPrefix}-${kind}`;
  const words = full ? column.words : column.words.slice(0, 1);
  return <section className={styles.column} aria-labelledby={headingId} data-sheet-column={kind}>
    <h3 id={headingId} className={styles.columnHead}>
      <span className={kind === 'on' ? styles.on : styles.kun}>{kind === 'on' ? t.on : t.kun}</span>
      <span lang="ja" className={styles.readingList}>{column.readings.length ? column.readings.map(displayReading).filter((value, index, all) => all.indexOf(value) === index).map(value => kind === 'on' ? toHiragana(value) : value).join('・') : '—'}</span>
    </h3>
    {words.length ? <ul className={styles.words}>{words.map(word => <li key={word.word}>
      <span className={styles.word}><ruby lang="ja">{word.word}<rp>(</rp><rt>{word.reading}</rt><rp>)</rp></ruby><span className={styles.wordMeaning} lang="vi">{word.meaningVi}</span></span>
      <SpeakButton id={`${sheet.id}-${kind}-${word.word}`} text={word.reading} label={`${t.listen} ${word.word}`} speech={speech} />
    </li>)}</ul> : <p className={styles.empty}>{kind === 'on' ? t.noOn : t.noKun}</p>}
    {full && column.example && <div className={styles.example}>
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

function Identity({ sheet, t, titleId }: { sheet: KanjiSheetData; t: Copy; titleId: string }) {
  return <>
    <h2 id={titleId} className={styles.title}><span lang="ja" className={styles.kanji}>{sheet.character}</span><span className={styles.hanViet}>{sheet.hanViet}</span></h2>
    <p className={styles.meaning}><span>{t.meaning}:</span> <strong lang="vi">{sheet.meaningVi}</strong></p>
  </>;
}

function KanjiSheetDialog({ sheet, t, locale, speech, audioStatus, audioError, onClose }: { sheet: KanjiSheetData; t: Copy; locale: Locale; speech: Speech; audioStatus: string | null; audioError: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const prefix = `${sheet.id}-full`;
  useEffect(() => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const node = dialog.current;
    const previousOverflow = document.body.style.overflow;
    node?.showModal(); close.current?.focus(); document.body.style.overflow = 'hidden';
    return () => { node?.close(); document.body.style.overflow = previousOverflow; if (trigger?.isConnected) trigger.focus(); };
  }, []);
  return <dialog ref={dialog} className={styles.dialog} aria-labelledby={`${prefix}-title`} data-kanji-dialog={sheet.character}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className={styles.dialogSheet}>
      <div className={styles.identity}>
        <Identity sheet={sheet} t={t} titleId={`${prefix}-title`} />
        <span role="img" className={styles.reviewBadge} aria-label={t.review} title={t.review}>AI</span>
      </div>
      <button ref={close} type="button" className={styles.close} aria-label={t.close} onClick={onClose}><X size={20} aria-hidden="true" /></button>
      <Column sheet={sheet} kind="on" column={sheet.on} t={t} speech={speech} full idPrefix={prefix} />
      <Column sheet={sheet} kind="kun" column={sheet.kun} t={t} speech={speech} full idPrefix={prefix} />
      {/* The page behind a modal dialog is inert, so the dialog announces audio state itself. */}
      <p role="status" className={audioError ? styles.dialogError : styles.dialogStatus}>{audioStatus}</p>
      {(sheet.special.length > 0 || sheet.rare.length > 0) && <div className={styles.extras}>
        {sheet.special.length > 0 && <p className={styles.special}><strong>{t.special}:</strong> {sheet.special.map((word, index) => <span key={word.word}>{index > 0 && ' · '}<ruby lang="ja">{word.word}<rp>(</rp><rt>{word.reading}</rt><rp>)</rp></ruby> <span lang="vi">{word.meaningVi}</span></span>)}</p>}
        {sheet.rare.length > 0 && <details className={styles.rare}><summary>{t.rare} ({sheet.rare.length})</summary><p lang="ja">{sheet.rare.map(reading => `${reading.kind} ${displayReading(reading.reading)}`).join(' · ')}</p></details>}
      </div>}
      <div className={styles.strokeArea}><Suspense fallback={<p role="status">{t.strokesLoading}</p>}><KanjiStrokeOrder character={sheet.character} locale={locale} /></Suspense></div>
    </div>
  </dialog>;
}

// The tile shows the main On and Kun reading (On in hiragana); every reading is in the full sheet.
const tileReadings = (kind: 'on' | 'kun', readings: string[]) => readings.map(displayReading).filter((value, index, all) => all.indexOf(value) === index).slice(0, 1).map(value => kind === 'on' ? toHiragana(value) : value).join('') || '—';

/** Compact list tile: kanji, Hán Việt, meaning and both readings. The tile opens the full sheet; the circle selects it. */
export function KanjiSheet({ sheet, locale, selected, onToggle, speech, audioStatus = null, audioError = false }: { sheet: KanjiSheetData; locale: Locale; selected: boolean; onToggle: () => void; speech: Speech; audioStatus?: string | null; audioError?: boolean }) {
  const t = kanjiSheetCopy[locale];
  const [open, setOpen] = useState(false);
  function closeDialog() { speech.stop?.(); setOpen(false); }
  return <AppCard as="article" className={`${styles.tile} ${selected ? styles.selected : ''}`} aria-labelledby={`${sheet.id}-title`} data-kanji-sheet={sheet.character}>
    <button type="button" className={styles.select} data-kanji-select aria-pressed={selected} aria-label={`${selected ? t.unchoose : t.choose} ${sheet.character}`} aria-describedby={`${sheet.id}-review`} onClick={onToggle}>
      {/* UI-015: a visible label says what the circle does; the accessible name starts with the same words. */}
      <span aria-hidden="true" className={styles.check}>{selected && <Check size={14} strokeWidth={3} />}</span>
      <span aria-hidden="true" className={styles.selectText}>{selected ? t.unchoose : t.choose}</span>
    </button>
    <h3 id={`${sheet.id}-title`} className={styles.tileTitle}><span lang="ja" className={styles.tileKanji}>{sheet.character}</span><span className={styles.hanViet}>{sheet.hanViet}</span></h3>
    <p className={styles.tileMeaning} lang="vi">{sheet.meaningVi}</p>
    <dl className={styles.tileReadings}>
      <div><dt className={styles.on}>{t.onShort}</dt><dd lang="ja">{tileReadings('on', sheet.on.readings)}</dd></div>
      <div><dt className={styles.kun}>{t.kunShort}</dt><dd lang="ja">{tileReadings('kun', sheet.kun.readings)}</dd></div>
    </dl>
    <span id={`${sheet.id}-review`} className={styles.srOnly}>{t.review}</span>
    {/* Stretched button: the whole tile opens the full sheet (words, examples, stroke order). */}
    <button type="button" className={styles.open} aria-haspopup="dialog" aria-label={`${t.expand} ${sheet.character}`} title={t.expand} onClick={() => { speech.stop?.(); setOpen(true); }} />
    {open && <KanjiSheetDialog sheet={sheet} t={t} locale={locale} speech={speech} audioStatus={audioStatus} audioError={audioError} onClose={closeDialog} />}
  </AppCard>;
}
