"use client";
import Link from "next/link";
import { useLocale } from "@/i18n/locale-provider";
import { guestCopy } from "@/i18n/guest";
import { availableSections, isJapaneseSection } from "@/features/home/navigation";
import styles from "./guest.module.css";
import { LevelCheckGate } from "@/features/onboarding/level-check-panel";
export function GuestBanner() { const { locale } = useLocale(); const t = guestCopy[locale]; return <aside className={styles.banner} aria-label={t.badge}><strong>{t.badge}</strong><p>{t.notice}</p><Link href="/login" prefetch={false}>{t.login}</Link></aside>; }
export function GuestHome() { const { locale, t: app } = useLocale(); const t = guestCopy[locale]; return <section className={styles.home} lang={locale}><LevelCheckGate intro={<><h1>{t.title}</h1><p>{t.choose}</p></>}><div className={styles.grid}>{availableSections.filter(item => !isJapaneseSection(item.slug)).map(item => <Link href={`/guest/${item.slug}`} key={item.slug}><item.icon size={24} aria-hidden="true" /><h2>{app[item.labelKey]}</h2><p>{app[item.descriptionKey]}</p></Link>)}</div></LevelCheckGate></section>; }
export function GuestPersonalGate() { const { locale } = useLocale(); const t = guestCopy[locale]; return <section className={styles.home} lang={locale}><h1>{locale === "ja" ? "語彙" : "Vocabulary"}</h1><p>{t.personal}</p><div className={styles.links}><Link href="/login" prefetch={false}>{t.login}</Link><Link href="/guest/reading">{t.reading}</Link></div></section>; }
