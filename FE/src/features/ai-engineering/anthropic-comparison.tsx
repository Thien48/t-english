"use client";

import { useState } from "react";
import { Check, ArrowDown, ExternalLink, GitCompareArrows } from "lucide-react";
import comparisons from "./anthropic-comparisons.json";
import styles from "./guide.module.css";
import { InlineTerms, ReadingRows, type Match } from "./technical-render";

export function AnthropicComparison({ id, terms = [] }: { id: string; terms?: Match[] }) {
  const comparison = comparisons.find(item => item.id === id);
  const [selected, setSelected] = useState(0);
  if (!comparison) return null;
  const choice = comparison.choices[selected];
  const panelId = "ai-compare-panel-" + id;
  return (
    <section className={styles.comparisonCard} id="ai-compare" aria-labelledby={"ai-compare-title-" + id}>
      <p className={styles.kicker}><GitCompareArrows size={17} aria-hidden /> So sánh cách triển khai</p>
      <h3 id={"ai-compare-title-" + id}>{comparison.title}</h3>
      <ReadingRows terms={terms} className={styles.prose} text={comparison.intro} />
      <div className={styles.comparisonButtons} role="group" aria-label="Chọn cách triển khai">
        {comparison.choices.map((item, i) => (
          <button key={item.label} type="button" aria-pressed={i === selected} aria-controls={panelId}
            onClick={() => setSelected(i)} className={styles.comparisonButton}>
            <span>{item.label}</span>{i === selected && <Check size={17} aria-hidden />}
          </button>
        ))}
      </div>
      <div key={choice.label} id={panelId} className={styles.comparisonPanel} aria-label={"Cách đang xem: " + choice.label}>
        <p className={styles.kicker}>{choice.tag}</p>
        <h4>{choice.heading}</h4>
        <ReadingRows terms={terms} className={styles.prose} text={choice.principle} />
        <ol className={styles.comparisonFlow} aria-label="Sơ đồ vận hành">
          {choice.steps.map((step, i) => <li key={step}><span className={styles.comparisonStep}>{i+1}</span><span><InlineTerms terms={terms} text={step} /></span>{i < choice.steps.length-1 && <ArrowDown size={18} className={styles.comparisonArrow} aria-hidden />}</li>)}
        </ol>
        <div className={styles.deepScenario}><strong>Ví dụ thực tế</strong><ReadingRows terms={terms} className={styles.prose} text={choice.example} /></div>
        <div className={styles.comparisonFacts}>
          <div><strong>Khi nào nên dùng</strong><ReadingRows terms={terms} className={styles.prose} text={choice.when} /></div>
          <div><strong>Trade-off &amp; cách đo</strong><ReadingRows terms={terms} className={styles.prose} text={choice.tradeoff} /></div>
        </div>
        <a className={styles.textLink} href={choice.source} target="_blank" rel="noreferrer">{choice.sourceLabel} <ExternalLink size={15} aria-hidden /></a>
      </div>
      <div className={styles.comparisonTakeaway}><strong>Góc nhìn AI Engineer</strong><ReadingRows terms={terms} className={styles.prose} text={comparison.takeaway} /></div>
    </section>
  );
}
