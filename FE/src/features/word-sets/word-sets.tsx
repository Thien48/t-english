"use client";

import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { AppCard } from '@/components/app-card';
import { useLessonParam } from '@/components/use-lesson-param';
import { useLocale } from '@/i18n/locale-provider';
import { wordSetsCopy } from '@/i18n/word-sets';
import { levelSummaries, loadLevel, type Level, type LevelId, type WordSet } from './data-types';
import type { PracticeMode } from './practice';
import { useWordSetStore } from './use-word-set-store';
import { WordSetDetail } from './word-set-detail';
import { WordSetPractice } from './word-set-practice';
import styles from './word-sets.module.css';

const sourceName = { ngsl: 'NGSL 1.2', nawl: 'NAWL 1.2', tsl: 'TSL 1.2' } as const;
type Loaded = { id: LevelId; level: Level | null; failed: boolean };

export function WordSets() {
  const { locale } = useLocale();
  const t = wordSetsCopy[locale];
  const store = useWordSetStore();
  const [chosenLevel, setChosenLevel] = useState<LevelId | null>(null);
  const levelId: LevelId = chosenLevel ?? (store.level && levelSummaries.some(item => item.id === store.level) ? store.level : 'a1');
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [reload, setReload] = useState(0);
  const [setId, setSetId] = useState<string | null>(null);
  const [mode, setMode] = useState<PracticeMode | null>(null);
  const [run, setRun] = useState(0);
  const topRef = useRef<HTMLHeadingElement>(null);
  const restoreFocus = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    loadLevel(levelId).then(
      data => { if (active) setLoaded({ id: levelId, level: data, failed: false }); },
      () => { if (active) setLoaded({ id: levelId, level: null, failed: true }); },
    );
    return () => { active = false; };
  }, [levelId, reload]);

  const current = loaded?.id === levelId ? loaded : null;
  const level = current?.level ?? null;
  const failed = Boolean(current?.failed);
  const summary = levelSummaries.find(item => item.id === levelId)!;

  let located: { topic: Level['topics'][number]; set: WordSet; number: number } | null = null;
  if (level && setId) for (const topic of level.topics) {
    const index = topic.sets.findIndex(set => set.id === setId);
    if (index >= 0) { located = { topic, set: topic.sets[index], number: index + 1 }; break; }
  }
  const pool = level ? level.topics.flatMap(topic => topic.sets.flatMap(set => set.words)) : [];

  function chooseLevel(id: LevelId) { setChosenLevel(id); store.setLevel(id); setSetId(null); setMode(null); }
  function openSet(set: WordSet) { restoreFocus.current = set.id; setSetId(set.id); setMode(null); window.scrollTo({ top: 0 }); }
  function startMode(next: PracticeMode) { setMode(next); setRun(value => value + 1); }
  // `?set=<id>` (from the TOEIC path) opens that set; the level is the id prefix (a1-…, toeic-…).
  useLessonParam(id => {
    const levelOfSet = levelSummaries.find(item => id.startsWith(`${item.id}-`));
    if (!levelOfSet) return false;
    setChosenLevel(levelOfSet.id); setSetId(id); setMode(null);
    return true;
  }, 'set');
  function onPassed(passed: PracticeMode) { if (setId) store.markPassed(setId, passed); }

  // Returning to the list puts focus back on the set button that opened it; opening a set focuses its title.
  useEffect(() => {
    if (setId || !restoreFocus.current || !level) return;
    document.querySelector<HTMLButtonElement>(`[data-word-set="${restoreFocus.current}"]`)?.focus();
    restoreFocus.current = null;
  }, [setId, level]);
  const showingSet = Boolean(located) && !mode;
  useEffect(() => { if (showingSet) topRef.current?.focus(); }, [showingSet, setId]);

  const badges = (id: string) => <span className={styles.badges}>
    {store.progress[id]?.easy && <span className={styles.done}><Check size={14} aria-hidden="true" />{t.doneEasy}</span>}
    {store.progress[id]?.hard && <span className={`${styles.done} ${styles.doneHard}`}><Check size={14} aria-hidden="true" />{t.doneHard}</span>}
  </span>;

  if (located && level) {
    const { topic, set, number } = located;
    const title = `${locale === 'vi' ? topic.titleVi : topic.titleEn} · ${t.set(number)}`;
    if (mode) return <section className={`${styles.page} ${styles.narrow}`} aria-label={title}>
      <p className={styles.crumb}>{t.levelNames[level.id]} · {title}</p>
      <WordSetPractice key={`${set.id}-${mode}-${run}`} words={set.words} pool={pool} mode={mode} locale={locale} onExit={() => setMode(null)} onPassed={onPassed} onSwitchMode={startMode} />
    </section>;
    return <WordSetDetail set={set} levelId={level.id} topicSetIds={topic.sets.map(item => item.id)} levelName={t.levelNames[level.id]} title={title} locale={locale} store={store} titleRef={topRef} onBack={() => { setSetId(null); setMode(null); }} onStart={startMode} />;
  }

  return <section className={styles.page} aria-labelledby="word-sets-title">
    <h1 id="word-sets-title">{t.title}</h1>
    <p className={styles.intro}>{t.intro}</p>
    <div className={styles.levels} role="group" aria-label={t.levels}>
      {levelSummaries.map(item => <button key={item.id} type="button" aria-pressed={item.id === levelId} className={styles.level} onClick={() => chooseLevel(item.id)}>
        <strong>{t.levelNames[item.id]}</strong><span>{t.words(item.words)}</span>
      </button>)}
    </div>
    <p className={styles.muted}>{t.summary(summary.words, summary.topics, summary.sets)} · {t.levelBasis(sourceName[summary.list], summary.from, summary.to)}</p>
    <details className={styles.how}>
      <summary>{t.howTitle}</summary>
      <ol>{t.how.map(step => <li key={step}>{step}</li>)}</ol>
    </details>
    {failed && <p role="alert" className={styles.error}>{t.loadError} <button type="button" className={styles.button} onClick={() => { setLoaded(null); setReload(value => value + 1); }}>{t.retry}</button></p>}
    {!level && !failed && <p role="status">{t.loading}</p>}
    {level && <div className={styles.topics}>{level.topics.map(topic => <AppCard as="section" key={topic.id} className={styles.topic} aria-labelledby={`topic-${level.id}-${topic.id}`}>
      <h2 id={`topic-${level.id}-${topic.id}`}><span lang={locale === 'vi' ? 'vi' : 'en'}>{locale === 'vi' ? topic.titleVi : topic.titleEn}</span><small>{t.words(topic.sets.reduce((sum, set) => sum + set.words.length, 0))}</small></h2>
      <ul className={styles.sets}>{topic.sets.map((set, index) => <li key={set.id}>
        <button type="button" data-word-set={set.id} className={styles.setButton} onClick={() => openSet(set)}>
          <strong>{t.set(index + 1)}</strong>
          <span className={styles.preview} lang="en">{set.words.slice(0, 4).map(word => word.word).join(', ')}…</span>
          <span className={styles.muted}>{t.words(set.words.length)}</span>
          {badges(set.id)}
        </button>
      </li>)}</ul>
    </AppCard>)}</div>}
    <footer className={styles.footer}>
      <p>{t.review}</p>
      <p>{t.license} <a href="https://www.newgeneralservicelist.com/">newgeneralservicelist.com</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></p>
      <p>{t.ipaCredit} <a href="https://github.com/JoseLlarena/Britfone">Britfone</a> · MIT</p>
      <p>{t.detail.tatoebaCredit}</p>
    </footer>
  </section>;
}
