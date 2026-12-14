"use client";

import { useId, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { ArrowLeft, BookOpenText, Check, CircleAlert, ChevronDown, ChevronLeft, ChevronRight, Circle, LayoutList, ListChecks, Play, Timer, Volume2, Zap } from 'lucide-react';
import type { Locale } from '@/i18n/messages';
import { wordSetsCopy } from '@/i18n/word-sets';
import type { LevelId, SetWord, WordSet } from './data-types';
import type { PracticeMode } from './practice';
import { speak } from './speak';
import { useLearnedWords } from './use-learned-words';
import type { useWordSetStore } from './use-word-set-store';
import { CefrBadge, Ipa } from './word-ipa';
import { WordEntryView } from './word-entry';
import { isSetPassed } from './set-passed';
import { PathNext } from '@/components/path-next';
import styles from './word-set-detail.module.css';

const PAGE_SIZE = 5;
type Store = ReturnType<typeof useWordSetStore>;
type Props = {
  set: WordSet; levelId: string; topicSetIds: readonly string[]; levelName: string; title: string; locale: Locale; store: Store;
  titleRef: RefObject<HTMLHeadingElement | null>; onBack: () => void; onStart: (mode: PracticeMode) => void;
};

/** Emphasises the first form of the target word in the example (exact, or an inflection starting with its stem). */
function emphasise(sentence: string, word: SetWord) {
  const stem = word.word.toLowerCase().replace(/(e|y)$/, '');
  // Word-set entries are plain letters; anything else (phrases, apostrophes) is shown without emphasis.
  if (stem.length < 2 || !/^[a-z]+$/.test(stem)) return sentence;
  const match = new RegExp(`\\b${stem}[a-z]*\\b`, 'i').exec(sentence);
  if (!match) return sentence;
  return <>{sentence.slice(0, match.index)}<strong>{match[0]}</strong>{sentence.slice(match.index + match[0].length)}</>;
}

/** Set screen (UI-014): header with progress, Study list / Statistics tabs, start card and learned rows. */
export function WordSetDetail({ set, levelId, topicSetIds, levelName, title, locale, store, titleRef, onBack, onStart }: Props) {
  const t = wordSetsCopy[locale];
  const d = t.detail;
  const id = useId();
  const [tab, setTab] = useState<'list' | 'stats'>('list');
  const tabRefs = useRef<Record<'list' | 'stats', HTMLButtonElement | null>>({ list: null, stats: null });
  const memory = useLearnedWords(set.id, levelId, store);
  const learned = memory.words;
  const countOf = (ids: readonly string[]) => ids.reduce((sum, setId) => sum + (memory.counts[setId] ?? 0), 0);
  const topicLearned = countOf(topicSetIds);
  const levelLearned = countOf(Object.keys(memory.counts));
  const learnedCount = set.words.filter(word => learned.has(word.word)).length;
  const total = set.words.length;
  const percent = total ? Math.round((learnedCount / total) * 100) : 0;
  const passed = store.progress[set.id] ?? {};

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 'list' : event.key === 'End' ? 'stats' : tab === 'list' ? 'stats' : 'list';
    setTab(next); tabRefs.current[next]?.focus();
  }

  return <section className={styles.screen} aria-labelledby="word-set-title">
    <button type="button" className={styles.back} onClick={onBack}><ArrowLeft size={18} aria-hidden="true" />{t.back}</button>

    <header className={styles.head}>
      <div className={styles.headMain}>
        <span className={styles.level}>{levelName}</span>
        <h1 id="word-set-title" ref={titleRef} tabIndex={-1} className={styles.title}>{levelName} · {title}</h1>
        <p className={styles.meta}>
          <BookOpenText size={18} aria-hidden="true" /><span>{t.words(total)}</span><span aria-hidden="true">·</span><span>{d.levelLabel(levelName)}</span>
          {passed.easy && <span className={styles.passBadge}><Check size={14} aria-hidden="true" />{t.doneEasy}</span>}
          {passed.hard && <span className={styles.passBadge}><Check size={14} aria-hidden="true" />{t.doneHard}</span>}
        </p>
      </div>
      <div className={styles.progressCard}>
        <div className={styles.progressText}>
          <p className={styles.progressLabel}>{d.yourProgress}</p>
          <p className={styles.progressValue}>{d.learnedOf(learnedCount, total)}</p>
          <div className={styles.bar} role="progressbar" aria-label={d.yourProgress} aria-valuemin={0} aria-valuemax={total} aria-valuenow={learnedCount} aria-valuetext={d.learnedOf(learnedCount, total)}><span style={{ width: `${percent}%` }} /></div>
        </div>
        <div className={styles.ring} style={{ ['--percent' as string]: `${percent}%` }} aria-hidden="true"><span>{percent}%</span></div>
      </div>
    </header>
    {/* COURSE-007: a passed set opened from a learning path offers the path's next task. */}
    {isSetPassed(passed) && <PathNext section="word-sets" id={set.id} heading="h2" />}

    <div className={styles.tabs} role="tablist" aria-label={d.tabs}>
      {(['list', 'stats'] as const).map(key => <button key={key} ref={element => { tabRefs.current[key] = element; }} type="button" role="tab" id={`${id}-tab-${key}`} aria-controls={`${id}-panel-${key}`} aria-selected={tab === key} tabIndex={tab === key ? 0 : -1} className={styles.tab} onClick={() => setTab(key)} onKeyDown={onTabKey}>
        {key === 'list' ? <LayoutList size={18} aria-hidden="true" /> : <ListChecks size={18} aria-hidden="true" />}{key === 'list' ? d.listTab : d.statsTab}
      </button>)}
    </div>

    <div className={styles.panel}>
      {/* Practice stays above the word list in both tabs, so it is reachable without paging. */}
      <div className={styles.start}>
        <span className={styles.startIcon} aria-hidden="true"><Zap size={22} /></span>
        <div className={styles.startText}><h2>{d.startTitle}</h2><p>{d.startHint}</p></div>
        <div className={styles.startActions}>
          <button type="button" className={`${styles.action} ${styles.primary}`} onClick={() => onStart('easy')}><Play size={18} aria-hidden="true" />{t.easy}</button>
          <button type="button" className={styles.action} onClick={() => onStart('hard')}><Timer size={18} aria-hidden="true" />{t.hard}</button>
        </div>
      </div>
      <div role="tabpanel" id={`${id}-panel-list`} aria-labelledby={`${id}-tab-list`} hidden={tab !== 'list'} className={styles.tabPanel}>
        {memory.status === 'loading' && <p role="status" className={styles.state}>{d.learnedLoading}</p>}
        {memory.status === 'error' && <p role="alert" className={styles.state}><CircleAlert size={18} aria-hidden="true" />{d.learnedError} <button type="button" className={styles.action} onClick={memory.reload}>{t.retry}</button></p>}
        {memory.saveError && <p role="alert" className={styles.state}><CircleAlert size={18} aria-hidden="true" />{d.saveError}</p>}
        {memory.status === 'ready' && <WordRows key={set.id} set={set} levelId={levelId as LevelId} locale={locale} learned={learned} saving={memory.saving} onToggle={memory.toggle} />}
      </div>
      <div role="tabpanel" id={`${id}-panel-stats`} aria-labelledby={`${id}-tab-stats`} hidden={tab !== 'stats'} className={styles.tabPanel}>
        <dl className={styles.stats}>
          <div><dt>{d.statsLearned}</dt><dd>{d.learnedOf(learnedCount, total)}</dd></div>
          <div><dt>{d.statsLeft}</dt><dd>{t.words(total - learnedCount)}</dd></div>
          <div><dt>{d.statsEasy}</dt><dd>{passed.easy ? <><Check size={16} aria-hidden="true" />{d.passed}</> : d.notYet}</dd></div>
          {memory.status === 'ready' && <div><dt>{d.statsTopic}</dt><dd>{t.words(topicLearned)}</dd></div>}
          {memory.status === 'ready' && <div><dt>{d.statsLevel}</dt><dd>{t.words(levelLearned)}</dd></div>}
          <div><dt>{d.statsHard}</dt><dd>{passed.hard ? <><Check size={16} aria-hidden="true" />{d.passed}</> : d.notYet}</dd></div>
        </dl>
      </div>
    </div>
    <p className={styles.note}>{t.review} · {memory.storage === 'account' ? d.accountNote : d.storageNote} {d.tatoebaCredit}</p>
  </section>;
}

function WordRows({ set, levelId, locale, learned, saving, onToggle }: { set: WordSet; levelId: LevelId; locale: Locale; learned: ReadonlySet<string>; saving: string | null; onToggle: (word: string) => void }) {
  const t = wordSetsCopy[locale];
  const d = t.detail;
  const id = useId();
  const [page, setPage] = useState(0);
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const pages = Math.max(1, Math.ceil(set.words.length / PAGE_SIZE));
  const from = all ? 0 : page * PAGE_SIZE;
  const shown = all ? set.words : set.words.slice(from, from + PAGE_SIZE);
  const vietnamese = locale === 'vi';

  // Focus stays on the pager control the learner used; only the rows change.
  function go(next: number) { setPage(next); setOpen(null); }

  return <>
    <h2 className="sr-only">{t.study}</h2>
    <ul className={styles.rows}>{shown.map(word => {
      const done = learned.has(word.word);
      const expanded = open === word.word;
      const detailId = `${id}-${word.word}`;
      return <li key={word.word} className={styles.row} data-learned={done || undefined}>
        <label className={styles.check}><input type="checkbox" checked={done} disabled={saving !== null} aria-busy={saving === word.word || undefined} onChange={() => onToggle(word.word)} /><span className="sr-only">{d.markLearned(word.word)}</span></label>
        <span className={styles.wordCell}><span className={styles.word} lang="en">{word.word}</span><span className={styles.ipaCell}><Ipa word={word} label={t.ipaAi} /><CefrBadge word={word} label={t.cefr} /></span></span>
        <span className={styles.meaning}>{word.pos && <span className={styles.pos}>{d.pos[word.pos]}</span>}<span lang={vietnamese ? 'vi' : 'en'}>{vietnamese ? word.vi : word.definition}</span></span>
        <button type="button" className={styles.icon} aria-label={`${t.listen} ${word.word}`} onClick={() => speak(word.word)}><Volume2 size={18} aria-hidden="true" /></button>
        <span className={`${styles.status} ${done ? styles.statusDone : ''}`}>{done ? <Check size={14} aria-hidden="true" /> : <Circle size={12} aria-hidden="true" />}{done ? d.learned : d.notLearned}</span>
        {vietnamese || word.example ? <button type="button" className={`${styles.icon} ${styles.more}`} aria-expanded={expanded} aria-controls={detailId} aria-label={d.showDetails(word.word)} onClick={() => setOpen(expanded ? null : word.word)}><ChevronDown size={18} aria-hidden="true" /></button> : <span aria-hidden="true" className={styles.more} />}
        {(vietnamese || word.example) && <div id={detailId} className={styles.definition} hidden={!expanded}>
          {vietnamese && <p lang="en"><strong>{t.definition}:</strong> {word.definition}</p>}
          {word.example && <figure className={styles.example}>
            <figcaption>{d.example}</figcaption>
            <blockquote lang="en">{emphasise(word.example.en, word)}</blockquote>
            {vietnamese && word.example.vi && <p lang="vi" className={styles.exampleVi}>{word.example.vi}</p>}
            {'original' in word.example
              ? <p className={styles.ownSource}>{d.ownExample}</p>
              : <a href={`https://tatoeba.org/${locale === 'vi' ? 'vi' : locale === 'ja' ? 'ja' : locale === 'es' ? 'es' : 'en'}/sentences/show/${word.example.id}`} target="_blank" rel="noopener noreferrer" className={styles.source} aria-label={`${d.exampleSource} #${word.example.id}`}>Tatoeba #{word.example.id}</a>}
          </figure>}
          {expanded && <WordEntryView word={word.word} levelId={levelId} locale={locale} />}
        </div>}
      </li>;
    })}</ul>
    <div className={styles.footer}>
      <p className={styles.range}>{d.showing(from + 1, from + shown.length, set.words.length)}</p>
      {!all && pages > 1 && <nav className={styles.pager} aria-label={d.pages}>
        <button type="button" className={styles.icon} aria-label={d.previous} disabled={page === 0} onClick={() => go(page - 1)}><ChevronLeft size={18} aria-hidden="true" /></button>
        {Array.from({ length: pages }, (_, index) => <button key={index} type="button" className={styles.pageButton} aria-label={d.page(index + 1)} aria-current={index === page ? 'page' : undefined} onClick={() => go(index)}>{index + 1}</button>)}
        <button type="button" className={styles.icon} aria-label={d.next} disabled={page === pages - 1} onClick={() => go(page + 1)}><ChevronRight size={18} aria-hidden="true" /></button>
      </nav>}
      {pages > 1 && <button type="button" className={styles.action} aria-pressed={all} onClick={() => { setAll(value => !value); setOpen(null); }}><LayoutList size={18} aria-hidden="true" />{all ? d.viewPages : d.viewAll}</button>}
    </div>
  </>;
}
