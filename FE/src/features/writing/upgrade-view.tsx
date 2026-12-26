import type { Locale } from "@/i18n/messages";
import { writingFeedbackCopy } from "@/i18n/writing-feedback";
import type { FeedbackUpgrade, VocabularyNote } from "./feedback-contract";
import styles from "./writing-feedback.module.css";

export function UpgradeView({ locale, upgrade, vocabulary }: { locale: Locale; upgrade: FeedbackUpgrade | null; vocabulary: readonly VocabularyNote[] }) {
  const copy = writingFeedbackCopy[locale];
  return <>
    {upgrade && <section className={styles.detail} aria-label={copy.upgrade}>
      <h3>{copy.upgrade} · {upgrade.targetLevel}</h3><p lang="en" className={styles.reviewed}>{upgrade.text}</p>
      {upgrade.lessons.length > 0 && <><h4>{copy.lessons}</h4><ul>{upgrade.lessons.map((lesson, index) => <li key={index}><strong lang="en">{lesson.phrase}</strong> — {lesson.why}</li>)}</ul></>}
    </section>}
    {vocabulary.length > 0 && <section className={styles.detail} aria-label={copy.vocabulary}>
      <h3>{copy.vocabulary}</h3><ul>{vocabulary.map((note, index) => <li key={index}><strong lang="en">{note.word}</strong> → <span lang="en">{note.suggestion}</span>: {note.why}</li>)}</ul>
    </section>}
  </>;
}
