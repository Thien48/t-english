"use client";

import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowLeftRight, Copy, ExternalLink, Languages, X } from 'lucide-react';
import { AppCard } from '@/components/app-card';
import { AppSelect } from '@/components/app-select';
import { ApiError } from '@/lib/api-client';
import { useLocale } from '@/i18n/locale-provider';
import { japaneseTranslateCopy } from '@/i18n/japanese-translate';
import { enabledLevels, findWordForms, jlptLevels, type JlptLevel, type WordForms } from './japanese-forms';
import { MAX_TRANSLATE_CHARS, translateText, type TranslateDirection, type TranslationResult } from './translate-api';
import { AudioStatus, SpeakButton } from './minna-ui';
import { useJapaneseSpeech } from './use-japanese-speech';
import minna from './japanese-minna.module.css';
import styles from './japanese-translate.module.css';

type Copy = (typeof japaneseTranslateCopy)['vi'];
type State = { status: 'idle' } | { status: 'loading' } | { status: 'done'; result: TranslationResult } | { status: 'error'; message: string };

function errorMessage(error: unknown, t: Copy): string {
  if (error instanceof ApiError) {
    if (error.status === 429) return t.errors.limited;
    if (error.status === 400) return t.errors.invalid;
    return t.errors.unavailable;
  }
  return t.errors.network;
}

export function JapaneseTranslate() {
  const { locale } = useLocale();
  const t = japaneseTranslateCopy[locale];
  const speech = useJapaneseSpeech();
  const id = useId();
  const [direction, setDirection] = useState<TranslateDirection>('ja-vi');
  const [level, setLevel] = useState<JlptLevel>('N5');
  const [text, setText] = useState('');
  const [state, setState] = useState<State>({ status: 'idle' });
  const [submitted, setSubmitted] = useState<{ text: string; direction: TranslateDirection } | null>(null);
  const [copyStatus, setCopyStatus] = useState('');
  const composing = useRef(false);
  const pending = useRef<AbortController | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => () => pending.current?.abort(), []);

  const fromJapanese = direction === 'ja-vi';
  const from = fromJapanese ? t.japanese : t.vietnamese, to = fromJapanese ? t.vietnamese : t.japanese;
  const sourceLang = fromJapanese ? 'ja' : 'vi', targetLang = fromJapanese ? 'vi' : 'ja';
  const count = [...text].length;
  const tooLong = count > MAX_TRANSLATE_CHARS;
  const forms = useMemo(() => submitted?.direction === 'ja-vi' ? findWordForms(submitted.text, level) : [], [submitted, level]);

  function submit() {
    const value = text.trim();
    setCopyStatus('');
    if (!value) { setState({ status: 'error', message: t.errors.empty }); input.current?.focus(); return; }
    if (tooLong) { setState({ status: 'error', message: t.errors.tooLong(MAX_TRANSLATE_CHARS) }); input.current?.focus(); return; }
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    speech.stop();
    setSubmitted({ text: value, direction });
    setState({ status: 'loading' });
    translateText(value, direction, controller.signal).then(
      result => { if (!controller.signal.aborted) setState({ status: 'done', result }); },
      error => { if (!controller.signal.aborted) setState({ status: 'error', message: errorMessage(error, t) }); },
    );
  }
  function onSubmit(event: FormEvent) { event.preventDefault(); submit(); }
  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Never submit while an IME candidate is open: Enter there confirms the conversion.
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !composing.current && !event.nativeEvent.isComposing) { event.preventDefault(); submit(); }
  }
  function reset(next: TranslateDirection, nextText: string) {
    pending.current?.abort();
    speech.stop();
    setDirection(next); setText(nextText); setState({ status: 'idle' }); setSubmitted(null); setCopyStatus('');
  }
  // Like a phrasebook swap: the translation becomes the new source text.
  const swap = () => reset(fromJapanese ? 'vi-ja' : 'ja-vi', state.status === 'done' ? state.result.translation : text);
  const clear = () => { reset(direction, ''); input.current?.focus(); };
  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); setCopyStatus(t.copied); } catch { setCopyStatus(t.copyFailed); }
  }

  const result = state.status === 'done' ? state.result.translation : '';
  const formsNote = !submitted ? null
    : submitted.direction !== 'ja-vi' ? t.forms.notJapanese
      : !enabledLevels.has(level) ? t.forms.otherLevel(level)
        : forms.length === 0 ? t.forms.none : forms.length > 1 ? t.forms.homographs : null;

  return <section className={minna.page} aria-labelledby={`${id}-title`}>
    <h1 id={`${id}-title`}>{t.title}</h1>
    <p className={minna.intro}>{t.intro}</p>
    <AudioStatus speech={speech} locale={locale} />
    <form onSubmit={onSubmit} noValidate>
      <div className={styles.toolbar}>
        <p className={styles.direction} aria-live="polite"><Languages size={18} aria-hidden="true" /><span>{t.direction(from, to)}</span></p>
        <button type="button" className={`${minna.button} ${styles.swap}`} onClick={swap} aria-label={t.swap(from, to)} title={t.swap(from, to)}>
          <ArrowLeftRight size={18} aria-hidden="true" />
        </button>
        <label className={styles.level}><span>{t.level}</span>
          <AppSelect aria-label={t.level} value={level} onValueChange={value => setLevel(value as JlptLevel)}>
            {jlptLevels.map(item => <option key={item} value={item} disabled={!enabledLevels.has(item)}>{enabledLevels.has(item) ? item : t.levelLater(item)}</option>)}
          </AppSelect>
        </label>
      </div>
      <div className={styles.panes}>
        <AppCard as="div" className={styles.pane}>
          <label className={styles.paneLabel} htmlFor={`${id}-source`}>{t.source(from)}</label>
          <textarea id={`${id}-source`} ref={input} className={`${styles.textarea} ${sourceLang === 'ja' ? minna.jp : ''}`} lang={sourceLang} value={text}
            placeholder={t.placeholder[sourceLang]} spellCheck={false} autoComplete="off" rows={5}
            aria-describedby={`${id}-counter ${id}-hint${state.status === 'error' ? ` ${id}-error` : ''}`} aria-invalid={tooLong || undefined}
            onChange={event => setText(event.target.value)} onKeyDown={onKeyDown}
            onCompositionStart={() => { composing.current = true; }} onCompositionEnd={() => { composing.current = false; }} />
          <div className={styles.paneFooter}>
            <p id={`${id}-counter`} className={`${styles.counter} ${tooLong ? minna.error : ''}`}>{t.counter(count, MAX_TRANSLATE_CHARS)}</p>
            <div className={styles.actions}>
              {fromJapanese && text.trim() && <SpeakButton id="source" text={text} label={t.listenSource} speech={speech} />}
              {text && <button type="button" className={minna.button} onClick={clear}><X size={18} aria-hidden="true" />{t.clear}</button>}
              <button type="submit" className={`${minna.button} ${minna.primary}`} disabled={state.status === 'loading'} aria-describedby={`${id}-hint`}>
                {state.status === 'loading' ? t.translating : t.translate}
              </button>
            </div>
          </div>
          <p id={`${id}-hint`} className={styles.hint}>{t.shortcut}</p>
        </AppCard>
        <AppCard as="div" className={styles.pane} aria-labelledby={`${id}-result`}>
          <h2 id={`${id}-result`} className={styles.paneLabel}>{t.result} · {to}</h2>
          <div className={styles.result} aria-live="polite" aria-busy={state.status === 'loading'}>
            {state.status === 'done'
              ? <p lang={targetLang} className={targetLang === 'ja' ? minna.jp : undefined}>{result}</p>
              : state.status === 'error'
                ? <p id={`${id}-error`} role="alert" className={minna.error}>{state.message}</p>
                : <p className={minna.muted}>{state.status === 'loading' ? t.translating : t.resultEmpty}</p>}
          </div>
          {state.status === 'done' && <div className={styles.paneFooter}>
            <p className={styles.counter}>{t.machineNote}</p>
            <div className={styles.actions}>
              {!fromJapanese && <SpeakButton id="result" text={result} label={t.listenResult} speech={speech} />}
              <button type="button" className={minna.button} onClick={() => copy(result)}><Copy size={18} aria-hidden="true" />{t.copy}</button>
            </div>
          </div>}
          <p role="status" className={styles.hint}>{copyStatus}</p>
        </AppCard>
      </div>
    </form>
    <p className={styles.privacy}>{t.privacy} <a href="https://mymemory.translated.net/" target="_blank" rel="noreferrer">{t.providerLink}<ExternalLink size={14} aria-hidden="true" /></a></p>
    {submitted && <AppCard as="section" className={styles.forms} aria-labelledby={`${id}-forms`}>
      <h2 id={`${id}-forms`}>{t.forms.title}</h2>
      {formsNote && <p className={minna.muted}>{formsNote}</p>}
      {forms.map((entry, index) => <FormsTable key={`${entry.word.kanji}-${entry.word.kana}-${index}`} entry={entry} t={t} />)}
    </AppCard>}
  </section>;
}

/** Kanji with its reading below; the space keeps the two apart for screen readers. */
const Spelling = ({ value }: { value: { kana: string; kanji: string } }) => <>{value.kanji}{value.kanji !== value.kana && <>{' '}<span>{value.kana}</span></>}</>;

function FormsTable({ entry, t }: { entry: WordForms; t: Copy }) {
  const heading = useId();
  const kind = entry.kind === 'verb' ? t.forms.groups[entry.word.group] : t.forms.kinds[entry.word.kind];
  return <div className={styles.entry}>
    <h3 id={heading} className={styles.entryHead}>
      <span lang="ja" className={minna.jp}>{entry.word.kanji}</span>
      {entry.word.kanji !== entry.word.kana && <>{' '}<span lang="ja" className={`${minna.jp} ${styles.reading}`}>{entry.word.kana}</span></>}
    </h3>
    <p className={styles.entryMeta}><span lang="vi">{entry.word.meaning}</span> · {kind} · {t.forms.lesson(entry.word.lesson)}</p>
    <div className={minna.tableWrap} role="region" aria-labelledby={heading} tabIndex={0}>
      <table className={`${minna.table} ${styles.table}`}>
        {entry.kind === 'verb'
          ? <>
            <thead><tr><th scope="col">{t.forms.form}</th><th scope="col">{entry.word.kanji}</th></tr></thead>
            <tbody>{entry.forms.map(form => <tr key={form.key}>
              <th scope="row">{t.forms.verb[form.key]}</th>
              <td lang="ja" className={minna.jp}><Spelling value={form.value} /></td>
            </tr>)}</tbody>
          </>
          : <>
            <thead><tr><th scope="col">{t.forms.form}</th><th scope="col">{t.forms.plain}</th><th scope="col">{t.forms.polite}</th></tr></thead>
            <tbody>{entry.forms.map(form => <tr key={form.key}>
              <th scope="row">{t.forms.adjective[form.key]}</th>
              <td lang="ja" className={minna.jp}><Spelling value={form.plain} /></td>
              <td lang="ja" className={minna.jp}><Spelling value={form.polite} /></td>
            </tr>)}</tbody>
          </>}
      </table>
    </div>
  </div>;
}
