"use client";

import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Gamepad2, Search, X } from 'lucide-react';
import { AppCard } from '@/components/app-card';
import { japaneseGameCopy } from '@/i18n/japanese-game';
import { useLocale } from '@/i18n/locale-provider';
import { japaneseRikiCopy } from '@/i18n/japanese-riki';
import { ComprehensionQuestions, LessonPicker } from './comprehension-ui';
import { KanjiFurigana } from './kanji-furigana';
import { KanjiSheet } from './kanji-sheet';
import { kanjiSheets } from './kanji-sheets';
import sheetStyles from './kanji-sheet.module.css';
import { ReadingPassageText, splitTurns, startsItem } from './reading-passage-text';
import sentenceData from './data/riki-reading-sentences.json';
import type { ReadingSentence } from './reading-passage-text';
import { plainText } from './minna-reading';
import { AudioStatus, PageHead, SpeakButton, type Speech } from './minna-ui';
import { choiceQuestions, exercisesOf, grammarOf, kanjiOf, openQuestions, passageOf, rikiGrammar, rikiLessons, rikiLessonTitles, rikiPassages, rikiTests, rikiWords, wordsOf, type RikiExercise, type RikiExerciseGroup, type RikiKanjiSet, type RikiPassage, type RikiTest } from './riki-n5';
import { matchesRikiWord } from './riki-search';
import { useJapaneseSpeech } from './use-japanese-speech';
import styles from './japanese-minna.module.css';
import reading from './japanese-reading.module.css';
import riki from './japanese-riki.module.css';

type Part = 'vocabulary' | 'kanji' | 'grammar' | 'reading' | 'exercises' | 'tests';
type Copy = (typeof japaneseRikiCopy)['vi'];
const PARTS: Part[] = ['vocabulary', 'kanji', 'grammar', 'reading', 'exercises', 'tests'];
const LEVELS = ['N5'] as const;
const JapaneseTypingGame = lazy(() => import('./japanese-typing-game'));
const sheetByCharacter = new Map(kanjiSheets.map(sheet => [sheet.character, sheet]));

/** JPN-018: the Riki N5 course by lesson, with vocabulary, kanji, grammar and reading parts. */
export function JapaneseRiki() {
  const { locale } = useLocale();
  const t = japaneseRikiCopy[locale];
  const speech = useJapaneseSpeech();
  const [lesson, setLesson] = useState(rikiLessons[0]);
  const [part, setPart] = useState<Part>('vocabulary');
  const [query, setQuery] = useState('');
  const searchInput = useRef<HTMLInputElement>(null);
  const lessonHeading = useRef<HTMLHeadingElement>(null);
  const words = wordsOf(lesson), points = grammarOf(lesson), passage = passageOf(lesson), exercises = exercisesOf(lesson), kanjiSets = kanjiOf(lesson);
  const counts: Record<Part, number> = { vocabulary: words.length, kanji: kanjiSets.reduce((sum, set) => sum + set.words.length, 0), grammar: points.length, reading: passage ? 1 : 0, exercises: exercises.reduce((sum, set) => sum + questionCount(set), 0), tests: rikiTests.length };
  const nextLesson = rikiLessons[rikiLessons.indexOf(lesson) + 1];
  const pointTotal = rikiGrammar.reduce((sum, item) => sum + item.points.length, 0);
  const searching = query.trim() !== '';
  const visibleWords = words.map((word, index) => ({ word, index }))
    .filter(({ word }) => !searching || matchesRikiWord(word, query));

  function open(value: number) {
    speech.stop();
    setLesson(value);
    setQuery('');
    requestAnimationFrame(() => lessonHeading.current?.focus());
  }
  function pick(value: Part) { speech.stop(); setPart(value); setQuery(''); }
  function updateQuery(value: string) {
    speech.stop();
    setQuery(value);
  }
  function clearSearch() {
    updateQuery('');
    searchInput.current?.focus();
  }

  return <section className={`${styles.page} ${styles.narrow}`} aria-labelledby="riki-n5-title">
    <PageHead id="riki-n5-title" title={t.title} meta={t.meta(rikiWords.length, pointTotal, rikiPassages.length)} intro={t.intro}
      aside={<><span className={styles.asideLabel}>{t.lesson(lesson)}</span><span className={styles.asideValue} lang="vi">{rikiLessonTitles.get(lesson)}</span></>} />
    <LessonPicker id="riki-n5-lessons" levels={LEVELS} level="N5" onLevel={() => undefined} lessons={rikiLessons} lesson={lesson} onLesson={open} copy={t} />

    <h2 id="riki-n5-lesson" ref={lessonHeading} tabIndex={-1} className={riki.lessonTitle}>
      <span>{t.lesson(lesson)}</span> <span lang="vi">{rikiLessonTitles.get(lesson)}</span>
    </h2>
    <div className={styles.segment} role="group" aria-label={t.parts}>
      {PARTS.map(value => <button key={value} type="button" className={styles.segmentButton} aria-pressed={value === part} onClick={() => pick(value)}>
        {t[value]}{value !== 'reading' && <small>{counts[value]}</small>}
      </button>)}
    </div>
    <AudioStatus speech={speech} locale={locale} />

    {part === 'vocabulary' && <div role="search" aria-label={t.search} className={riki.search}>
      <label htmlFor="riki-search" className={riki.searchLabel}>{t.search}</label>
      <div className={riki.searchField}>
        <Search size={18} aria-hidden="true" />
        <input ref={searchInput} id="riki-search" type="search" autoComplete="off" spellCheck={false} placeholder={t.searchPlaceholder} value={query}
          onChange={event => updateQuery(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Escape' && query && !event.nativeEvent.isComposing) {
              event.preventDefault();
              clearSearch();
            }
          }} />
        {query && <button type="button" aria-label={t.clearSearch} title={t.clearSearch} onClick={clearSearch}><X size={18} aria-hidden="true" /></button>}
      </div>
      <p role="status" className={riki.searchStatus}>{searching && (visibleWords.length ? t.searchCount(visibleWords.length) : t.searchEmpty)}</p>
    </div>}

    {part === 'vocabulary' && <ul className={styles.rows} aria-label={`${t.vocabulary} · ${t.lesson(lesson)}`}>
      {visibleWords.map(({ word, index }) => <li key={`${lesson}-${index}`}>
        <article className={styles.row}>
          <div className={styles.rowTerm}>
            <h3 lang="ja" className={`${styles.wordMain} ${styles.jp}`}>{word.kanji ?? word.kana}</h3>
            {word.kanji && <p lang="ja" className={`${styles.reading} ${styles.jp}`}>{word.kana}</p>}
          </div>
          <div className={styles.rowSpeak}><SpeakButton id={`riki-word-${lesson}-${index}`} text={word.kana} label={`${t.listen} ${word.kanji ?? word.kana}`} speech={speech} /></div>
          <div className={styles.rowMeaning}><p lang="vi" className={styles.meaning}>{word.meaning}</p></div>
        </article>
      </li>)}
    </ul>}

    {part === 'kanji' && <RikiKanji key={lesson} lesson={lesson} sets={kanjiSets} t={t} speech={speech} />}

    {part === 'grammar' && <AppCard as="section" className={riki.grammar} aria-label={`${t.grammar} · ${t.lesson(lesson)}`}>
      {points.map((point, index) => <article key={`${lesson}-${index}`} className={styles.pattern}>
        <h3 className={`${styles.patternHead}`}><strong lang="ja" className={styles.jp}><KanjiFurigana text={point.pattern} /></strong><span lang="vi">{point.meaning}</span></h3>
        {point.notes.length > 0 && <ul className={riki.notes} aria-label={t.notes}>{point.notes.map(note => <li key={note} lang="vi"><KanjiFurigana text={note} /></li>)}</ul>}
        {point.examples.map((example, exampleIndex) => <div key={example.japanese} className={styles.exampleRow}>
          <SpeakButton id={`riki-grammar-${lesson}-${index}-${exampleIndex}`} text={plainText(example.japanese).replace(/[AB][:：]/g, '')} label={`${t.listen} ${plainText(example.japanese)}`} speech={speech} />
          <div><p lang="ja" className={`${styles.jp} ${riki.example}`}><KanjiFurigana text={splitTurns(example.japanese)} /></p><p lang="vi" className={`${styles.muted} ${riki.example}`}>{splitTurns(example.vietnamese)}</p></div>
        </div>)}
      </article>)}
    </AppCard>}

    {part === 'reading' && (passage
      ? <RikiReading key={lesson} passage={passage} t={t} speech={speech} onNext={nextLesson === undefined ? undefined : () => open(nextLesson)} />
      : <p className={styles.empty}>{t.noPassage}</p>)}

    {part === 'exercises' && (exercises.length > 0
      ? <RikiExercises key={lesson} lesson={lesson} sets={exercises} t={t} speech={speech} onNext={nextLesson === undefined ? undefined : () => open(nextLesson)} />
      : <p className={styles.empty}>{t.noExercises}</p>)}

    {part === 'tests' && <RikiTests lesson={lesson} t={t} speech={speech} />}
  </section>;
}

/** The lesson's kanji as the same study tiles as the Kanji catalog, then the words Riki drills them with. */
function RikiKanji({ lesson, sets, t, speech }: { lesson: number; sets: RikiKanjiSet[]; t: Copy; speech: ReturnType<typeof useJapaneseSpeech> }) {
  const { locale } = useLocale();
  const [selected, setSelected] = useState<string[]>([]);
  const [playing, setPlaying] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  useEffect(() => {
    if (!playing && restoreFocus.current) { trigger.current?.focus(); restoreFocus.current = false; }
  }, [playing]);
  const sheets = sets.flatMap(set => set.kanji).flatMap(char => sheetByCharacter.get(char) ?? []);
  const toggle = (id: string) => setSelected(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]);
  const practice = selected.length > 0 ? selected : sheets.map(sheet => sheet.id);
  if (playing) return <Suspense fallback={<p role="status">…</p>}><JapaneseTypingGame selected={practice} onExit={() => setPlaying(false)} /></Suspense>;

  return <>
    {practice.length > 0 && <button ref={trigger} type="button" className={`${styles.button} ${riki.play}`} onClick={() => { speech.stop(); restoreFocus.current = true; setPlaying(true); }}>
      <Gamepad2 size={18} aria-hidden="true" />{japaneseGameCopy[locale].open} · {practice.length}
    </button>}
    {sets.map(set => <section key={set.range} aria-label={`${t.kanji} · ${t.kanjiRange(set.range)}`}>
      <h3 className={styles.label}>{t.kanjiRange(set.range)}</h3>
      {set.kanji.length > 0 && <div className={`${sheetStyles.list} ${riki.kanjiList}`} role="group" aria-label={t.lessonKanji}>
        {set.kanji.map(char => {
          const sheet = sheetByCharacter.get(char);
          if (sheet) return <KanjiSheet key={char} sheet={sheet} locale={locale} selected={selected.includes(sheet.id)} onToggle={() => toggle(sheet.id)} speech={speech} audioError={Boolean(speech.error)} />;
          // Kanji outside the app's catalog have no full sheet yet: show what Riki gives for the character itself.
          const own = set.words.find(word => word.word === char);
          return <AppCard key={char} as="article" className={`${sheetStyles.tile} ${riki.plainTile}`} data-kanji-plain={char}>
            <h4 className={sheetStyles.tileTitle}><span lang="ja" className={sheetStyles.tileKanji}>{char}</span>{own && <span className={sheetStyles.hanViet}>{own.hanViet}</span>}</h4>
            {own && <p className={sheetStyles.tileMeaning} lang="vi">{own.meaning}</p>}
          </AppCard>;
        })}
      </div>}
      <ul className={styles.rows}>
        {set.words.map((word, index) => <li key={`${word.word}-${word.reading}-${index}`}>
          <article className={styles.row}>
            <div className={styles.rowTerm}>
              <h4 lang="ja" className={`${styles.wordMain} ${styles.jp}`}>{word.word}</h4>
              <p lang="ja" className={`${styles.reading} ${styles.jp}`}>{word.reading}</p>
            </div>
            <div className={styles.rowSpeak}><SpeakButton id={`riki-kanji-${lesson}-${set.range}-${index}`} text={word.reading} label={`${t.listen} ${word.word}`} speech={speech} /></div>
            <div className={styles.rowMeaning}>
              <p lang="vi" className={styles.meaning}>{word.meaning}</p>
              <p className={styles.muted}>{t.hanViet}: <span lang="vi">{word.hanViet}</span></p>
            </div>
          </article>
        </li>)}
      </ul>
    </section>)}
  </>;
}

function RikiReading({ passage, t, speech, onNext }: { passage: RikiPassage; t: Copy; speech: Speech; onNext?: () => void }) {
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [showTranslation, setShowTranslation] = useState(false);
  const [revealed, setRevealed] = useState<number[]>([]);
  const choices = choiceQuestions(passage.questions), open = openQuestions(passage.questions);
  const choose = (index: number, option: number) => setAnswers(current => {
    if (current[index] !== undefined) return current;
    const next = current.slice(); next[index] = option; return next;
  });
  const toggle = (index: number) => setRevealed(current => current.includes(index) ? current.filter(value => value !== index) : [...current, index]);
  const translationId = `riki-reading-translation-${passage.lesson}`;

  return <>
    <AppCard as="section" className={reading.passage} aria-labelledby="riki-reading-passage">
      <div className={reading.passageHead}>
        <h3 id="riki-reading-passage" lang="ja" className={`${reading.passageTitle} ${styles.jp}`}><KanjiFurigana text={passage.title} /></h3>
        <SpeakButton id={`riki-reading-${passage.lesson}`} text={plainText(passage.text)} label={t.listen} speech={speech} />
      </div>
      {passage.focus.length > 0 && <p className={styles.muted}><span>{t.focus}: </span><span lang="ja" className={styles.jp}>{passage.focus.join('・')}</span></p>}
      <ReadingPassageText key={passage.lesson} text={passage.text} sentences={(sentenceData as Record<string, ReadingSentence[]>)[passage.lesson]} />
      <button type="button" className={styles.button} aria-expanded={showTranslation} aria-controls={translationId} onClick={() => setShowTranslation(value => !value)}>{showTranslation ? t.hideTranslation : t.showTranslation}</button>
      <div id={translationId} hidden={!showTranslation} className={reading.translation}>
        <h4 className={styles.label}>{t.translation} · {t.translationNote}</h4>
        {passage.translation.split('\n').map((paragraph, index) => <p key={index} lang="vi" className={startsItem(paragraph) ? reading.itemStart : undefined}>{paragraph}</p>)}
      </div>
    </AppCard>

    {choices.length > 0 && <ComprehensionQuestions id="riki-reading" lesson={passage.lesson} questions={choices} answers={answers} onChoose={choose}
      onRetry={() => setAnswers([])} onNext={onNext} copy={t}
      reviewKey={index => `japanese:riki-reading-${passage.lesson}:q${index + 1}`} />}

    {open.length > 0 && <section className={reading.questions} aria-labelledby="riki-reading-open">
      <h2 id="riki-reading-open" className={styles.label}>{t.openQuestions}</h2>
      {open.map((question, index) => {
        const shown = revealed.includes(index), answerId = `riki-open-${passage.lesson}-${index}`;
        return <AppCard key={`${passage.lesson}-${index}`} as="section" className={reading.question} aria-labelledby={`${answerId}-q`}>
          <h3 id={`${answerId}-q`} className={reading.questionTitle}><span className={styles.muted}>{t.question(index + 1, open.length)}</span> <span lang="ja" className={styles.jp}><KanjiFurigana text={question.question} /></span></h3>
          <button type="button" className={styles.button} aria-expanded={shown} aria-controls={answerId} onClick={() => toggle(index)}>{shown ? t.hideAnswer : t.showAnswer}</button>
          <p id={answerId} hidden={!shown} lang="ja" className={`${riki.answer} ${styles.jp}`}><KanjiFurigana text={question.answer} /></p>
        </AppCard>;
      })}
    </section>}

    {choices.length === 0 && open.length === 0 && <p className={styles.empty}>{t.noQuestions}</p>}
  </>;
}

const questionCount = (set: { groups: RikiExerciseGroup[] }) => set.groups.reduce((sum, group) => sum + group.questions.length, 0);

/** The lesson's Riki exercise sets (vocabulary, kanji, listening, homework); one set at a time, each item answered once. */
function RikiExercises({ lesson, sets, t, speech, onNext }: { lesson: number; sets: RikiExercise[]; t: Copy; speech: Speech; onNext?: () => void }) {
  const [kind, setKind] = useState(sets[0].kind);
  const set = sets.find(item => item.kind === kind) ?? sets[0];
  function pick(value: RikiExercise['kind']) { speech.stop(); setKind(value); }
  return <>
    <div className={styles.segment} role="group" aria-label={t.exerciseSets}>
      {sets.map(item => <button key={item.kind} type="button" className={styles.segmentButton} aria-pressed={item.kind === set.kind} onClick={() => pick(item.kind)}>
        {t.kinds[item.kind]}<small>{questionCount(item)}</small>
      </button>)}
    </div>
    <p className={styles.muted}>{t.exerciseSource}</p>
    <RikiQuestionSet key={set.kind} id={`riki-ex-${lesson}-${set.kind}`} groups={set.groups} t={t} speech={speech} onNext={onNext} />
  </>;
}

const testLabel = (test: RikiTest, t: Copy) => test.lessons ? `${t.testKinds[test.kind]} · ${t.testLessons(test.lessons[0], test.lessons[1])}` : t.testKinds[test.kind];

/** The Riki ability tests (not tied to one lesson); the first test covering the open lesson is picked first. */
function RikiTests({ lesson, t, speech }: { lesson: number; t: Copy; speech: Speech }) {
  const covering = rikiTests.find(test => test.lessons && test.lessons[0] <= lesson && lesson <= test.lessons[1]);
  const [id, setId] = useState((covering ?? rikiTests[0]).id);
  const test = rikiTests.find(item => item.id === id) ?? rikiTests[0];
  return <>
    <h3 id="riki-tests" className={styles.label}>{t.testList}</h3>
    <div className={riki.tests} role="group" aria-labelledby="riki-tests">
      {rikiTests.map(item => <button key={item.id} type="button" className={styles.segmentButton} aria-pressed={item.id === test.id} onClick={() => { speech.stop(); setId(item.id); }}>
        {testLabel(item, t)}<small>{questionCount(item)}</small>
      </button>)}
    </div>
    <p className={styles.muted}>{t.testSource}</p>
    <RikiQuestionSet key={test.id} id={`riki-test-${test.id}`} groups={test.groups} t={t} speech={speech} />
  </>;
}

/** Answer-once items of one exercise set or test; each part's instruction shows ahead of its first item. */
function RikiQuestionSet({ id, groups, t, speech, onNext }: { id: string; groups: RikiExerciseGroup[]; t: Copy; speech: Speech; onNext?: () => void }) {
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  // Explanations and option notes Riki did not provide are marked `ai`; the shared feedback labels them.
  const questions = groups.flatMap(group => group.questions);
  // Index of each part's first item, so its instruction is shown once ahead of that item.
  const starts = new Map<number, string>();
  groups.reduce((index, group) => { if (group.instruction) starts.set(index, group.instruction); return index + group.questions.length; }, 0);
  const choose = (index: number, option: number) => setAnswers(current => {
    if (current[index] !== undefined) return current;
    const next = current.slice(); next[index] = option; return next;
  });
  return <ComprehensionQuestions id={id} lesson={id} questions={questions} answers={answers} onChoose={choose}
    onRetry={() => setAnswers([])} onNext={onNext} copy={t}
    before={index => starts.has(index) && <div className={riki.instruction}>
      {starts.get(index)!.split('\n').map((line, lineIndex) => <p key={lineIndex} lang={/[\u3040-\u30ff\u3400-\u9fff]/.test(line) && !/[à-ỹ]/i.test(line) ? 'ja' : 'vi'}><KanjiFurigana text={line} /></p>)}
    </div>}
    extra={(index, answered) => {
      const listen = questions[index].listen;
      if (!listen) return null;
      return <>
        <div className={riki.listen}>
          <SpeakButton id={`${id}-${index}`} text={plainText(listen)} label={t.listenQuestion(index + 1)} speech={speech} />
          <span aria-hidden="true">{t.listen}</span>
        </div>
        {answered && <div className={riki.transcript}>
          <p className={styles.label}>{t.transcript}</p>
          {listen.split('\n').map((line, lineIndex) => <p key={lineIndex} lang="ja" className={styles.jp}><KanjiFurigana text={line} /></p>)}
        </div>}
      </>;
    }} />;
}
