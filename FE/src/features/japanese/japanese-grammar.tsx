"use client";

import { Fragment, useDeferredValue, useRef, useState } from 'react';
import { AppSelect } from '@/components/app-select';
import { useLocale } from '@/i18n/locale-provider';
import { japaneseMinnaCopy } from '@/i18n/japanese-minna';
import { baseForms, conjugate, conjugationRule, grammarSections, group2RulePlace, isSpecialGroup2, sectionGroup2Forms, toGroup2Forms, verbs, type VerbForm } from './minna-content';
import { grammarEntries, isFiltering, jlptLevels, searchGrammar, type GrammarFilter } from './grammar-search';
import { RuleText } from '@/components/rule-text';
import { Marked, PatternText } from './emphasis';
import { GrammarSectionQuiz } from './japanese-grammar-quiz';
import { AudioStatus, PageHead, Pager, SpeakButton } from './minna-ui';
import { SpecialGroup2Note } from './special-group2-note';
import { useJapaneseSpeech } from './use-japanese-speech';
import { splitExample, splitFormula, splitRow } from './conjugation-ending';
import type { GrammarTable } from './minna-content';
import styles from './japanese-minna.module.css';

// One representative verb per conjugation pattern, as in the supplied lesson page.
const sampleVerbs = ['かきます', 'いそぎます', 'のみます', 'かいます', 'まちます', 'とります', 'あそびます', 'はなします', 'いきます', 'たべます', 'みます', 'します', 'きます']
  .map(kana => verbs.find(verb => verb.kana === kana && (kana !== 'きます' || verb.group === '3k') && (kana !== 'とります' || verb.kanji === '取ります'))!)
  .filter(Boolean);
const defaultVerb = String(verbs.findIndex(verb => verb.kana === 'かきます'));
const entries = grammarEntries();
// Five patterns with examples stay within about three phone screens at M (scroll-economy rule).
const PAGE = 5;
const sectionName = (title: string) => title.replace(/ \(.*\)/, '');

export function JapaneseGrammar() {
  const { locale } = useLocale();
  const t = japaneseMinnaCopy[locale];
  const speech = useJapaneseSpeech();
  const [verbIndex, setVerbIndex] = useState(defaultVerb);
  const verb = verbs[Number(verbIndex)];
  // Only the chosen grammar form is rendered, so picking one swaps the content instead of scrolling a long page.
  const [sectionId, setSectionId] = useState(grammarSections[0].id);
  const [sectionPage, setSectionPage] = useState(0);
  const activeSection = grammarSections.find(section => section.id === sectionId) ?? grammarSections[0];
  // JPN-006: search replaces the section view while any filter is active; clearing it returns to the sections.
  const [filter, setFilter] = useState<GrammarFilter>({ query: '', level: 'all', sectionId: 'all' });
  const [shown, setShown] = useState(PAGE);
  const deferred = useDeferredValue(filter);
  const searching = isFiltering(filter);
  const results = searchGrammar(entries, deferred);
  const sectionHeading = useRef<HTMLDivElement>(null);
  const change = (next: Partial<GrammarFilter>) => { speech.stop(); setShown(PAGE); setFilter(current => ({ ...current, ...next })); };
  const clear = () => change({ query: '', level: 'all', sectionId: 'all' });
  const openSection = (id: string) => {
    clear(); setSectionId(id); setSectionPage(0);
    requestAnimationFrame(() => sectionHeading.current?.querySelector<HTMLElement>(`#grammar-${id}-title`)?.focus());
  };
  const s = t.grammar.search;
  const conjugationTable = (form: VerbForm) => <div className={styles.tableWrap} role="region" aria-label={t.forms[form]} tabIndex={0}><table className={styles.table}>
    <thead><tr><th scope="col">{t.grammar.group}</th><th scope="col">{t.forms.masu}</th><th scope="col">{t.forms[form]}</th><th scope="col">{t.grammar.rule}</th></tr></thead>
    <tbody>{sampleVerbs.map(sample => { const result = conjugate(sample, form); return <tr key={sample.kana + sample.kanji}>
      <td>{t.groups[sample.group]}</td>
      <td lang="ja" className={styles.jp}>{sample.kanji}<span>{sample.kana}</span></td>
      <td lang="ja" className={styles.jp}><mark>{result.kanji}</mark><span>{result.kana}</span></td>
      <td lang="vi">{conjugationRule(sample, form)}</td>
    </tr>; })}</tbody>
  </table></div>;
  // Conjugation rows colour the changing ending; formula cells (Vます, Aな・Nだ) keep V/A/N plain and colour the ending.
  const formTable = (table: GrammarTable, label: string) => <div className={styles.tableWrap} role="region" aria-label={label} tabIndex={0}><table className={`${styles.table} ${styles.formTable}`}>
    <thead><tr>{table.head.map((cell, index) => <th scope="col" key={index} lang="vi">{cell}</th>)}</tr></thead>
    <tbody>{table.rows.map(row => { const parts = splitRow(row.slice(1)); return <tr key={row[0]}>{row.map((cell, index) => {
      if (index === 0) return <th scope="row" key={index} lang="vi">{cell}</th>;
      const example = parts ? null : splitExample(cell);
      if (example) return <td key={index} lang="ja" className={`${styles.jp} ${styles.example}`}>{example.map((part, at) => <Fragment key={at}>
        {at > 0 && <span className={styles.arrow} aria-hidden="true">→</span>}<span className={at > 0 ? styles.plainWord : undefined}>{part.stem}{part.ending && <mark>{part.ending}</mark>}</span>
      </Fragment>)}</td>;
      const formula = parts ? null : splitFormula(cell);
      // A rule written in Vietnamese ("Bỏ ます + る"): Vietnamese text with the Japanese in colour.
      if (!parts && !formula && /[A-Za-zÀ-ỹ]/.test(cell)) return <td key={index} lang="vi">{cell.split(/([぀-ヿ一-龯〜～]+)/).map((part, at) => at % 2 ? <mark key={at} lang="ja">{part}</mark> : part)}</td>;
      return <td key={index} lang="ja" className={styles.jp}>{parts ? parts[index - 1].map((part, at) => <span key={at}>{at > 0 && ' / '}{part.stem}{part.ending && <mark>{part.ending}</mark>}</span>)
        : formula ? <span>{formula.stem}<mark>{formula.ending}</mark></span> : cell}</td>;
    })}</tr>; })}</tbody>
  </table></div>;
  const patternPages = Math.max(1, Math.ceil(activeSection.items.length / PAGE));
  const patternPage = Math.min(sectionPage, patternPages - 1);
  const patternFrom = patternPage * PAGE;
  const pickSection = (id: string) => { speech.stop(); setSectionId(id); setSectionPage(0); };
  return <section className={styles.page} aria-labelledby="minna-grammar-title">
    <PageHead id="minna-grammar-title" title={t.grammar.title} meta={t.grammar.meta(entries.length, grammarSections.length)} intro={t.grammar.intro}
      aside={<><span className={styles.asideLabel}>{t.grammar.contents}</span><span className={styles.asideValue} lang="vi">{sectionName(activeSection.title)}</span><span className={styles.asideNote}>{t.reviewed}</span></>} />
    <AudioStatus speech={speech} locale={locale} />
    <div className={styles.workPanel}>
      {/* One compact toolbar: the search no longer fills the first screen before any grammar. */}
      <div role="search" className={styles.grammarBar} aria-labelledby="minna-grammar-search">
        <h2 id="minna-grammar-search" className="sr-only">{s.title}</h2>
        <div className={styles.grammarBarRow}>
          <label className={styles.field}>{s.label}
            <input type="search" name="minna-grammar-search" autoComplete="off" spellCheck={false} placeholder={s.placeholder} aria-describedby="minna-grammar-search-hint"
              value={filter.query} onChange={event => change({ query: event.target.value })} />
          </label>
          <label className={styles.field}>{s.type}
            <AppSelect aria-label={s.type} value={filter.sectionId} onValueChange={value => change({ sectionId: value })}>
              <option value="all">{s.allTypes}</option>
              {grammarSections.map(section => <option key={section.id} value={section.id}>{sectionName(section.title)} · {section.japanese}</option>)}
            </AppSelect>
          </label>
          <fieldset className={styles.radioPills} role="radiogroup">
            <legend>{s.level}</legend>
            <div className={styles.levelSegment}>
              {(['all', ...jlptLevels] as const).map(level => <label key={level} className={styles.segmentButton}>
                <input type="radio" name="minna-grammar-level" value={level} checked={filter.level === level} onChange={() => change({ level })} />
                {level === 'all' ? s.allLevels : level}
              </label>)}
            </div>
          </fieldset>
        </div>
        <p id="minna-grammar-search-hint" className={styles.stepHint}>{s.hint} {s.levelNote}</p>
      </div>
      {searching ? <section className={styles.stack} aria-labelledby="minna-grammar-results">
        <div className={styles.resultsHead}>
          <h2 id="minna-grammar-results">{s.results}</h2>
          <button type="button" className={styles.pill} onClick={clear}>{s.clear}</button>
        </div>
        <p className={styles.count} aria-live="polite">{s.count(results.length, entries.length)}</p>
        {!results.length ? <p className={styles.empty}>{deferred.level !== 'all' && !entries.some(entry => entry.level === deferred.level) ? s.emptyLevel(deferred.level) : s.empty}</p>
          : <ul className={styles.resultList}>
            {results.slice(0, shown).map(({ key, item, section, level }) => <li key={key} className={styles.pattern}>
              <div className={styles.patternHead}>
                <strong lang="ja" className={styles.jp}><PatternText text={item.pattern} /></strong><span lang="vi"><Marked text={item.meaning} /></span>
                <span className={styles.tags}>{level && <span className={styles.tag}>{level}</span>}<span className={styles.tag}>{t.lesson(item.lesson)}</span>{item.draft && <span className={styles.tag}>{t.grammar.draft}</span>}</span>
              </div>
              <p className={styles.resultType}>{s.typeLabel}: <span lang="vi">{sectionName(section.title)}</span> <span lang="ja" className={styles.jp}>{section.japanese}</span></p>
              {item.note && <p lang="vi" className={styles.patternNote}><Marked text={item.note} /></p>}
              {item.examples.map((example, exampleIndex) => <div key={example.japanese} className={styles.exampleRow}>
                <SpeakButton id={`grammar-search-${key}-${exampleIndex}`} text={example.japanese.split(' — ')[0]} label={`${t.listen} ${example.japanese}`} speech={speech} />
                <div><p lang="ja" className={styles.jp}>{example.japanese}</p><p lang="vi" className={styles.muted}>{example.vietnamese}</p></div>
              </div>)}
              <button type="button" className={styles.linkButton} onClick={() => openSection(section.id)}>{s.openSection}</button>
            </li>)}
          </ul>}
        {results.length > shown && <button type="button" className={styles.pill} onClick={() => setShown(count => count + PAGE)}>{s.more(results.length - shown)}</button>}
      </section> : <div className={styles.grammarLayout} ref={sectionHeading}>
        <nav aria-label={t.grammar.contents} className={styles.grammarNav}>
          <ul className={styles.contents}>{grammarSections.map(section => <li key={section.id}><button type="button" aria-pressed={section.id === activeSection.id} onClick={() => pickSection(section.id)}>
            <span lang="vi">{sectionName(section.title)}</span><span lang="ja" className={styles.jp}>{section.japanese}</span><small>{section.items.length}</small>
          </button></li>)}</ul>
        </nav>
        <div className={styles.stack}>
          {[activeSection].map(section => <section key={section.id} id={`grammar-${section.id}`} className={styles.grammarSection} aria-labelledby={`grammar-${section.id}-title`}>
            <h2 id={`grammar-${section.id}-title`} tabIndex={-1}><span lang="vi">{section.title}</span><span lang="ja" className={styles.jp}>{section.japanese}</span></h2>
            <RuleText text={section.intro} lang="vi" className={styles.muted} />
            {section.rules && <><p className={styles.label}>{t.grammar.howTo}</p><ul className={styles.rules}>{section.rules.map(rule => <li key={rule} lang="vi">{rule.split(/\s*｜\s*/).map((part, at) => <span key={at} className={styles.ruleStep}>{part}</span>)}</li>)}</ul></>}
            {group2RulePlace(section) === 'rules' && <SpecialGroup2Note forms={sectionGroup2Forms[section.id]} />}
            {section.conjugation && conjugationTable(section.conjugation)}
            {section.table && formTable(section.table, section.title)}
            {section.compares?.map((compare, compareIndex) => <div key={compare.title}>
              <p className={styles.label}>{compare.title}</p>
              {formTable(compare, compare.title)}
              {compare.note && <RuleText text={compare.note} lang="vi" className={styles.muted} />}
              {group2RulePlace(section) === compareIndex && <SpecialGroup2Note forms={sectionGroup2Forms[section.id]} />}
            </div>)}
            <p className={styles.label}>{t.grammar.patterns}</p>
            {section.items.slice(patternFrom, patternFrom + PAGE).map((item, offset) => { const itemIndex = patternFrom + offset; return <div key={item.pattern} className={styles.pattern}>
              <div className={styles.patternHead}><strong lang="ja" className={styles.jp}><PatternText text={item.pattern} /></strong><span lang="vi"><Marked text={item.meaning} /></span><span className={styles.tag}>{t.lesson(item.lesson)}</span>{item.draft && <span className={styles.tag}>{t.grammar.draft}</span>}</div>
              {item.note && <p lang="vi" className={styles.patternNote}><Marked text={item.note} /></p>}
              {item.examples.map((example, exampleIndex) => <div key={example.japanese} className={styles.exampleRow}>
                <SpeakButton id={`grammar-${section.id}-${itemIndex}-${exampleIndex}`} text={example.japanese.split(' — ')[0]} label={`${t.listen} ${example.japanese}`} speech={speech} />
                <div><p lang="ja" className={styles.jp}>{example.japanese}</p><p lang="vi" className={styles.muted}>{example.vietnamese}</p></div>
              </div>)}
            </div>; })}
            {patternPages > 1 && <div className={styles.listFoot}>
              <p className={styles.range}>{t.grammar.range(patternFrom + 1, Math.min(patternFrom + PAGE, section.items.length), section.items.length)}</p>
              <Pager page={patternPage} pages={patternPages} onChange={next => { speech.stop(); setSectionPage(next); }} labels={{ ...t.vocabulary, pages: t.grammar.pages }} />
            </div>}
            <GrammarSectionQuiz key={section.id} section={section} speech={speech} />
          </section>)}
          {/* The conjugator follows the content it supports instead of standing in front of it. */}
          <section className={styles.tool} aria-labelledby="minna-conjugator">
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
            {isSpecialGroup2(verb) && <SpecialGroup2Note forms={toGroup2Forms(baseForms)} />}
          </section>
        </div>
      </div>}
    </div>
    <p className={styles.footer}>{t.sourceNote}</p>
  </section>;
}
