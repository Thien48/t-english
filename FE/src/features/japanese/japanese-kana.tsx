"use client";

import { useState } from 'react';
import { useLocale } from '@/i18n/locale-provider';
import { japaneseKanaCopy, type KanaScript } from '@/i18n/japanese-kana';
import { kanaCount, kanaGroupIds, kanaGroups, lookAlikes, type Kana, type KanaGroup } from './kana';
import { AudioStatus, PageHead } from './minna-ui';
import { useJapaneseSpeech } from './use-japanese-speech';
import { KanaQuizPanel } from './kana-quiz-panel';
import minna from './japanese-minna.module.css';
import styles from './japanese-kana.module.css';

const total = kanaGroupIds.reduce((sum, group) => sum + kanaCount(group), 0);
const scripts: KanaScript[] = ['hiragana', 'katakana', 'both'];

/** JPN-009: hiragana and katakana chart with audio, a side-by-side comparison and a romaji self-test. */
export function JapaneseKana() {
  const { locale } = useLocale();
  const t = japaneseKanaCopy[locale];
  const speech = useJapaneseSpeech();
  const [script, setScript] = useState<KanaScript>('hiragana');
  const [group, setGroup] = useState<KanaGroup>('basic');
  const [hideRomaji, setHideRomaji] = useState(false);
  // JPN-010: the practice view; missed kana stay for this page view so the next round asks them first.
  const [practice, setPractice] = useState(false);
  const [missed, setMissed] = useState<string[]>([]);
  const columns = group === 'combo' ? 3 : 5;

  const cell = (kana: Kana) => {
    const shown = script === 'katakana' ? kana.katakana : kana.hiragana;
    const id = `kana-${kana.hiragana}`;
    // The visible kana and romaji are the button's name (axe label-content-name-mismatch); the help line describes it.
    return <button type="button" className={styles.cell} aria-pressed={speech.playingId === id} data-script={script}
      aria-describedby="kana-help" onClick={() => speech.speak(id, kana.hiragana)}>
      {script === 'both'
        ? <span className={styles.pair} lang="ja"><span>{kana.hiragana}</span>{' '}<span className={styles.katakana}>{kana.katakana}</span></span>
        : <span className={styles.kana} lang="ja">{shown}</span>}
      {hideRomaji ? <span className={styles.romaji} aria-hidden="true">·</span> : <>{' '}<span className={styles.romaji}>{kana.romaji}</span></>}
    </button>;
  };

  return <section className={minna.page} aria-labelledby="kana-title">
    <PageHead id="kana-title" title={t.title} meta={t.meta(total)} intro={t.intro}
      aside={<><span className={minna.asideLabel}>{t.asideLabel}</span><span className={minna.asideNote}>{t.asideNote}</span></>} />
    <div className={minna.segment} role="group" aria-label={t.script}>
      {scripts.map(key => <button key={key} type="button" className={minna.segmentButton} aria-pressed={!practice && script === key} onClick={() => { speech.stop(); setScript(key); setPractice(false); }}>{t.scripts[key]}</button>)}
      <button type="button" className={minna.segmentButton} aria-pressed={practice} onClick={() => { speech.stop(); setPractice(true); }}>{t.quiz.tab}</button>
    </div>
    {practice ? <div className={minna.workPanel}><AudioStatus speech={speech} locale={locale} /><KanaQuizPanel t={t} groups={t.groups} speech={speech} missed={missed} setMissed={setMissed} /></div> : <>
    <div className={minna.workPanel}>
      <div className={styles.bar}>
        <div className={minna.pills} role="group" aria-label={t.group}>
          {kanaGroupIds.map(key => <button key={key} type="button" className={minna.pill} aria-pressed={group === key} onClick={() => { speech.stop(); setGroup(key); }}>{t.groups[key]}<small>{kanaCount(key)}</small></button>)}
        </div>
        <label className={minna.check}><input type="checkbox" checked={hideRomaji} onChange={event => setHideRomaji(event.target.checked)} />{t.hideRomaji}</label>
      </div>
      <p className={styles.help} id="kana-help">{t.groupHelp[group]} {t.tapToHear}.</p>
      <AudioStatus speech={speech} locale={locale} />
      <div className={styles.chart} style={{ ['--kana-columns' as string]: columns }} aria-label={`${t.scripts[script]} · ${t.groups[group]}`} role="region">
        {kanaGroups[group].map(row => <div key={row.id} className={styles.row} role="group" aria-label={row.cells.find(Boolean)!.romaji}>
          {row.cells.map((kana, at) => kana ? <span key={at}>{cell(kana)}</span> : <span key={at} className={styles.empty} aria-hidden="true" />)}
        </div>)}
      </div>
    </div>

    <div className={styles.notes}>
      <section className={styles.card} aria-labelledby="kana-notes-title">
        <h2 id="kana-notes-title">{t.notesTitle}</h2>
        <dl className={styles.noteList}>{t.notes.map(note => <div key={note.title}>
          <dt lang={locale}>{note.title}</dt><dd>{note.body} <span lang="ja" className={styles.example}>{note.example}</span></dd>
        </div>)}</dl>
      </section>
      <section className={styles.card} aria-labelledby="kana-lookalike-title">
        <h2 id="kana-lookalike-title">{t.lookAlikeTitle}</h2>
        <p className={styles.help}>{t.lookAlikeIntro}</p>
        {lookAlikes.map(list => <div key={list.script} className={styles.lookGroup}>
          <h3>{t.lookAlikeScript[list.script]}</h3>
          <ul className={styles.lookList}>{Array.from({ length: list.chars.length / 2 }, (_, at) => list.chars.slice(at * 2, at * 2 + 2)).map(pair => <li key={pair[0][0]} className={styles.lookPair}>
            {pair.map(([char, romaji]) => <span key={char}><span lang="ja" className={styles.lookChar}>{char}</span><span className={styles.romaji}>{romaji}</span></span>)}
          </li>)}</ul>
        </div>)}
      </section>
    </div>
    </>}
    <p className={minna.footer}>{t.usage}</p>
  </section>;
}
