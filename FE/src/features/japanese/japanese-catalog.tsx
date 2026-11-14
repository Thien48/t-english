"use client";

import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AppSelect } from '@/components/app-select';
import { useLocale } from '@/i18n/locale-provider';
import { catalog, snapshot, studyGroups } from './catalog';
import { useJapaneseSpeech } from './use-japanese-speech';
import { japaneseAudioCopy } from '@/i18n/japanese-audio';
import { JapaneseStudyTable } from './japanese-study-table';
import { japaneseGameCopy } from '@/i18n/japanese-game';
import { japaneseStudyCopy } from '@/i18n/japanese-study';
import { KanjiSheet } from './kanji-sheet';
import { sheetById } from './kanji-sheets';
import sheetStyles from './kanji-sheet.module.css';
import styles from './japanese-catalog.module.css';

const JapaneseTypingGame = lazy(() => import('./japanese-typing-game'));

const copy = {
  vi: { title: 'Kanji N5', subtitle: 'Bộ kanji N5 tuyển chọn', sample: 'Bản dịch AI · Chưa được duyệt', group: 'Cụm Kanji', allGroups: 'Tất cả 20 cụm', previous: 'Trang trước', next: 'Trang sau', page: 'Trang', search: 'Tìm Kanji, âm đọc hoặc nghĩa', placeholder: '水, スイ, みず hoặc nước', select: 'Chọn kết quả tìm kiếm', clear: 'Bỏ chọn tất cả', selected: 'Đã chọn', choose: 'Chọn', unchoose: 'Bỏ chọn', empty: 'Không tìm thấy chữ phù hợp.', none: 'Chưa chọn chữ nào.', missing: 'Không có', examples: 'Xem ví dụ', close: 'Đóng', unavailable: 'chưa có ví dụ đã đối chiếu cho âm này.', noCourseExamples: 'Kho tài liệu hiện có chưa tìm thấy ví dụ phù hợp. Hãy thử đối chiếu âm này trong từ ghép chứa chữ này;', unverified: 'Từ và câu trong tài liệu · Chưa kiểm chứng', courseSource: 'Nguồn', review: 'Bản dịch AI · Chưa được duyệt', sources: 'Nguồn dữ liệu', bound: 'Dạng tiền tố, chỉ dùng trong từ ghép; không đọc riêng.', source: 'Nguồn: Tatoeba' },
  en: { title: 'Kanji N5', subtitle: 'Curated N5 kanji study set', sample: 'AI translations · Awaiting review', group: 'Kanji group', allGroups: 'All 20 groups', previous: 'Previous page', next: 'Next page', page: 'Page', search: 'Search kanji, reading or meaning', placeholder: '水, スイ, みず or water', select: 'Select search results', clear: 'Clear selection', selected: 'Selected', choose: 'Select', unchoose: 'Deselect', empty: 'No matching kanji.', none: 'No kanji selected.', missing: 'None', examples: 'View examples', close: 'Close', unavailable: 'no verified example for this reading yet.', noCourseExamples: 'No matching example was found in the available course material. Check this reading in a compound containing the kanji;', unverified: 'Words and sentences from course material · Unverified', courseSource: 'Source', review: 'AI translation · Awaiting review', sources: 'Data sources', bound: 'Prefix form used in compounds; not pronounced independently.', source: 'Source: Tatoeba' },
  es: { title: 'Kanji N5', subtitle: 'Selección de kanji N5', sample: 'Traducciones por IA · Pendientes de revisión', group: 'Grupo de kanji', allGroups: 'Los 20 grupos', previous: 'Página anterior', next: 'Página siguiente', page: 'Página', search: 'Buscar kanji, lectura o significado', placeholder: '水, スイ, みず o agua', select: 'Seleccionar resultados', clear: 'Quitar selección', selected: 'Seleccionados', choose: 'Seleccionar', unchoose: 'Deseleccionar', empty: 'No se encontraron kanji.', none: 'No hay kanji seleccionados.', missing: 'Ninguno', examples: 'Ver ejemplos', close: 'Cerrar', unavailable: 'todavía no hay ejemplo verificado.', noCourseExamples: 'No se encontró un ejemplo adecuado en el material disponible. Comprueba la lectura en un compuesto que incluya el kanji;', unverified: 'Palabras y frases del material · Sin verificar', courseSource: 'Fuente', review: 'Traducción por IA · Pendiente de revisión', sources: 'Fuentes', bound: 'Forma prefija usada en compuestos; no se pronuncia sola.', source: 'Fuente: Tatoeba' },
  ja: { title: '漢字 N5', subtitle: 'N5学習用の漢字集', sample: 'AI翻訳・確認待ち', group: '漢字グループ', allGroups: '全20グループ', previous: '前のページ', next: '次のページ', page: 'ページ', search: '漢字・読み・意味で検索', placeholder: '水、スイ、みず', select: '検索結果を選択', clear: '選択を解除', selected: '選択済み', choose: '選択', unchoose: '選択解除', empty: '一致する漢字がありません。', none: '漢字が選択されていません。', missing: 'なし', examples: '例文を見る', close: '閉じる', unavailable: '確認済み例文はまだありません。', noCourseExamples: '利用できる教材に例が見つかりません。漢字を含む複合語で読みを確認してください。', unverified: '教材の単語と例文 · 未確認', courseSource: '出典', review: 'AI翻訳・確認待ち', sources: 'データ出典', bound: '複合語の接頭形で、単独では読みません。', source: '出典: Tatoeba' },
};

export function JapaneseCatalog() {
  const { locale } = useLocale();
  const t = copy[locale];
  const [gameOpen, setGameOpen] = useState(false);
  const gameTrigger = useRef<HTMLButtonElement>(null);
  const restoreGameFocus = useRef(false);
  useEffect(() => {
    if (!gameOpen && restoreGameFocus.current) { gameTrigger.current?.focus(); restoreGameFocus.current = false; }
  }, [gameOpen]);
  const study = japaneseStudyCopy[locale];
  const [view, setView] = useState<'catalog' | 'study'>('catalog');
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [groupId, setGroupId] = useState('all');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const speech = useJapaneseSpeech();
  const audio = japaneseAudioCopy[locale];
  const total = studyGroups.reduce((count, group) => count + group.kanji.length, 0);
  const term = query.trim().normalize('NFKC').toLocaleLowerCase();
  const filtered = catalog.filter(item => (!selectedOnly || selected.includes(item.id)) && (groupId === 'all' || String(item.groupId) === groupId) && [item.character, item.meaningVi, sheetById.get(item.id)?.hanViet ?? '', ...(sheetById.get(item.id) ? [...sheetById.get(item.id)!.on.words, ...sheetById.get(item.id)!.kun.words].flatMap(word => [word.reading, word.meaningVi]) : []), ...item.meanings, ...item.readings.flatMap(reading => [reading.reading, reading.answer])].join(' ').normalize('NFKC').toLocaleLowerCase().includes(term));
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(currentPage * 10, currentPage * 10 + 10);
  function toggle(id: string) { setSelected(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]); }
  if (gameOpen) return <Suspense fallback={<p role="status">…</p>}><JapaneseTypingGame selected={selected} onExit={() => setGameOpen(false)} /></Suspense>;
  return <section className={styles.page}>
    <header><h1>{t.title}</h1><p>{t.subtitle} · {total}</p><p className={styles.muted}>{catalog.length}/{total}</p><p role="note" className={styles.reviewBanner}>{t.sample}</p><p className={styles.muted}>{audio.note}</p></header>
    <p role="status" className={speech.error ? styles.audioError : styles.audioStatus}>{speech.error ? audio[speech.error] : speech.loading ? audio.loading : speech.playingId ? audio.playing : null}</p>
    <div className={styles.modeSwitch} role="group" aria-label={study.view}>
      <button type="button" aria-pressed={view === 'catalog'} onClick={() => { speech.stop(); setView('catalog'); setPage(0); }}>{study.catalog}</button>
      <button type="button" aria-pressed={view === 'study'} onClick={() => { speech.stop(); setView('study'); setPage(0); }}>{study.table}</button>
      <button type="button" ref={gameTrigger} onClick={() => { speech.stop(); restoreGameFocus.current = true; setGameOpen(true); }}>{japaneseGameCopy[locale].open}</button>
    </div>
    <div className={styles.tools}>
      <label className={styles.search}>{t.search}<input type="search" name="kanji-search" autoComplete="off" spellCheck={false} placeholder={t.placeholder} value={query} onChange={event => { speech.stop(); setQuery(event.target.value); setPage(0); }} /></label>
      <label className={styles.search}>{t.group}<AppSelect aria-label={t.group} value={groupId} onValueChange={value => { speech.stop(); setGroupId(value); setPage(0); }}><option value="all">{t.allGroups}</option>{studyGroups.map(group => <option key={group.id} value={String(group.id)}>{group.id} · {group.topic}</option>)}</AppSelect></label>
      <div className={styles.actions}><button type="button" disabled={!filtered.length} onClick={() => setSelected(current => [...new Set([...current, ...filtered.map(item => item.id)])])}>{t.select}</button><button type="button" disabled={!selected.length} onClick={() => setSelected([])}>{t.clear}</button></div>
      <p role="status">{t.selected} · {selected.length} / {catalog.length}{selected.length === 0 ? ` — ${t.none}` : ''}</p>
    </div>
    <div className={styles.scopeSwitch} role="group" aria-label={study.scope}>
      <button type="button" aria-pressed={!selectedOnly} onClick={() => { speech.stop(); setSelectedOnly(false); setPage(0); }}>{study.all}</button>
      <button type="button" aria-pressed={selectedOnly} onClick={() => { speech.stop(); setSelectedOnly(true); setPage(0); }}>{study.selected} · {selected.length}</button>
    </div>
    {!filtered.length && <p role="status">{selectedOnly && !selected.length ? study.empty : t.empty}</p>}
    {selectedOnly && !selected.length && <button className={styles.backButton} type="button" onClick={() => { speech.stop(); setSelectedOnly(false); setView('catalog'); setPage(0); }}>{study.back}</button>}
    <nav className={styles.pagination} aria-label={t.page}><button type="button" disabled={currentPage === 0} onClick={() => { speech.stop(); setPage(currentPage - 1); }}>{t.previous}</button><span aria-live="polite">{t.page} {currentPage + 1} / {pageCount} · {filtered.length}</span><button type="button" disabled={currentPage + 1 >= pageCount} onClick={() => { speech.stop(); setPage(currentPage + 1); }}>{t.next}</button></nav>
    {view === 'study' ? <JapaneseStudyTable items={visible} selected={selected} onToggle={toggle} speech={speech} /> : <div className={sheetStyles.list}>{visible.map(item => { const sheet = sheetById.get(item.id); return sheet ? <KanjiSheet key={item.id} sheet={sheet} locale={locale} selected={selected.includes(item.id)} onToggle={() => toggle(item.id)} speech={speech} /> : null; })}</div>}
    <footer className={styles.footer}><h2>{t.sources}</h2><p><a href={`https://github.com/evanclan/OpenJLPT/tree/${snapshot.revision}`}>OpenJLPT 0.3.0</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></p><p><a href="https://www.edrdg.org/edrdg/licence.html">EDRDG · KANJIDIC2 / JMdict</a> · Jonathan Waller · <a href="https://tatoeba.org/en/downloads">Tatoeba · CC BY 2.0 FR</a></p></footer>
  </section>;
}
