"use client";

import { useId, useState } from 'react';
import { matchesRomaji } from './romaji';
import { ChevronDown, LayoutList } from 'lucide-react';
import { AppSelect } from '@/components/app-select';
import { useLocale } from '@/i18n/locale-provider';
import { japaneseMinnaCopy } from '@/i18n/japanese-minna';
import { adjectiveForms, adjectives, adverbs, baseForms, conjugate, isSpecialGroup2, lessons, nouns, phrases, toGroup2Forms, verbs, type Adjective, type Adverb, type Noun, type Phrase, type Verb } from './minna-content';
import { AudioStatus, PageHead, Pager, SpeakButton, type Speech } from './minna-ui';
import { SpecialGroup2Note } from './special-group2-note';
import { useJapaneseSpeech } from './use-japanese-speech';
import styles from './japanese-minna.module.css';

type Category = 'noun' | 'verb' | 'adj' | 'adv' | 'phrase';
type Copy = (typeof japaneseMinnaCopy)['vi'];
type Entry = { category: 'noun'; item: Noun } | { category: 'verb'; item: Verb } | { category: 'adj'; item: Adjective } | { category: 'adv'; item: Adverb } | { category: 'phrase'; item: Phrase };

/** UI-015: rows per page; long lists stay scannable and the pager replaces a 500-card wall. */
export const VOCABULARY_PAGE_SIZE = 10;
/** `all` merges every category into one searchable list; the other tabs narrow it. */
type View = 'all' | Category;
const categories: Category[] = ['noun', 'verb', 'adj', 'adv', 'phrase'];
const views: View[] = ['all', ...categories];
const byCategory: Record<Category, Entry[]> = {
  noun: nouns.map(item => ({ category: 'noun', item })),
  verb: verbs.map(item => ({ category: 'verb', item })),
  adj: adjectives.map(item => ({ category: 'adj', item })),
  adv: adverbs.map(item => ({ category: 'adv', item })),
  phrase: phrases.map(item => ({ category: 'phrase', item })),
};
const entries: Record<View, Entry[]> = { all: categories.flatMap(key => byCategory[key]), ...byCategory };
const total = entries.all.length;
const normalize = (value: string) => value.normalize('NFKC').toLocaleLowerCase();
// Romaji queries ("taberu", "terebi") also match the kana of a word or phrase.
const kanaText = (entry: Entry) => entry.category === 'phrase' ? entry.item.text : entry.item.kana;
const searchText = (entry: Entry) => normalize(entry.category === 'phrase' ? `${entry.item.text} ${entry.item.meaning} ${entry.item.situation}` : `${entry.item.kana} ${entry.item.kanji} ${entry.item.meaning}`);

function WordRow({ entry, index, t, speech, hideMeaning, showCategory }: { entry: Entry; index: number; t: Copy; speech: Speech; hideMeaning: boolean; showCategory: boolean }) {
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const detailId = useId();
  const { item } = entry;
  const spoken = entry.category === 'phrase' ? entry.item.text : entry.item.kana;
  const main = entry.category === 'phrase' ? entry.item.text : entry.item.kanji;
  const reading = entry.category !== 'phrase' && entry.item.kanji !== entry.item.kana ? entry.item.kana : null;
  const masked = hideMeaning && !revealed;
  const hasForms = entry.category === 'verb' || entry.category === 'adj';
  return <li>
    <article className={`${styles.row} ${entry.category === 'phrase' ? styles.phrase : ''}`} data-minna-word={main}>
      <div className={styles.rowTerm}>
        {entry.category === 'verb' && entry.item.note && <p lang="ja" className={`${styles.wordNote} ${styles.jp}`}>{entry.item.note}</p>}
        <h3 lang="ja" className={`${styles.wordMain} ${styles.jp}`}>{main}{entry.category === 'adj' && entry.item.kind === 'na' && <span className={styles.muted} aria-hidden="true">（な）</span>}</h3>
        {reading && <p lang="ja" className={`${styles.reading} ${styles.jp}`}>{reading}</p>}
      </div>
      <div className={styles.rowSpeak}><SpeakButton id={`minna-${entry.category}-${index}`} text={spoken} label={`${t.listen} ${main}`} speech={speech} /></div>
      <div className={styles.rowMeaning}>
        <p lang="vi" className={`${styles.meaning} ${masked ? styles.hidden : ''}`} aria-hidden={masked}>{item.meaning}</p>
        {masked && <button type="button" className={styles.reveal} onClick={() => setRevealed(true)}>{t.vocabulary.reveal}</button>}
      </div>
      <div className={styles.rowTags}>
        {showCategory && <span className={styles.tag}>{t.vocabulary.categories[entry.category]}</span>}
        {entry.category === 'verb' && <span className={styles.tag}>{t.groups[entry.item.group]}</span>}
        {entry.category === 'adj' && <span className={styles.tag}>{t.adjKinds[entry.item.kind]}</span>}
        <span className={styles.tag}>{t.lesson(item.lesson)}</span>
      </div>
      {hasForms && <button type="button" className={`${styles.button} ${styles.rowMore}`} aria-expanded={open} aria-controls={detailId} onClick={() => setOpen(value => !value)}>
        {open ? t.vocabulary.hideForms : t.vocabulary.showForms}<ChevronDown size={16} aria-hidden="true" className={open ? styles.flip : undefined} />
      </button>}
      {entry.category === 'adv' && <div className={`${styles.example} ${styles.rowDetail}`}><p lang="ja" className={styles.jp}>{entry.item.example}</p><p lang="vi" className={styles.muted}>{entry.item.exampleMeaning}</p></div>}
      {hasForms && open && <div id={detailId} className={styles.rowDetail}><table className={styles.forms}><tbody>
        {entry.category === 'verb'
          ? baseForms.map(form => { const result = conjugate(entry.item, form); return <tr key={form}><th scope="row">{t.forms[form]}</th><td lang="ja" className={styles.jp}>{result.kanji}{result.kanji !== result.kana && <span className={styles.muted}>{result.kana}</span>}</td></tr>; })
          : adjectiveForms(entry.item as Adjective).map(form => <tr key={form.key}><th scope="row">{t.vocabulary.adjForms[form.key]}</th><td lang="ja" className={styles.jp}>{form.kanji}{form.kanji !== form.kana && <span className={styles.muted}>{form.kana}</span>}</td></tr>)}
      </tbody></table>
        {entry.category === 'verb' && isSpecialGroup2(entry.item) && <SpecialGroup2Note forms={toGroup2Forms(baseForms)} />}
      </div>}
    </article>
  </li>;
}

export function JapaneseVocabulary() {
  const { locale } = useLocale();
  const t = japaneseMinnaCopy[locale];
  const v = t.vocabulary;
  const speech = useJapaneseSpeech();
  const [category, setCategory] = useState<View>('all');
  const [sub, setSub] = useState('all');
  const [lesson, setLesson] = useState('all');
  const [query, setQuery] = useState('');
  const [hideMeaning, setHideMeaning] = useState(false);
  const [page, setPage] = useState(0);
  const [all, setAll] = useState(false);
  const term = normalize(query.trim());
  const subs = category === 'verb' ? [['all', v.all], ['1', t.groups[1]], ['2', t.groups[2]], ['3', t.groups[3]]] : category === 'adj' ? [['all', v.all], ['i', t.adjKinds.i], ['na', t.adjKinds.na]] : [];
  const list = entries[category].filter(entry => {
    if (sub !== 'all' && entry.category === 'verb' && entry.item.group.charAt(0) !== sub) return false;
    if (sub !== 'all' && entry.category === 'adj' && entry.item.kind !== sub) return false;
    if (lesson !== 'all' && entry.item.lesson !== Number(lesson)) return false;
    return !term || searchText(entry).includes(term) || matchesRomaji(kanaText(entry), term);
  });
  const pages = Math.max(1, Math.ceil(list.length / VOCABULARY_PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const from = all ? 0 : current * VOCABULARY_PAGE_SIZE;
  const shown = all ? list : list.slice(from, from + VOCABULARY_PAGE_SIZE);
  // Any filter change starts again on page 1.
  const filter = <T,>(set: (value: T) => void) => (value: T) => { set(value); setPage(0); };
  const indexOf = (entry: Entry) => entries[category].indexOf(entry);
  // Hiding meanings remounts the rows so every meaning starts covered again.
  const rows = (items: Entry[]) => <ul className={styles.rows}>{items.map(entry => <WordRow key={`${indexOf(entry)}-${hideMeaning}`} entry={entry} index={indexOf(entry)} t={t} speech={speech} hideMeaning={hideMeaning} showCategory={category === 'all'} />)}</ul>;
  const situations = category === 'phrase' ? [...new Set(shown.map(entry => (entry.item as Phrase).situation))] : [];

  return <section className={styles.page} aria-labelledby="minna-vocabulary-title">
    <PageHead id="minna-vocabulary-title" title={v.title} meta={<>{v.words(total)} · {t.allLessons} {lessons[0]}–{lessons[lessons.length - 1]}</>} intro={v.intro}
      aside={<>
        <span className={styles.asideLabel}>{v.showing}</span>
        <span className={styles.asideValue}>{v.categories[category]} · {v.words(entries[category].length)}</span>
        {category !== 'noun' && <span className={styles.asideNote}>{t.reviewed}</span>}
      </>} />
    <div className={styles.segment} role="group" aria-label={v.category}>
      {views.map(key => <button key={key} type="button" className={styles.segmentButton} aria-pressed={category === key}
        onClick={() => { speech.stop(); setCategory(key); setSub('all'); setPage(0); setAll(false); }}>{v.categories[key]}<small>{entries[key].length}</small></button>)}
    </div>
    <div className={styles.workPanel}>
      <div className={styles.panelBar}>
        <label className={styles.field}>{v.search}<input type="search" name="minna-search" autoComplete="off" spellCheck={false} placeholder={v.placeholder} value={query} onChange={event => filter(setQuery)(event.target.value)} /></label>
        <label className={styles.field}>{t.lessonFilter}<AppSelect aria-label={t.lessonFilter} value={lesson} onValueChange={filter(setLesson)}><option value="all">{t.allLessons}</option>{lessons.map(value => <option key={value} value={String(value)}>{t.lesson(value)}</option>)}</AppSelect></label>
        <label className={styles.check}><input type="checkbox" checked={hideMeaning} onChange={event => setHideMeaning(event.target.checked)} />{v.hideMeaning}</label>
      </div>
      {subs.length > 0 && <div className={styles.pills} role="group" aria-label={v.filter}>{subs.map(([key, name]) => <button key={key} type="button" className={styles.pill} aria-pressed={sub === key} onClick={() => filter(setSub)(key)}>{name}</button>)}</div>}
      <AudioStatus speech={speech} locale={locale} />
      <p className={styles.count} aria-live="polite">{v.count(list.length, entries[category].length)}</p>
      {!list.length ? <p className={styles.empty}>{v.empty}</p>
        : category === 'phrase' ? situations.map(situation => <section key={situation} className={styles.section} aria-label={situation}><h2 lang="vi" className={styles.sectionTitle}>{situation}</h2>{rows(shown.filter(entry => (entry.item as Phrase).situation === situation))}</section>)
        : rows(shown)}
      {list.length > VOCABULARY_PAGE_SIZE && <div className={styles.listFoot}>
        <p className={styles.range}>{v.range(from + 1, from + shown.length, list.length)}</p>
        {!all && <Pager page={current} pages={pages} onChange={setPage} labels={v} />}
        <button type="button" className={styles.button} aria-pressed={all} onClick={() => setAll(value => !value)}><LayoutList size={18} aria-hidden="true" />{all ? v.viewPages : v.viewAll}</button>
      </div>}
    </div>
    <p className={styles.footer}>{t.sourceNote}</p>
  </section>;
}
