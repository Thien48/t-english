import { ChevronDown } from 'lucide-react';
import { RuleText } from '@/components/rule-text';
import { isSpecialGroup2, specialGroup2, specialGroup2Note, toGroup2Forms, type Group2Form, type QuizQuestion } from './minna-content';
import styles from './japanese-minna.module.css';

/**
 * The "Nhóm II đặc biệt" reminder behind a button, for every place that applies the group II rule. The
 * mnemonic comes from the note in the Thể ます section, where it stays open next to the ten verbs. `forms` are the forms
 * shown at that place, so the rule and the look-alike verbs use what the learner is conjugating there.
 */
export function SpecialGroup2Note({ forms }: { forms: readonly Group2Form[] }) {
  return <details className={styles.groupNote}>
    <summary className={styles.button} lang="vi">{specialGroup2.title}<ChevronDown size={16} aria-hidden="true" /></summary>
    <RuleText text={specialGroup2Note(forms)} lang="vi" className={styles.muted} />
  </details>;
}

/** The reminder after answering a conjugation question, for the form that was asked. */
export function QuestionGroup2Note({ question: { prompt } }: { question: QuizQuestion }) {
  if (prompt.type !== 'conjugate' || !isSpecialGroup2({ kana: prompt.reading ?? prompt.word, group: prompt.group })) return null;
  const forms = toGroup2Forms([prompt.form]);
  return forms.length ? <SpecialGroup2Note forms={forms} /> : null;
}
