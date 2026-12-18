"use client";

import { useRef, useState } from 'react';
import { AppCard } from '@/components/app-card';
import { useLocale } from '@/i18n/locale-provider';
import { japaneseReadingCopy } from '@/i18n/japanese-reading';
import { KanjiFurigana } from './kanji-furigana';
import { ReadingPassageText } from './reading-passage-text';
import sentenceData from './data/minna-reading-sentences.json';
import type { ReadingSentence } from './reading-passage-text';
import { ComprehensionQuestions, LessonPicker } from './comprehension-ui';
import { arrangeOptions, levelOf, plainText, readingLessons, readingLevels, readingPassages, type ReadingLevel } from './minna-reading';
import { AudioStatus, PageHead, SpeakButton } from './minna-ui';
import { useJapaneseSpeech } from './use-japanese-speech';
import styles from './japanese-minna.module.css';
import reading from './japanese-reading.module.css';

/** JPN-016: one short Minna-level passage per lesson with furigana, an optional translation and three questions. */
export function JapaneseReading() {
  const { locale } = useLocale();
  const t = japaneseReadingCopy[locale];
  const speech = useJapaneseSpeech();
  const [level, setLevel] = useState<ReadingLevel>(readingLevels[0]);
  const [lesson, setLesson] = useState(readingLessons[0]);
  const levelLessons = readingLessons.filter(value => levelOf(value) === level);
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [showTranslation, setShowTranslation] = useState(false);
  const passageHeading = useRef<HTMLHeadingElement>(null);
  const passage = readingPassages.find(item => item.lesson === lesson)!;
  const questions = passage.questions.map((question, index) => ({ ...question, ...arrangeOptions(question, passage.lesson, index) }));
  const answered = answers.filter(answer => answer !== undefined).length;
  const nextLesson = levelLessons[levelLessons.indexOf(lesson) + 1];

  function open(value: number) {
    speech.stop();
    setLesson(value); setAnswers([]); setShowTranslation(false);
    requestAnimationFrame(() => passageHeading.current?.focus());
  }
  function pickLevel(value: ReadingLevel) {
    if (value === level) return;
    speech.stop();
    setLevel(value); setLesson(readingLessons.find(item => levelOf(item) === value)!); setAnswers([]); setShowTranslation(false);
  }
  function choose(index: number, option: number) {
    if (answers[index] !== undefined) return;
    setAnswers(current => { const next = current.slice(); next[index] = option; return next; });
  }

  return <section className={`${styles.page} ${styles.narrow}`} aria-labelledby="minna-reading-title">
    <PageHead id="minna-reading-title" level={level} title={t.title} meta={t.meta(levelLessons.length)} intro={t.intro}
      aside={<><span className={styles.asideLabel}>{t.lesson(lesson)}</span><span className={styles.asideValue} aria-live="polite">{t.progress(answered, questions.length)}</span><span className={styles.asideNote}>{t.aiNote}</span></>} />
    <LessonPicker id="minna-reading-lessons" levels={readingLevels} level={level} onLevel={pickLevel} lessons={levelLessons} lesson={lesson} onLesson={open} copy={t} />

    <AppCard as="section" className={reading.passage} aria-labelledby="minna-reading-passage">
      <div className={reading.passageHead}>
        <h2 id="minna-reading-passage" ref={passageHeading} tabIndex={-1} lang="ja" className={`${reading.passageTitle} ${styles.jp}`}><KanjiFurigana text={passage.title} /></h2>
        <SpeakButton id={`reading-${passage.lesson}`} text={plainText(passage.text)} label={t.listen} speech={speech} />
      </div>
      <ReadingPassageText key={passage.lesson} text={passage.text} sentences={(sentenceData as Record<string, ReadingSentence[]>)[passage.lesson]} />
      <AudioStatus speech={speech} locale={locale} />
      <button type="button" className={styles.button} aria-expanded={showTranslation} aria-controls="minna-reading-translation" onClick={() => setShowTranslation(value => !value)}>{showTranslation ? t.hideTranslation : t.showTranslation}</button>
      <div id="minna-reading-translation" hidden={!showTranslation} className={reading.translation}>
        <h3 className={styles.label}>{t.translation}</h3>
        <p lang="vi">{passage.translation}</p>
      </div>
    </AppCard>

    <ComprehensionQuestions id="minna-reading" lesson={passage.lesson} questions={questions} answers={answers} onChoose={choose}
      onRetry={() => open(lesson)} onNext={nextLesson === undefined ? undefined : () => open(nextLesson)} copy={t}
      reviewKey={index => `japanese:minna-reading-${passage.lesson}:q${index + 1}`} />
  </section>;
}
