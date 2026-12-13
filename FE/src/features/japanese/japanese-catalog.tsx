"use client";

import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { matchesRomaji } from './romaji';
import { ChevronLeft, ChevronRight, Gamepad2, Search, X } from "lucide-react";
import { useLocale } from '@/i18n/locale-provider';
import { catalog, kanjiLevels, snapshot, studyGroups, type KanjiLevel } from './catalog';
import { useJapaneseSpeech } from './use-japanese-speech';
import { japaneseAudioCopy } from '@/i18n/japanese-audio';
import { japaneseGameCopy } from '@/i18n/japanese-game';
import { japaneseStudyCopy } from '@/i18n/japanese-study';
import { KanjiSheet } from './kanji-sheet';
import { sheetById } from './kanji-sheets';
import sheetStyles from './kanji-sheet.module.css';
import styles from './japanese-catalog.module.css';
import minna from './japanese-minna.module.css';
import { PageHead } from './minna-ui';

const JapaneseTypingGame = lazy(() => import('./japanese-typing-game'));

const copy = {
  vi: { title: (level: string) => `Kanji ${level}`, level: 'Cấp độ JLPT', groups: 'Cụm chữ', sample: 'Bản dịch AI · Chưa được duyệt', previous: 'Trang trước', next: 'Trang sau', page: 'Trang', search: 'Tìm Kanji, âm đọc hoặc nghĩa', placeholder: 'Tìm 水, スイ, みず, nước…', select: 'Chọn kết quả tìm kiếm', selectPage: 'Chọn cả trang', clear: 'Bỏ chọn tất cả', selectedBar: 'Chữ đã chọn', barClear: 'Bỏ chọn', selected: 'Đã chọn', choose: 'Chọn', unchoose: 'Bỏ chọn', empty: 'Không tìm thấy chữ phù hợp.', none: 'Chưa chọn chữ nào.', missing: 'Không có', examples: 'Xem ví dụ', close: 'Đóng', unavailable: 'chưa có ví dụ đã đối chiếu cho âm này.', noCourseExamples: 'Kho tài liệu hiện có chưa tìm thấy ví dụ phù hợp. Hãy thử đối chiếu âm này trong từ ghép chứa chữ này;', unverified: 'Từ và câu trong tài liệu · Chưa kiểm chứng', courseSource: 'Nguồn', review: 'Bản dịch AI · Chưa được duyệt', sources: 'Nguồn dữ liệu', bound: 'Dạng tiền tố, chỉ dùng trong từ ghép; không đọc riêng.', source: 'Nguồn: Tatoeba', count: (n: number, g: number) => `${n} chữ · ${g} cụm`, notes: 'Bản dịch AI chưa duyệt · Giọng đọc từ trình duyệt', clearSearch: 'Xóa tìm kiếm', results: (n: number) => `${n} kết quả` },
  en: { title: (level: string) => `Kanji ${level}`, level: 'JLPT level', groups: 'Kanji groups', sample: 'AI translations · Awaiting review', previous: 'Previous page', next: 'Next page', page: 'Page', search: 'Search kanji, reading or meaning', placeholder: 'Search 水, スイ, みず, water…', select: 'Select search results', selectPage: 'Select this page', clear: 'Clear selection', selectedBar: 'Selected kanji', barClear: 'Clear', selected: 'Selected', choose: 'Select', unchoose: 'Deselect', empty: 'No matching kanji.', none: 'No kanji selected.', missing: 'None', examples: 'View examples', close: 'Close', unavailable: 'no verified example for this reading yet.', noCourseExamples: 'No matching example was found in the available course material. Check this reading in a compound containing the kanji;', unverified: 'Words and sentences from course material · Unverified', courseSource: 'Source', review: 'AI translation · Awaiting review', sources: 'Data sources', bound: 'Prefix form used in compounds; not pronounced independently.', source: 'Source: Tatoeba', count: (n: number, g: number) => `${n} kanji · ${g} groups`, notes: 'AI translations awaiting review · Browser voice', clearSearch: 'Clear search', results: (n: number) => `${n} results` },
  es: { title: (level: string) => `Kanji ${level}`, level: 'Nivel JLPT', groups: 'Grupos de kanji', sample: 'Traducciones por IA · Pendientes de revisión', previous: 'Página anterior', next: 'Página siguiente', page: 'Página', search: 'Buscar kanji, lectura o significado', placeholder: 'Buscar 水, スイ, みず, agua…', select: 'Seleccionar resultados', selectPage: 'Seleccionar esta página', clear: 'Quitar selección', selectedBar: 'Kanji seleccionados', barClear: 'Quitar', selected: 'Seleccionados', choose: 'Seleccionar', unchoose: 'Deseleccionar', empty: 'No se encontraron kanji.', none: 'No hay kanji seleccionados.', missing: 'Ninguno', examples: 'Ver ejemplos', close: 'Cerrar', unavailable: 'todavía no hay ejemplo verificado.', noCourseExamples: 'No se encontró un ejemplo adecuado en el material disponible. Comprueba la lectura en un compuesto que incluya el kanji;', unverified: 'Palabras y frases del material · Sin verificar', courseSource: 'Fuente', review: 'Traducción por IA · Pendiente de revisión', sources: 'Fuentes', bound: 'Forma prefija usada en compuestos; no se pronuncia sola.', source: 'Fuente: Tatoeba', count: (n: number, g: number) => `${n} kanji · ${g} grupos`, notes: 'Traducciones por IA sin revisar · Voz del navegador', clearSearch: 'Borrar búsqueda', results: (n: number) => `${n} resultados` },
  ja: { title: (level: string) => `漢字 ${level}`, level: 'JLPTレベル', groups: '漢字グループ', sample: 'AI翻訳・確認待ち', previous: '前のページ', next: '次のページ', page: 'ページ', search: '漢字・読み・意味で検索', placeholder: '水・スイ・みず で検索…', select: '検索結果を選択', selectPage: 'このページを選択', clear: '選択を解除', selectedBar: '選択した漢字', barClear: '解除', selected: '選択済み', choose: '選択', unchoose: '選択解除', empty: '一致する漢字がありません。', none: '漢字が選択されていません。', missing: 'なし', examples: '例文を見る', close: '閉じる', unavailable: '確認済み例文はまだありません。', noCourseExamples: '利用できる教材に例が見つかりません。漢字を含む複合語で読みを確認してください。', unverified: '教材の単語と例文 · 未確認', courseSource: '出典', review: 'AI翻訳・確認待ち', sources: 'データ出典', bound: '複合語の接頭形で、単独では読みません。', source: '出典: Tatoeba', count: (n: number, g: number) => `${n}字・${g}グループ`, notes: 'AI翻訳・確認待ち・ブラウザー音声', clearSearch: '検索をクリア', results: (n: number) => `${n}件` },
};

const GROUPS_PER_PAGE = 1; // one study group per page (10–19 kanji)
// Latin queries also match without Vietnamese tone marks ("nuoc" finds "nước"); kana/kanji queries stay exact.
const fold = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
const searchText = new Map(catalog.map(item => {
  const sheet = sheetById.get(item.id);
  const words = sheet ? [...sheet.on.words, ...sheet.kun.words].flatMap(word => [word.reading, word.meaningVi]) : [];
  const text = [item.character, item.meaningVi, sheet?.hanViet ?? '', ...words, ...item.meanings, ...item.readings.flatMap(reading => [reading.reading, reading.answer])].join(' ').normalize('NFKC').toLocaleLowerCase();
  // Readings only, for romaji queries ("mizu", "sui").
  const kana = [...item.readings.flatMap(reading => [reading.reading, reading.answer]), ...(sheet ? [...sheet.on.words, ...sheet.kun.words].map(word => word.reading) : [])].join(' ');
  return [item.id, { text, folded: fold(text), kana }];
}));

export function JapaneseCatalog() {
  const { locale } = useLocale();
  const t = copy[locale];
  const [gameOpen, setGameOpen] = useState(false);
  const [dockPinned, setDockPinned] = useState(false);
  // The catalog unmounts while the game runs, so remember which control opened it and refocus its new node.
  const gameTrigger = useRef<HTMLButtonElement>(null);
  const barTrigger = useRef<HTMLButtonElement>(null);
  const openedFrom = useRef<'top' | 'bar'>('top');
  const restoreGameFocus = useRef(false);
  const listTop = useRef<HTMLDivElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!gameOpen && restoreGameFocus.current) { (openedFrom.current === 'bar' ? barTrigger.current ?? gameTrigger.current : gameTrigger.current)?.focus(); restoreGameFocus.current = false; }
  }, [gameOpen]);
  const study = japaneseStudyCopy[locale];
  // JPN-015: N5 (topic groups) or N4 (Minna lessons 26–50 by five-lesson range); selection is kept across levels.
  const [level, setLevel] = useState<KanjiLevel>('N5');
  const levelGroups = studyGroups.filter(group => group.level === level);
  const inLevel = new Set(levelGroups.map(group => group.id));
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const speech = useJapaneseSpeech();
  const audio = japaneseAudioCopy[locale];
  const audioStatus = speech.error ? audio[speech.error] : speech.loading ? audio.loading : speech.playingId ? audio.playing : null;
  const total = levelGroups.reduce((count, group) => count + group.kanji.length, 0);
  const term = query.trim().normalize('NFKC').toLocaleLowerCase();
  const latin = /^[\x20-\x7e]+$/.test(term);
  const filtered = catalog.filter(item => {
    if (!inLevel.has(item.groupId)) return false;
    if (selectedOnly && !selected.includes(item.id)) return false;
    const entry = searchText.get(item.id)!;
    return (latin ? entry.folded : entry.text).includes(term) || (latin && matchesRomaji(entry.kana, term));
  });
  const shownGroups = levelGroups.map(group => ({ group, items: filtered.filter(item => item.groupId === group.id) })).filter(entry => entry.items.length);
  const pageCount = Math.max(1, Math.ceil(shownGroups.length / GROUPS_PER_PAGE));
  const currentPage = Math.min(page, pageCount - 1);
  const pageGroups = shownGroups.slice(currentPage * GROUPS_PER_PAGE, currentPage * GROUPS_PER_PAGE + GROUPS_PER_PAGE);
  const visible = pageGroups.flatMap(entry => entry.items);
  useEffect(() => {
    const updateDock = () => {
      const bounds = listTop.current?.getBoundingClientRect();
      const shouldPin = bounds !== undefined && bounds.top < 0 && bounds.bottom > 0;
      setDockPinned(current => current === shouldPin ? current : shouldPin);
    };
    updateDock();
    window.addEventListener('scroll', updateDock, { passive: true });
    window.addEventListener('resize', updateDock);
    return () => { window.removeEventListener('scroll', updateDock); window.removeEventListener('resize', updateDock); };
  }, [currentPage, filtered.length, pageCount, selectedOnly]);
  function openGame(from: 'top' | 'bar') { speech.stop(); openedFrom.current = from; restoreGameFocus.current = true; setGameOpen(true); }
  function toggle(id: string) { setSelected(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]); }
  function reset(update: () => void) { speech.stop(); update(); setPage(0); }
  // Paging from the bottom dock brings the learner back to the first tile of the new page.
  function goTo(next: number) {
    speech.stop(); setPage(next);
    const top = listTop.current;
    if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ block: 'start' });
  }
  if (gameOpen) return <Suspense fallback={<p role="status">…</p>}><JapaneseTypingGame selected={selected} onExit={() => setGameOpen(false)} /></Suspense>;
  return <section className={`${styles.page} ${minna.page}`} aria-labelledby="kanji-catalog-title">
    <PageHead id="kanji-catalog-title" title={t.title(level)} meta={t.count(total, levelGroups.length)}
      aside={<>
        <span className={minna.asideLabel}>{japaneseGameCopy[locale].selected}</span>
        <span className={minna.asideValue}>{selected.length} / {catalog.length}</span>
        <button type="button" ref={gameTrigger} className={styles.play} onClick={() => openGame('top')}><Gamepad2 size={18} aria-hidden="true" />{japaneseGameCopy[locale].open}</button>
        <span role="note" className={minna.asideNote}>{t.notes}</span>
      </>} />
    <p role="status" className={speech.error ? styles.audioError : styles.audioStatus}>{audioStatus}</p>
    <div className={styles.segmented} role="group" aria-label={t.level}>
      {kanjiLevels.map(value => <button key={value} type="button" aria-pressed={level === value} onClick={() => reset(() => setLevel(value))}>{value}</button>)}
    </div>
    <div className={styles.toolbar}>
      <div className={styles.searchBox}>
        <Search size={18} aria-hidden="true" />
        <input ref={searchInput} type="search" name="kanji-search" aria-label={t.search} autoComplete="off" spellCheck={false} placeholder={t.placeholder} value={query} onChange={event => reset(() => setQuery(event.target.value))} />
        {query && <button type="button" aria-label={t.clearSearch} title={t.clearSearch} onClick={() => { reset(() => setQuery('')); searchInput.current?.focus(); }}><X size={18} aria-hidden="true" /></button>}
      </div>
    </div>
    <div className={styles.filterRow}>
      <div className={styles.segmented} role="group" aria-label={study.scope}>
        <button type="button" aria-pressed={!selectedOnly} onClick={() => reset(() => setSelectedOnly(false))}>{study.all}</button>
        <button type="button" aria-pressed={selectedOnly} onClick={() => reset(() => setSelectedOnly(true))}>{study.selected} · {selected.length}</button>
      </div>
      <div className={styles.quickActions}>
        <button type="button" disabled={!filtered.length || filtered.every(item => selected.includes(item.id))} onClick={() => setSelected(current => [...new Set([...current, ...filtered.map(item => item.id)])])}>{t.select}</button>
        <button type="button" disabled={!visible.length || visible.every(item => selected.includes(item.id))} onClick={() => setSelected(current => [...new Set([...current, ...visible.map(item => item.id)])])}>{t.selectPage}</button>
        <button type="button" disabled={!selected.length} onClick={() => setSelected([])}>{t.clear}</button>
      </div>
      <p role="status" className={styles.count}>{t.results(filtered.length)} · {t.selected} {selected.length} / {catalog.length}</p>
    </div>
    {/* UI-015: every study group is one tab; the strip stays under the header like the other Japanese view switches. */}
    {shownGroups.length > 1 && <div className={minna.segment} role="group" aria-label={t.groups}>
      {shownGroups.map(({ group, items }, index) => <button key={group.id} type="button" className={minna.segmentButton} aria-pressed={index === currentPage} onClick={() => goTo(index)}>
        <b>{levelGroups.indexOf(group) + 1}</b> {group.topic}<small>{items.length}</small>
      </button>)}
    </div>}
    {!filtered.length && <p role="status" className={styles.empty}>{selectedOnly && !selected.length ? study.empty : t.empty}</p>}
    {selectedOnly && !selected.length && <button className={styles.backButton} type="button" onClick={() => reset(() => setSelectedOnly(false))}>{study.back}</button>}
    <div ref={listTop} className={`${sheetStyles.groups} ${styles.list}`} data-ui-015-catalog-list>{pageGroups.map(({ group, items }) => <section key={group.id} className={sheetStyles.group} aria-labelledby={`kanji-group-${group.id}`}>
      <h2 id={`kanji-group-${group.id}`} className={sheetStyles.groupTitle}><b>{levelGroups.indexOf(group) + 1}</b> {group.topic} · {items.length}</h2>
      <div className={sheetStyles.list}>{items.map(item => { const sheet = sheetById.get(item.id); return sheet ? <KanjiSheet key={item.id} sheet={sheet} locale={locale} selected={selected.includes(item.id)} onToggle={() => toggle(item.id)} speech={speech} audioStatus={audioStatus} audioError={Boolean(speech.error)} /> : null; })}</div>
    </section>)}</div>
    {/* The phone dock pins only while learners are inside the Kanji list, never before its first row. */}
    {(pageCount > 1 || selected.length > 0) && <div className={styles.dock} data-ui-015-catalog-dock data-sticky={dockPinned}>
      {pageCount > 1 && <nav className={styles.pager} aria-label={t.page}>
        <button type="button" aria-label={t.previous} title={t.previous} disabled={currentPage === 0} onClick={() => goTo(currentPage - 1)}><ChevronLeft size={20} aria-hidden="true" /></button>
        <span aria-live="polite">{currentPage + 1} / {pageCount}</span>
        <button type="button" aria-label={t.next} title={t.next} disabled={currentPage + 1 >= pageCount} onClick={() => goTo(currentPage + 1)}><ChevronRight size={20} aria-hidden="true" /></button>
      </nav>}
      {selected.length > 0 && <div className={styles.selection} role="region" aria-label={t.selectedBar} data-selection-bar>
        <span className={styles.selectionCount}><b>{selected.length}</b> {t.selected.toLocaleLowerCase(locale)}</span>
        <button type="button" className={styles.selectionClear} aria-label={t.barClear} title={t.barClear} onClick={() => setSelected([])}><X size={18} aria-hidden="true" /><span className={styles.clearText}>{t.barClear}</span></button>
        <button type="button" ref={barTrigger} className={styles.selectionPlay} aria-label={`${japaneseGameCopy[locale].open} · ${selected.length}`} onClick={() => openGame('bar')}><Gamepad2 size={18} aria-hidden="true" /><span className={styles.clearText}>{japaneseGameCopy[locale].open} ·</span> {selected.length}</button>
      </div>}
    </div>}
    <footer className={styles.footer}><h2>{t.sources}</h2><p><a href={`https://github.com/evanclan/OpenJLPT/tree/${snapshot.revision}`}>OpenJLPT 0.3.0</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · <a href="https://www.edrdg.org/edrdg/licence.html">EDRDG · KANJIDIC2 / JMdict</a> · Jonathan Waller · <a href="https://tatoeba.org/en/downloads">Tatoeba · CC BY 2.0 FR</a></p></footer>
  </section>;
}
