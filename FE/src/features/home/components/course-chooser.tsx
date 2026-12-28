"use client";
import Link from "next/link";
import { ArrowRight, BookOpen, Languages, BrainCircuit } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { courseCopy } from "@/i18n/courses";
import { aiEngineeringPath } from "@/features/ai-engineering/routes";
import styles from "./course-chooser.module.css";
export function CourseChooser({ guest = false }: { guest?: boolean }) {
  const { locale } = useLocale(); const t = courseCopy[locale]; const base = guest ? "/guest" : "/home";
  return <section className={styles.chooser} lang={locale}><h1>{t.title}</h1><p>{t.hint}</p><div className={styles.grid}>
    <Link href={`${base}/english`} className={styles.card}><span className={styles.icon}><BookOpen aria-hidden="true" /></span><h2>{t.english}</h2><p>{t.englishHint}</p><strong>{t.start}<ArrowRight aria-hidden="true" size={18} /></strong></Link>
    <Link href={`${base}/japanese`} className={styles.card}><span className={styles.icon} lang="ja">あ</span><h2>{t.japanese}</h2><p>{t.japaneseHint}</p><strong>{t.start}<Languages aria-hidden="true" size={18} /></strong></Link>
    <Link href={aiEngineeringPath} className={styles.card}><span className={styles.icon}><BrainCircuit aria-hidden="true" /></span><h2>{t.ai}</h2><p>{t.aiHint}</p><strong>{t.start}<ArrowRight aria-hidden="true" size={18} /></strong></Link>
  </div></section>;
}
