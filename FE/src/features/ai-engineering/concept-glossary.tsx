import Link from "next/link";
import { BookOpen, ArrowRight } from "lucide-react";
import { GlossaryNote, type Concept } from "./concept-note";
import glossaries from "./concept-glossary.json";
import styles from "./concept-note.module.css";
import { guideHref } from "./routes";

const concepts: Record<string, Concept[]> = glossaries;
export const harnessPolicyHref = guideHref("G8", 1) + "#ai-stop-policy";
import { stopConcepts } from "./stop-concepts";

export function ConceptGlossary({ moduleId, topic }: {moduleId: string; topic: number}) {
  const core = concepts[`${moduleId}/${topic}`] ?? [];
  const isAgentLoop = moduleId === "G4" && topic === 1;
  const isHarness = moduleId === "G8" && topic === 1;
  return <section className={styles.glossary} aria-label="Thuật ngữ trọng tâm">
    <div className={styles.glossaryHeading}><BookOpen size={18} aria-hidden /> Thuật ngữ trọng tâm</div>
    <p className={styles.glossaryHint}>Rê chuột để xem nhanh hoặc nhấn để giữ mở. Trên điện thoại, chạm vào thuật ngữ.</p>
    <div className={styles.chips}>{[...core,...(isAgentLoop || isHarness ? stopConcepts : [])].map(concept => <GlossaryNote key={concept.term} concept={concept} />)}</div>
    {isAgentLoop && <Link className={styles.related} href={harnessPolicyHref}>Học sâu về điều kiện dừng trong Harness (H01) <ArrowRight size={16} aria-hidden /></Link>}
    {isHarness && <a className={styles.related} href="#ai-stop-policy">Xem từng bước và mô phỏng stop policy <ArrowRight size={16} aria-hidden /></a>}
  </section>;
}
export function DiagramStopNotes({ harness = false }: { harness?: boolean }) {
  return <section className={styles.glossary} aria-label="Giải thích điều kiện dừng trên sơ đồ">
    <div className={styles.glossaryHeading}><BookOpen size={18} aria-hidden /> Controller · điều kiện dừng của Harness</div>
    <p className={styles.glossaryHint}>Hai tên trong nút Controller của sơ đồ được giải thích ở đây. Rê chuột hoặc nhấn vào từng nút giải thích.</p>
    <div className={styles.chips}>{stopConcepts.map(concept => <GlossaryNote key={concept.term} concept={concept} />)}</div>
    {harness ? <a className={styles.related} href="#ai-stop-policy">Mở bài Stop policy <ArrowRight size={16} aria-hidden /></a> : <Link className={styles.related} href={harnessPolicyHref}>Đi tới bài Harness (H01) <ArrowRight size={16} aria-hidden /></Link>}
  </section>;
}
