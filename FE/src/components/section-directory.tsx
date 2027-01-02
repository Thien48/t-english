"use client";

import Link from "next/link";
import { featureGroups, isJapaneseSection } from "@/features/home/navigation";
import { useLocale } from "@/i18n/locale-provider";
import styles from "./section-directory.module.css";

/**
 * UI-10: every English section, grouped the way the sidebar groups them (path, skills, vocabulary, tools).
 * Signed-in learners see it only on phones; wider screens already show the same list in the sidebar (UI-011).
 */
export function SectionDirectory({ base }: { base: "/home" | "/guest" }) {
  const { t } = useLocale();
  return <div className={`${styles.directory} ${base === "/home" ? styles.phoneOnly : ""}`}>{featureGroups.map(group => {
    const items = group.items.filter(item => !isJapaneseSection(item.slug));
    return items.length > 0 && <section key={group.titleKey} className={styles.group} aria-labelledby={`directory-${group.titleKey}`}>
      <h2 id={`directory-${group.titleKey}`}>{t[group.titleKey]}</h2>
      <ul>{items.map(item => <li key={item.slug}><Link href={`${base}/${item.slug}`}>
        <item.icon size={22} aria-hidden="true" /><span><strong>{t[item.labelKey]}</strong><span>{t[item.descriptionKey]}</span></span>
      </Link></li>)}</ul>
    </section>;
  })}</div>;
}
