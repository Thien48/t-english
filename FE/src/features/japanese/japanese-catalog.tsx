"use client";

import { useState } from 'react';
import { AppCard } from '@/components/app-card';
import { useLocale } from '@/i18n/locale-provider';
import { catalog, snapshot } from './catalog';
import styles from './japanese-catalog.module.css';

const copy = {
  vi: { title: 'Kanji N5', subtitle: 'Bộ kanji N5 tuyển chọn', sample: 'Bản mẫu chờ duyệt nội dung', search: 'Tìm Kanji, âm đọc hoặc nghĩa', select: 'Chọn kết quả tìm kiếm', clear: 'Bỏ chọn tất cả', selected: 'Đã chọn', empty: 'Không tìm thấy chữ phù hợp.', none: 'Chưa chọn chữ nào.', missing: 'Không có', examples: 'Xem ví dụ', unavailable: 'Chưa có ví dụ đã đối chiếu cho âm này.', review: 'Bản dịch AI · Chưa được duyệt', sources: 'Nguồn dữ liệu', bound: 'Âm theo ngữ cảnh' },
  en: { title: 'Kanji N5', subtitle: 'Curated N5 kanji study set', sample: 'Sample awaiting content review', search: 'Search kanji, reading or meaning', select: 'Select search results', clear: 'Clear selection', selected: 'Selected', empty: 'No matching kanji.', none: 'No kanji selected.', missing: 'None', examples: 'View examples', unavailable: 'No verified example for this reading yet.', review: 'AI translation · Awaiting review', sources: 'Data sources', bound: 'Context-bound reading' },
  es: { title: 'Kanji N5', subtitle: 'Selección de kanji N5', sample: 'Muestra pendiente de revisión', search: 'Buscar kanji, lectura o significado', select: 'Seleccionar resultados', clear: 'Quitar selección', selected: 'Seleccionados', empty: 'No se encontraron kanji.', none: 'No hay kanji seleccionados.', missing: 'Ninguno', examples: 'Ver ejemplos', unavailable: 'Todavía no hay ejemplo verificado.', review: 'Traducción por IA · Pendiente de revisión', sources: 'Fuentes', bound: 'Lectura contextual' },
  ja: { title: '漢字 N5', subtitle: 'N5学習用の漢字集', sample: '内容確認待ちのサンプル', search: '漢字・読み・意味で検索', select: '検索結果を選択', clear: '選択を解除', selected: '選択済み', empty: '一致する漢字がありません。', none: '漢字が選択されていません。', missing: 'なし', examples: '例文を見る', unavailable: 'この読みの確認済み例文はまだありません。', review: 'AI翻訳・確認待ち', sources: 'データ出典', bound: '文脈に依存する読み' },
};

function Furigana({ text }: { text: string }) {
  return text.split(/(\{[^{}]+\})/g).map((part, index) => {
    const match = /^\{([^|]+)\|([^}]+)\}$/.exec(part);
    return match ? <ruby key={index}>{match[1]}<rp>(</rp><rt>{match[2]}</rt><rp>)</rp></ruby> : part;
  });
}

export function JapaneseCatalog() {
  const { locale } = useLocale();
  const t = copy[locale];
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const term = query.trim().normalize('NFKC').toLocaleLowerCase();
  const filtered = catalog.filter(item => [item.character, item.meaningVi, ...item.meanings, ...item.readings.flatMap(reading => [reading.reading, reading.answer])].join(' ').normalize('NFKC').toLocaleLowerCase().includes(term));
  return <section className={styles.page}>
    <header><h1>{t.title}</h1><p>{t.subtitle} · {snapshot.catalogCount}</p><p className={styles.muted}>{t.sample} · {catalog.length}/{snapshot.catalogCount}</p></header>
    <div className={styles.tools}>
      <label className={styles.search}>{t.search}<input type="search" name="kanji-search" autoComplete="off" spellCheck={false} value={query} onChange={event => setQuery(event.target.value)} /></label>
      <div className={styles.actions}><button type="button" disabled={!filtered.length} onClick={() => setSelected(current => [...new Set([...current, ...filtered.map(item => item.id)])])}>{t.select}</button><button type="button" disabled={!selected.length} onClick={() => setSelected([])}>{t.clear}</button></div>
      <p role="status">{t.selected} · {selected.length} / {catalog.length}{selected.length === 0 ? ` — ${t.none}` : ''}</p>
    </div>
    {!filtered.length && <p role="status">{t.empty}</p>}
    <div className={styles.grid}>{filtered.map(item => <AppCard key={item.id} className={styles.card}>
      <div className={styles.top}><h2 lang="ja">{item.character}</h2><label className={styles.check}><input type="checkbox" aria-label={`${t.selected} ${item.character}`} checked={selected.includes(item.id)} onChange={event => setSelected(current => event.target.checked ? [...current, item.id] : current.filter(id => id !== item.id))} /></label></div>
      <p lang="vi">{item.meaningVi}</p>
      {(['On', 'Kun'] as const).map(kind => <div className={styles.readings} key={kind}><strong>{kind}</strong><span lang="ja">{item.readings.filter(reading => reading.kind === kind).map(reading => reading.reading).join(' · ') || t.missing}</span></div>)}
      <details><summary>{t.examples}</summary>{item.readings.map(reading => <div className={styles.example} key={`${reading.kind}-${reading.reading}`}>
        <p><strong>{reading.kind}</strong> <span lang="ja">{reading.stem}<b>{reading.okurigana}</b></span>{reading.exceptional && ` · ${t.bound}`}</p>
        {reading.example ? <><p lang="ja"><ruby>{reading.example.word}<rt>{reading.example.reading}</rt></ruby></p><p lang="ja"><Furigana text={reading.example.furigana} /></p><p lang="vi">{reading.example.translation}</p><a href={`https://tatoeba.org/en/sentences/show/${reading.example.sentenceId}`}>Tatoeba #{reading.example.sentenceId}</a></> : <p className={styles.muted}>{t.unavailable}</p>}
      </div>)}</details>
      <small className={styles.muted}>{t.review}</small>
    </AppCard>)}</div>
    <footer className={styles.footer}><h2>{t.sources}</h2><p><a href={`https://github.com/evanclan/OpenJLPT/tree/${snapshot.revision}`}>OpenJLPT 0.3.0</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></p><p><a href="https://www.edrdg.org/edrdg/licence.html">EDRDG · KANJIDIC2 / JMdict</a> · Jonathan Waller · <a href="https://tatoeba.org/en/downloads">Tatoeba · CC BY 2.0 FR</a></p></footer>
  </section>;
}
