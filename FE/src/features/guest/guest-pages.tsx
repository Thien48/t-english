"use client";
import Link from "next/link";
import { useLocale } from "@/i18n/locale-provider";
import { guestCopy } from "@/i18n/guest";
import { PageHeader } from "@/components/page-header";
import { SectionDirectory } from "@/components/section-directory";
import styles from "./guest.module.css";
import { LevelCheckGate } from "@/features/onboarding/level-check-panel";
// One compact line on every guest page; the full explanation stays one tap away (responsive-ui-ux: primary content first on small screens).
export function GuestBanner() { const { locale } = useLocale(); const t = guestCopy[locale]; return <aside className={styles.banner} aria-label={t.badge}><details className={styles.bannerDetails}><summary><strong>{t.badge}</strong><span>{t.save}</span></summary><p>{t.notice}</p><Link href="/login" prefetch={false}>{t.exit}</Link></details><Link href="/login" prefetch={false}>{t.login}</Link></aside>; }
export function GuestHome() { const { locale } = useLocale(); const t = guestCopy[locale]; return <section className={styles.home} lang={locale}><LevelCheckGate intro={<PageHeader id="guest-home-title" title={t.title} intro={t.choose} />}><SectionDirectory base="/guest" /></LevelCheckGate></section>; }
export function GuestPersonalGate() { const { locale } = useLocale(); const t = guestCopy[locale]; return <section className={styles.home} lang={locale}><PageHeader id="guest-vocabulary-title" title={{ vi: "Từ vựng", en: "Vocabulary", es: "Vocabulario", ja: "語彙" }[locale]} intro={t.personal} /><div className={styles.links}><Link href="/login" prefetch={false}>{t.login}</Link><Link href="/guest/reading">{t.reading}</Link></div></section>; }
