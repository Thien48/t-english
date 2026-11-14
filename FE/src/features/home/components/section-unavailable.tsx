"use client";

import Link from "next/link";
import { Construction } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import styles from "./section-unavailable.module.css";
import type { learningSections } from "../navigation";

type LabelKey = (typeof learningSections)[number]["labelKey"];

// Shown for direct visits to sections that are hidden from navigation (available:false).
export function SectionUnavailable({ labelKey }: { labelKey: LabelKey }) {
  const { t, locale } = useLocale();
  return <section className="section-placeholder" lang={locale}>
    <Construction aria-hidden="true" />
    <p className="eyebrow">{t[labelKey]}</p>
    <h1>{t.learningUnavailableTitle}</h1>
    <p>{t.learningUnavailableBody}</p>
    <Link className={styles.back} href="/home">{t.learningUnavailableBack}</Link>
  </section>;
}
