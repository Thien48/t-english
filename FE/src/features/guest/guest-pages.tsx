"use client";
import Link from "next/link";
import { useLocale } from "@/i18n/locale-provider";
import { guestCopy } from "@/i18n/guest";
import { learningSections } from "@/features/home/navigation";
import styles from "./guest.module.css";
export function GuestBanner() { const { locale } = useLocale(); const t = guestCopy[locale]; return <aside className={styles.banner} aria-label={t.badge}><strong>{t.badge}</strong><p>{t.notice}</p><Link href="/login" prefetch={false}>{t.login}</Link></aside>; }
export function GuestHome() { const { locale, t: app } = useLocale(); const t = guestCopy[locale]; const jaLabels: Record<string, string> = { listening: "リスニング", reading: "読解", ipa: "IPA Lab", vocabulary: "語彙", teleprompter: "音読", speaking: "スピーキング" }; return <section className={styles.home} lang={locale}><h1>{t.title}</h1><p>{t.choose}</p><div className={styles.grid}>{learningSections.filter(item => item.available && item.slug !== "japanese").map(item => <Link href={`/guest/${item.slug}`} key={item.slug}><item.icon size={24} aria-hidden="true" /><h2>{locale === "ja" ? jaLabels[item.slug] ?? item.label : item.label}</h2><p>{app[item.descriptionKey]}</p></Link>)}</div></section>; }
export function GuestPersonalGate() { const { locale } = useLocale(); const t = guestCopy[locale]; return <section className={styles.home} lang={locale}><h1>{locale === "ja" ? "語彙" : "Vocabulary"}</h1><p>{t.personal}</p><div className={styles.links}><Link href="/login" prefetch={false}>{t.login}</Link><Link href="/guest/reading">{t.reading}</Link></div></section>; }
