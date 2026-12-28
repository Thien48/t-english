"use client";

import { useState } from "react";
import { Check, ArrowDown, ExternalLink, GitCompareArrows } from "lucide-react";
import comparisons from "./anthropic-comparisons.json";
import styles from "./guide.module.css";

export function AnthropicComparison({ id }: { id: string }) {
  const comparison = comparisons.find(item => item.id === id);
  const [selected, setSelected] = useState(0);
  if (!comparison) return null;
  const choice = comparison.choices[selected];
  const panelId = "ai-compare-panel-" + id;
  return (
    <section className={styles.comparisonCard} id="ai-compare" aria-labelledby={"ai-compare-title-" + id}>
      <p className={styles.kicker}><GitCompareArrows size={17} aria-hidden /> So sánh cách triển khai</p>
      <h3 id={"ai-compare-title-" + id}>{comparison.title}</h3>
      <p>{comparison.intro}</p>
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
        <p>{choice.principle}</p>
        <ol className={styles.comparisonFlow} aria-label="Sơ đồ vận hành">
          {choice.steps.map((step, i) => <li key={step}><span className={styles.comparisonStep}>{i+1}</span><span>{step}</span>{i < choice.steps.length-1 && <ArrowDown size={18} className={styles.comparisonArrow} aria-hidden />}</li>)}
        </ol>
        <div className={styles.deepScenario}><strong>Ví dụ thực tế</strong><p>{choice.example}</p></div>
        <div className={styles.comparisonFacts}>
          <div><strong>Khi nào nên dùng</strong><p>{choice.when}</p></div>
          <div><strong>Trade-off &amp; cách đo</strong><p>{choice.tradeoff}</p></div>
        </div>
        <a className={styles.textLink} href={choice.source} target="_blank" rel="noreferrer">{choice.sourceLabel} <ExternalLink size={15} aria-hidden /></a>
      </div>
      <div className={styles.comparisonTakeaway}><strong>Góc nhìn AI Engineer</strong><p>{comparison.takeaway}</p></div>
    </section>
  );
}
