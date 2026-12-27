import type { Locale } from "@/i18n/messages";
import { writingFeedbackCopy } from "@/i18n/writing-feedback";
import type { FeedbackUpgrade, VocabularyNote } from "./feedback-contract";
import { ArrowRight } from "lucide-react";
import styles from "./writing-feedback.module.css";

export function UpgradeView({ locale, upgrade, vocabulary }: { locale: Locale; upgrade: FeedbackUpgrade | null; vocabulary: readonly VocabularyNote[] }) {
  const copy = writingFeedbackCopy[locale];
  return <>
    {upgrade && <section className={styles.section} aria-label={copy.upgrade}>
      <div className={styles.sectionHeading}><h4>{copy.upgrade}</h4><span className={styles.chip}>{upgrade.targetLevel}</span></div>
      <p lang="en" className={styles.source}>{upgrade.text}</p>
      {upgrade.lessons.length > 0 && <><h5>{copy.lessons}</h5><ul className={styles.learningRows}>{upgrade.lessons.map((lesson, index) => <li key={index}><strong lang="en">{lesson.phrase}</strong><span>{lesson.why}</span></li>)}</ul></>}
    </section>}
    {vocabulary.length > 0 && <section className={styles.section} aria-label={copy.vocabulary}>
      <h4>{copy.vocabulary}</h4><ul className={styles.learningRows}>{vocabulary.map((note, index) => <li key={index}><span className={styles.vocabularyPair}><span lang="en">{note.word}</span><ArrowRight aria-hidden="true" size={17} /><strong lang="en">{note.suggestion}</strong></span><span>{note.why}</span></li>)}</ul>
    </section>}
  </>;
}
