"use client";

import { useState } from 'react';
import { AppCard } from '@/components/app-card';
import { AppSelect } from '@/components/app-select';
import { useLocale } from '@/i18n/locale-provider';
import { japaneseMinnaCopy } from '@/i18n/japanese-minna';
import { baseForms, conjugate, conjugationRule, grammarSections, verbs, type VerbForm } from './minna-content';
import { AudioStatus, SpeakButton } from './minna-ui';
import { useJapaneseSpeech } from './use-japanese-speech';
import styles from './japanese-minna.module.css';

// One representative verb per conjugation pattern, as in the supplied lesson page.
const sampleVerbs = ['かきます', 'いそぎます', 'のみます', 'かいます', 'まちます', 'とります', 'あそびます', 'はなします', 'いきます', 'たべます', 'みます', 'します', 'きます']
  .map(kana => verbs.find(verb => verb.kana === kana && (kana !== 'きます' || verb.group === '3k') && (kana !== 'とります' || verb.kanji === '取ります'))!)
  .filter(Boolean);
const defaultVerb = String(verbs.findIndex(verb => verb.kana === 'かきます'));

export function JapaneseGrammar() {
  const { locale } = useLocale();
  const t = japaneseMinnaCopy[locale];
  const speech = useJapaneseSpeech();
  const [verbIndex, setVerbIndex] = useState(defaultVerb);
  const verb = verbs[Number(verbIndex)];
  // Only the chosen grammar form is rendered, so picking one swaps the content instead of scrolling a long page.
  const [sectionId, setSectionId] = useState(grammarSections[0].id);
  const activeSection = grammarSections.find(section => section.id === sectionId) ?? grammarSections[0];
  const conjugationTable = (form: VerbForm) => <div className={styles.tableWrap} role="region" aria-label={t.forms[form]} tabIndex={0}><table className={styles.table}>
    <thead><tr><th scope="col">{t.grammar.group}</th><th scope="col">{t.forms.masu}</th><th scope="col">{t.forms[form]}</th><th scope="col">{t.grammar.rule}</th></tr></thead>
    <tbody>{sampleVerbs.map(sample => { const result = conjugate(sample, form); return <tr key={sample.kana + sample.kanji}>
      <td>{t.groups[sample.group]}</td>
      <td lang="ja" className={styles.jp}>{sample.kanji}<span>{sample.kana}</span></td>
      <td lang="ja" className={styles.jp}><mark>{result.kanji}</mark><span>{result.kana}</span></td>
      <td lang="vi">{conjugationRule(sample, form)}</td>
    </tr>; })}</tbody>
  </table></div>;
  return <section className={styles.page} aria-labelledby="minna-grammar-title">
    <h1 id="minna-grammar-title">{t.grammar.title}</h1>
    <p className={styles.intro}>{t.grammar.intro}</p>
    <p className={styles.note}>{t.reviewed}</p>
    <AudioStatus speech={speech} locale={locale} />
    <div className={styles.grammarLayout}>
      <nav aria-label={t.grammar.contents}>
        <ul className={styles.contents}>{grammarSections.map(section => <li key={section.id}><button type="button" aria-pressed={section.id === activeSection.id} onClick={() => { speech.stop(); setSectionId(section.id); }}><span lang="vi">{section.title.replace(/ \(.*\)/, '')}</span><span lang="ja" className={styles.jp}>{section.japanese}</span></button></li>)}</ul>
      </nav>
      <div className={styles.stack}>
        <AppCard as="section" className={styles.tool} aria-labelledby="minna-conjugator">
          <h2 id="minna-conjugator">{t.grammar.tool}</h2>
          <p className={styles.muted}>{t.grammar.toolIntro}</p>
          <label className={styles.field}>{t.grammar.verb}
            <AppSelect aria-label={t.grammar.verb} value={verbIndex} onValueChange={setVerbIndex}>
              {verbs.map((item, index) => <option key={index} value={String(index)}>{item.kanji}{item.kanji !== item.kana ? `（${item.kana}）` : ''} – {item.meaning}</option>)}
            </AppSelect>
          </label>
          <dl className={styles.toolGrid} aria-live="polite">
            <div><dt>{t.grammar.group}</dt><dd>{t.groups[verb.group]}<span lang="vi">{verb.meaning}</span></dd></div>
            {baseForms.map(form => { const result = conjugate(verb, form); return <div key={form}><dt>{t.forms[form]}</dt><dd lang="ja" className={styles.jp}>{result.kanji}{result.kanji !== result.kana && <span>{result.kana}</span>}</dd></div>; })}
          </dl>
        </AppCard>
        {[activeSection].map(section => <AppCard as="section" key={section.id} id={`grammar-${section.id}`} className={styles.grammarSection} aria-labelledby={`grammar-${section.id}-title`}>
          <h2 id={`grammar-${section.id}-title`}><span lang="vi">{section.title}</span><span lang="ja" className={styles.jp}>{section.japanese}</span></h2>
          <p lang="vi" className={styles.muted}>{section.intro}</p>
          {section.rules && <><p className={styles.label}>{t.grammar.howTo}</p><ul className={styles.rules}>{section.rules.map(rule => <li key={rule} lang="vi">{rule}</li>)}</ul></>}
          {section.conjugation && conjugationTable(section.conjugation)}
          {section.table && <div className={styles.tableWrap} role="region" aria-label={section.title} tabIndex={0}><table className={styles.table}>
            <thead><tr>{section.table.head.map((cell, index) => <th scope="col" key={index} lang="vi">{cell}</th>)}</tr></thead>
            <tbody>{section.table.rows.map(row => <tr key={row[0]}>{row.map((cell, index) => index === 0 ? <th scope="row" key={index} lang="vi">{cell}</th> : <td key={index} lang="ja" className={styles.jp}>{cell}</td>)}</tr>)}</tbody>
          </table></div>}
          <p className={styles.label}>{t.grammar.patterns}</p>
          {section.items.map((item, itemIndex) => <div key={item.pattern} className={styles.pattern}>
            <div className={styles.patternHead}><strong lang="ja" className={styles.jp}>{item.pattern}</strong><span lang="vi">{item.meaning}</span><span className={styles.tag}>{t.lesson(item.lesson)}</span></div>
            {item.note && <p lang="vi" className={styles.patternNote}>{item.note}</p>}
            {item.examples.map((example, exampleIndex) => <div key={example.japanese} className={styles.exampleRow}>
              <SpeakButton id={`grammar-${section.id}-${itemIndex}-${exampleIndex}`} text={example.japanese.split(' — ')[0]} label={`${t.listen} ${example.japanese}`} speech={speech} />
              <div><p lang="ja" className={styles.jp}>{example.japanese}</p><p lang="vi" className={styles.muted}>{example.vietnamese}</p></div>
            </div>)}
          </div>)}
        </AppCard>)}
      </div>
    </div>
    <p className={styles.footer}>{t.sourceNote}</p>
  </section>;
}
