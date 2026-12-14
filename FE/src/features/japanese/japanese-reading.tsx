"use client";

import { useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { AppCard } from '@/components/app-card';
import { useLocale } from '@/i18n/locale-provider';
import { japaneseReadingCopy } from '@/i18n/japanese-reading';
import { KanjiFurigana } from './kanji-furigana';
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
  const right = questions.filter((question, index) => answers[index] === question.answer).length;
  const done = answered === questions.length;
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
    <section className={reading.lessons} aria-labelledby="minna-reading-lessons">
      {readingLevels.length > 1 && <div className={`${styles.segment} ${reading.levels}`} role="group" aria-label={t.level}>
        {readingLevels.map(value => <button key={value} type="button" className={styles.segmentButton} aria-pressed={value === level} onClick={() => pickLevel(value)}>{value}</button>)}
      </div>}
      <h2 id="minna-reading-lessons" className={styles.label}>{t.lessons}</h2>
      <div className={styles.lessonGrid} role="group" aria-labelledby="minna-reading-lessons">
        {levelLessons.map(value => <button key={value} type="button" className={styles.lessonChip} aria-pressed={value === lesson} aria-label={t.lesson(value)} onClick={() => open(value)}>{value}</button>)}
      </div>
    </section>

    <AppCard as="section" className={reading.passage} aria-labelledby="minna-reading-passage">
      <div className={reading.passageHead}>
        <h2 id="minna-reading-passage" ref={passageHeading} tabIndex={-1} lang="ja" className={`${reading.passageTitle} ${styles.jp}`}><KanjiFurigana text={passage.title} /></h2>
        <SpeakButton id={`reading-${passage.lesson}`} text={plainText(passage.text)} label={t.listen} speech={speech} />
      </div>
      <p lang="ja" className={`${reading.text} ${styles.jp}`}><KanjiFurigana text={passage.text} /></p>
      <AudioStatus speech={speech} locale={locale} />
      <button type="button" className={styles.button} aria-expanded={showTranslation} aria-controls="minna-reading-translation" onClick={() => setShowTranslation(value => !value)}>{showTranslation ? t.hideTranslation : t.showTranslation}</button>
      <div id="minna-reading-translation" hidden={!showTranslation} className={reading.translation}>
        <h3 className={styles.label}>{t.translation}</h3>
        <p lang="vi">{passage.translation}</p>
      </div>
    </AppCard>

    <section className={reading.questions} aria-labelledby="minna-reading-questions">
      <h2 id="minna-reading-questions" className={styles.label}>{t.questions}</h2>
      {questions.map((question, index) => {
        const chosen = answers[index];
        const isAnswered = chosen !== undefined;
        const correct = chosen === question.answer;
        const headingId = `minna-reading-q${index}`;
        return <AppCard key={`${passage.lesson}-${index}`} as="section" className={reading.question} aria-labelledby={headingId}>
          <h3 id={headingId} className={reading.questionTitle}><span className={styles.muted}>{t.question(index + 1, questions.length)}</span> <span lang="ja" className={styles.jp}><KanjiFurigana text={question.question} /></span></h3>
          <div className={styles.options} role="group" aria-labelledby={headingId}>
            {question.options.map((option, optionIndex) => {
              const isAnswer = optionIndex === question.answer, isChosen = optionIndex === chosen;
              const state = !isAnswered ? '' : isAnswer ? styles.optionCorrect : isChosen ? styles.optionWrong : styles.optionDim;
              return <button key={option} type="button" className={`${styles.option} ${state}`} disabled={isAnswered} aria-pressed={isAnswered ? isChosen : undefined} onClick={() => choose(index, optionIndex)}>
                <span className={styles.key} aria-hidden="true">{optionIndex + 1}</span>
                <span lang="ja" className={`${styles.optionText} ${styles.jp}`}><KanjiFurigana text={option} /></span>
                {isAnswered && isAnswer && <span className={styles.optionMark}><Check size={16} aria-hidden="true" />{t.answer}</span>}
                {isAnswered && isChosen && !isAnswer && <span className={styles.optionMark}><X size={16} aria-hidden="true" />{t.yourAnswer}</span>}
              </button>;
            })}
          </div>
          <div aria-live="polite">{isAnswered && <div className={styles.feedback}>
            <p className={`${styles.feedbackTitle} ${correct ? styles.feedbackCorrect : styles.feedbackWrong}`}>{correct ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}{correct ? t.correct : t.incorrect}</p>
            <p lang="vi">{question.explanation}</p>
          </div>}</div>
        </AppCard>;
      })}
      <div aria-live="polite">{done && <AppCard as="section" className={reading.result} aria-label={t.score(right, questions.length)}>
        <p className={reading.score}>{t.score(right, questions.length)}</p>
        <div className={styles.actionsRow}>
          <button type="button" className={styles.button} onClick={() => open(lesson)}>{t.retry}</button>
          {nextLesson !== undefined && <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => open(nextLesson)}>{t.next}</button>}
        </div>
      </AppCard>}</div>
    </section>
  </section>;
}
