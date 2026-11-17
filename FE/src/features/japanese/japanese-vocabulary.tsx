"use client";

import { useId, useState } from 'react';
import { AppCard } from '@/components/app-card';
import { AppSelect } from '@/components/app-select';
import { useLocale } from '@/i18n/locale-provider';
import { japaneseMinnaCopy } from '@/i18n/japanese-minna';
import { adjectiveForms, adjectives, adverbs, baseForms, conjugate, lessons, phrases, verbs, type Adjective, type Adverb, type Phrase, type Verb } from './minna-content';
import { AudioStatus, SpeakButton, type Speech } from './minna-ui';
import { useJapaneseSpeech } from './use-japanese-speech';
import styles from './japanese-minna.module.css';

type Category = 'verb' | 'adj' | 'adv' | 'phrase';
type Copy = (typeof japaneseMinnaCopy)['vi'];
type Entry = { category: 'verb'; item: Verb } | { category: 'adj'; item: Adjective } | { category: 'adv'; item: Adverb } | { category: 'phrase'; item: Phrase };

const categories: Category[] = ['verb', 'adj', 'adv', 'phrase'];
const entries: Record<Category, Entry[]> = {
  verb: verbs.map(item => ({ category: 'verb', item })),
  adj: adjectives.map(item => ({ category: 'adj', item })),
  adv: adverbs.map(item => ({ category: 'adv', item })),
  phrase: phrases.map(item => ({ category: 'phrase', item })),
};
const normalize = (value: string) => value.normalize('NFKC').toLocaleLowerCase();
const searchText = (entry: Entry) => normalize(entry.category === 'phrase' ? `${entry.item.text} ${entry.item.meaning} ${entry.item.situation}` : `${entry.item.kana} ${entry.item.kanji} ${entry.item.meaning}`);

function WordCard({ entry, index, t, speech, hideMeaning }: { entry: Entry; index: number; t: Copy; speech: Speech; hideMeaning: boolean }) {
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const formsId = useId();
  const { item } = entry;
  const spoken = entry.category === 'phrase' ? entry.item.text : entry.item.kana;
  const main = entry.category === 'phrase' ? entry.item.text : entry.item.kanji;
  const reading = entry.category !== 'phrase' && entry.item.kanji !== entry.item.kana ? entry.item.kana : null;
  const masked = hideMeaning && !revealed;
  return <AppCard as="article" className={`${styles.word} ${entry.category === 'phrase' ? styles.phrase : ''}`} data-minna-word={main}>
    <div className={styles.wordTop}>
      <div className={styles.wordText}>
        {entry.category === 'verb' && entry.item.note && <p lang="ja" className={`${styles.wordNote} ${styles.jp}`}>{entry.item.note}</p>}
        {reading && <p lang="ja" className={`${styles.reading} ${styles.jp}`}>{reading}</p>}
        <h3 lang="ja" className={`${styles.wordMain} ${styles.jp}`}>{main}{entry.category === 'adj' && entry.item.kind === 'na' && <span className={styles.muted} aria-hidden="true">（な）</span>}</h3>
      </div>
      <SpeakButton id={`minna-${entry.category}-${index}`} text={spoken} label={`${t.listen} ${main}`} speech={speech} />
    </div>
    <p lang="vi" className={`${styles.meaning} ${masked ? styles.hidden : ''}`} aria-hidden={masked}>{item.meaning}</p>
    {masked && <button type="button" className={styles.reveal} onClick={() => setRevealed(true)}>{t.vocabulary.reveal}</button>}
    {entry.category === 'adv' && <div className={styles.example}><p lang="ja" className={styles.jp}>{entry.item.example}</p><p lang="vi" className={styles.muted}>{entry.item.exampleMeaning}</p></div>}
    {(entry.category === 'verb' || entry.category === 'adj') && <>
      <button type="button" className={`${styles.button} ${styles.formsToggle}`} aria-expanded={open} aria-controls={formsId} onClick={() => setOpen(value => !value)}>{open ? t.vocabulary.hideForms : t.vocabulary.showForms}</button>
      {open && <table id={formsId} className={styles.forms}><tbody>
        {entry.category === 'verb'
          ? baseForms.map(form => { const result = conjugate(entry.item, form); return <tr key={form}><th scope="row">{t.forms[form]}</th><td lang="ja" className={styles.jp}>{result.kanji}{result.kanji !== result.kana && <span className={styles.muted}>{result.kana}</span>}</td></tr>; })
          : adjectiveForms(entry.item).map(form => <tr key={form.key}><th scope="row">{t.vocabulary.adjForms[form.key]}</th><td lang="ja" className={styles.jp}>{form.kanji}{form.kanji !== form.kana && <span className={styles.muted}>{form.kana}</span>}</td></tr>)}
      </tbody></table>}
    </>}
    <div className={styles.tags}>
      {entry.category === 'verb' && <span className={styles.tag}>{t.groups[entry.item.group]}</span>}
      {entry.category === 'adj' && <span className={styles.tag}>{t.adjKinds[entry.item.kind]}</span>}
      <span className={styles.tag}>{t.lesson(item.lesson)}</span>
    </div>
  </AppCard>;
}

export function JapaneseVocabulary() {
  const { locale } = useLocale();
  const t = japaneseMinnaCopy[locale];
  const speech = useJapaneseSpeech();
  const [category, setCategory] = useState<Category>('verb');
  const [sub, setSub] = useState('all');
  const [lesson, setLesson] = useState('all');
  const [query, setQuery] = useState('');
  const [hideMeaning, setHideMeaning] = useState(false);
  const term = normalize(query.trim());
  const subs = category === 'verb' ? [['all', t.vocabulary.all], ['1', t.groups[1]], ['2', t.groups[2]], ['3', t.groups[3]]] : category === 'adj' ? [['all', t.vocabulary.all], ['i', t.adjKinds.i], ['na', t.adjKinds.na]] : [];
  const list = entries[category].filter(entry => {
    if (sub !== 'all' && entry.category === 'verb' && entry.item.group.charAt(0) !== sub) return false;
    if (sub !== 'all' && entry.category === 'adj' && entry.item.kind !== sub) return false;
    if (lesson !== 'all' && entry.item.lesson !== Number(lesson)) return false;
    return !term || searchText(entry).includes(term);
  });
  const indexOf = (entry: Entry) => entries[category].indexOf(entry);
  // Hiding meanings remounts the cards so every meaning starts covered again.
  const cards = (items: Entry[]) => <div className={styles.grid}>{items.map(entry => <WordCard key={`${indexOf(entry)}-${hideMeaning}`} entry={entry} index={indexOf(entry)} t={t} speech={speech} hideMeaning={hideMeaning} />)}</div>;
  const situations = category === 'phrase' ? [...new Set(list.map(entry => (entry.item as Phrase).situation))] : [];
  return <section className={styles.page} aria-labelledby="minna-vocabulary-title">
    <h1 id="minna-vocabulary-title">{t.vocabulary.title}</h1>
    <p className={styles.intro}>{t.vocabulary.intro}</p>
    <p className={styles.note}>{t.reviewed}</p>
    <div className={styles.pills} role="group" aria-label={t.vocabulary.category}>
      {categories.map(key => <button key={key} type="button" className={styles.pill} aria-pressed={category === key} onClick={() => { speech.stop(); setCategory(key); setSub('all'); }}>{t.vocabulary.categories[key]}<small>{entries[key].length}</small></button>)}
    </div>
    <div className={styles.toolbar}>
      <label className={styles.field}>{t.vocabulary.search}<input type="search" name="minna-search" autoComplete="off" spellCheck={false} placeholder={t.vocabulary.placeholder} value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label className={styles.field}>{t.lessonFilter}<AppSelect aria-label={t.lessonFilter} value={lesson} onValueChange={setLesson}><option value="all">{t.allLessons}</option>{lessons.map(value => <option key={value} value={String(value)}>{t.lesson(value)}</option>)}</AppSelect></label>
      {subs.length > 0 && <div className={styles.pills} role="group" aria-label={t.vocabulary.filter}>{subs.map(([key, name]) => <button key={key} type="button" className={styles.pill} aria-pressed={sub === key} onClick={() => setSub(key)}>{name}</button>)}</div>}
      <label className={styles.check}><input type="checkbox" checked={hideMeaning} onChange={event => setHideMeaning(event.target.checked)} />{t.vocabulary.hideMeaning}</label>
    </div>
    <AudioStatus speech={speech} locale={locale} />
    <p className={styles.count} aria-live="polite">{t.vocabulary.count(list.length, entries[category].length)}</p>
    {!list.length ? <p className={styles.empty}>{t.vocabulary.empty}</p>
      : category === 'phrase' ? situations.map(situation => <section key={situation} className={styles.section} aria-label={situation}><h2 lang="vi" className={styles.sectionTitle}>{situation}</h2>{cards(list.filter(entry => (entry.item as Phrase).situation === situation))}</section>)
      : cards(list)}
    <p className={styles.footer}>{t.sourceNote}</p>
  </section>;
}
