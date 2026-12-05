"use client";

import { Check, Lightbulb, Sparkles, X } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { Emphasis } from "@/components/emphasis";
import type { GrammarCopy } from "@/i18n/grammar";
import type { Bi, GrammarTheory } from "./theory/types";
import styles from "./theory-view.module.css";

/** One text: the first line is a sentence, any further lines are a short list (for example I → am). */
function Text({ text, lang }: { text: string; lang: "en" | "vi" }) {
  const [first, ...items] = text.split("\n");
  // Only the **…** marks and formulas are bold: guessing English words in Vietnamese also caught words like “ta” and “vui”.
  return <>
    <p lang={lang} className={styles.text}><Emphasis text={first} /></p>
    {items.length > 0 && <ul lang={lang} className={styles.list}>{items.map(item => <li key={item}><Emphasis text={item} /></li>)}</ul>}
  </>;
}

/**
 * CONTENT-015: the step-by-step theory, before practice. Vietnamese learners read Vietnamese with translated examples;
 * everyone else reads the English (the section has no Spanish or Japanese by the user's decision).
 */
export function TheoryView({ theory, vietnamese, t }: { theory: GrammarTheory; vietnamese: boolean; t: GrammarCopy }) {
  const lang = vietnamese ? "vi" : "en";
  const pick = (value: Bi) => value[lang];
  return <AppCard as="section" className={styles.theory} aria-labelledby="grammar-theory" lang={lang}>
    <h2 id="grammar-theory">{t.theory}</h2>
    <div className={styles.idea}>
      <h3><Lightbulb size={20} aria-hidden="true" />{t.idea}</h3>
      <Text text={pick(theory.idea)} lang={lang} />
    </div>
    <ol className={styles.steps}>
      {theory.steps.map((step, index) => <li key={step.title.en} className={styles.step}>
        <h3><span className={styles.number} aria-hidden="true">{index + 1}</span><span className={styles.srOnly}>{t.step(index + 1)}:</span>{" "}<span lang={lang}>{pick(step.title)}</span></h3>
        <Text text={pick(step.text)} lang={lang} />
        <ul className={styles.examples}>{step.examples.map(example => <li key={example.en}>
          {example.wrong
            ? <>
              <p className={styles.wrong}><X size={18} aria-hidden="true" /><span className={styles.tag}>{t.wrong}</span><s lang="en">{example.wrong}</s></p>
              <p className={styles.right}><Check size={18} aria-hidden="true" /><span className={styles.tag}>{t.right}</span><span lang="en"><Emphasis text={example.en} formula={false} /></span></p>
            </>
            : <p className={styles.sentence} lang="en"><Emphasis text={example.en} formula={false} /></p>}
          {vietnamese && <p lang="vi" className={styles.translation}>{example.vi}</p>}
        </li>)}</ul>
      </li>)}
    </ol>
    <div className={styles.tip}>
      <h3><Sparkles size={20} aria-hidden="true" />{t.tip}</h3>
      <Text text={pick(theory.tip)} lang={lang} />
    </div>
  </AppCard>;
}
