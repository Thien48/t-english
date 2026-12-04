import { Emphasis } from "@/components/emphasis";
import { ruleLines } from "@/lib/rule-lines";
import styles from "./rule-text.module.css";

/** A grammar explanation as a short list (one idea per line, labels in bold, examples set apart) instead of one wall of text. */
export function RuleText({ text, lang, className }: { text: string; lang?: string; className?: string }) {
  const english = lang === "vi"; // English terms stand out inside a Vietnamese explanation
  const lines = ruleLines(text);
  if (lines.length === 1 && !lines[0].label && !lines[0].example) return <p lang={lang} className={[styles.single, className].filter(Boolean).join(" ")}><Emphasis text={text} english={english} /></p>;
  return <ul lang={lang} className={[styles.lines, className].filter(Boolean).join(" ")}>
    {lines.map((line, index) => <li key={index}>
      <span>{line.label && <strong className={styles.label}>{line.label}: </strong>}<Emphasis text={line.text} english={english} />{""}</span>
      {line.example && <span lang="en" className={styles.example}>{line.example}</span>}
    </li>)}
  </ul>;
}
