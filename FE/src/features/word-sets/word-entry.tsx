"use client";

import { useEffect, useState } from 'react';
import { CircleAlert } from 'lucide-react';
import type { Locale } from '@/i18n/messages';
import { wordSetsCopy } from '@/i18n/word-sets';
import { loadEntries, type EntryGroup, type LevelId, type WordEntries } from './data-types';
import styles from './word-set-detail.module.css';

// One request per level for the whole session: every expanded row of the level reads the same chunk.
const cache = new Map<LevelId, Promise<WordEntries | null>>();
function entriesOf(levelId: LevelId) {
  let pending = cache.get(levelId);
  if (!pending) {
    pending = loadEntries(levelId);
    cache.set(levelId, pending);
    pending.catch(() => cache.delete(levelId));
  }
  return pending;
}

type Loaded = { levelId: LevelId; entries: WordEntries | null; failed: boolean };

/** VOCAB-015: the rest of an expanded word row: the main sense's relations, the word's other parts of speech and its family. */
export function WordEntryView({ word, levelId, locale }: { word: string; levelId: LevelId; locale: Locale }) {
  const d = wordSetsCopy[locale].detail;
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    entriesOf(levelId).then(
      entries => { if (active) setLoaded({ levelId, entries, failed: false }); },
      () => { if (active) setLoaded({ levelId, entries: null, failed: true }); },
    );
    return () => { active = false; };
  }, [levelId, reload]);

  const current = loaded?.levelId === levelId ? loaded : null;
  if (!current) return <p role="status" className={styles.entryState}>{d.entryLoading}</p>;
  if (current.failed) return <p role="alert" className={styles.entryState}><CircleAlert size={18} aria-hidden="true" />{d.entryError} <button type="button" className={styles.entryRetry} onClick={() => setReload(value => value + 1)}>{wordSetsCopy[locale].retry}</button></p>;
  const entry = current.entries?.[word];
  if (!entry) return null;

  const vietnamese = locale === 'vi';
  const main = entry.groups.find(group => group.main);
  // The row shows the main group's first sense; its further senses (treat "điều trị" after "đối xử") are listed first
  // among the other uses, without repeating the relations shown above.
  const mainMore: EntryGroup | null = main && main.senses.length > 1 ? { pos: main.pos, senses: main.senses.slice(1) } : null;
  const others = [...(mainMore ? [mainMore] : []), ...entry.groups.filter(group => !group.main)];
  return <div className={styles.entry}>
    {main && <Relations group={main} locale={locale} />}
    {others.length > 0 && <section className={styles.otherUses} aria-label={d.otherUses}>
      <h3 className={styles.entryHeading}>{d.otherUses}</h3>
      {others.map(group => <div key={group.pos} className={styles.posGroup}>
        <h4 className={styles.posName}>{d.pos[group.pos]}</h4>
        <ol className={styles.senses}>{group.senses.map((sense, index) => <li key={index}>
          {vietnamese && <p lang="vi" className={styles.senseVi}>{sense.vi.join(', ')}</p>}
          {sense.definition && <p lang="en" className={vietnamese ? undefined : styles.senseVi}>{sense.definition}</p>}
          {sense.example && <p className={styles.senseExample}><span lang="en">{sense.example.en}</span>{vietnamese && <span lang="vi" className={styles.exampleVi}>{sense.example.vi}</span>}</p>}
        </li>)}</ol>
        <Relations group={group} locale={locale} />
      </div>)}
    </section>}
    {entry.family && <dl className={styles.relations}><div><dt>{d.family}</dt><dd><Chips words={entry.family} /></dd></div></dl>}
    <p className={styles.ownSource}>{d.entryNote}</p>
  </div>;
}

function Relations({ group, locale }: { group: EntryGroup; locale: Locale }) {
  const d = wordSetsCopy[locale].detail;
  const rows = ([['synonyms', d.synonyms], ['antonyms', d.antonyms], ['collocations', d.collocations]] as const)
    .filter(([key]) => group[key]?.length);
  if (!rows.length) return null;
  return <dl className={styles.relations}>{rows.map(([key, label]) => <div key={key}><dt>{label}</dt><dd><Chips words={group[key] ?? []} /></dd></div>)}</dl>;
}

function Chips({ words }: { words: readonly string[] }) {
  return <ul className={styles.chips}>{words.map(item => <li key={item} lang="en">{item}</li>)}</ul>;
}
