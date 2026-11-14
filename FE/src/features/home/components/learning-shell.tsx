"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { AppSelect } from "@/components/app-select";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Clock3, Grid2X2, Menu, X } from "lucide-react";
import { Preferences, ThemeToggle } from "@/components/preferences";
import type { AdminProfile } from "@/features/auth/types";
import { featureGroups, learningSections } from "../navigation";
import { GuestMobileMenu } from "@/features/guest/guest-mobile-menu";
import guestMenuStyles from "@/features/guest/guest-mobile-menu.module.css";
import { GuestBanner } from "@/features/guest/guest-pages";
import { guestCopy } from "@/i18n/guest";
import { ProfileMenu } from "./profile-menu";
import { useLocale } from "@/i18n/locale-provider";
import { courseCopy } from "@/i18n/courses";
import navigationStyles from "./navigation-pending.module.css";

type ShellProps = ({ guest: true; profile?: never } | { guest?: false; profile: AdminProfile }) & { children: React.ReactNode };
export function LearningShell({ profile, children, guest = false }: ShellProps) {
  const pathname = usePathname(); const [mobileOpen, setMobileOpen] = useState(false); const [featuresOpen, setFeaturesOpen] = useState(false); const [profileOpen, setProfileOpen] = useState(false); const [pendingPath, setPendingPath] = useState<string>();
  const { t, locale } = useLocale(); const g = guestCopy[locale]; const base = guest ? "/guest" : "/home";
  const router = useRouter(); const c = courseCopy[locale]; const choosing = pathname === base; const japanese = pathname === `${base}/japanese`;
  const visibleSection = (slug: string) => japanese ? slug === "japanese" : slug !== "japanese";
  const japaneseSectionLabels: Record<string, string> = { listening: "リスニング", reading: "読解", ipa: "IPA Lab", vocabulary: "語彙", teleprompter: "音読", speaking: "スピーキング" };
  const sectionLabel = (slug: string, label: string) => slug === "japanese" ? "Kanji N5" : locale === "ja" ? japaneseSectionLabels[slug] ?? label : label;
  const navigating = pendingPath !== undefined && pendingPath !== pathname;
  useEffect(() => {
    // Route commits (including Back/Forward) end the previous navigation indicator.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPendingPath(undefined);
  }, [pathname]);
  function trackNavigation(event: MouseEvent<HTMLElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as HTMLElement).closest("a[href]") as HTMLAnchorElement | null;
    if (!link || link.target || link.hasAttribute("download")) return;
    const destination = new URL(link.href, window.location.href);
    if (destination.origin === window.location.origin && destination.pathname !== pathname) setPendingPath(destination.pathname);
  }
  const loadingLabel = locale === "vi" ? "Đang chuyển trang" : locale === "es" ? "Cargando página" : locale === "ja" ? "ページを読み込んでいます" : "Loading page";
  return <div className={`learning-app course-aware ${choosing ? "course-selection" : ""}`} onClickCapture={trackNavigation} aria-busy={navigating}>
    <a className="skip-link" href="#learning-main">{locale === "vi" ? "Đến nội dung chính" : locale === "es" ? "Saltar al contenido principal" : locale === "ja" ? "メインコンテンツへ移動" : "Skip to main content"}</a>
    {navigating && <div className={navigationStyles.indicator} role="status" aria-label={loadingLabel}><span className="sr-only">{loadingLabel}</span></div>}
    <header className="learning-header">
      <Link href={base} className="learning-logo"><span>T</span><strong>T-English</strong></Link>
      <label className="course-switch"><span>{c.change}</span><AppSelect aria-label={c.change} value={choosing ? "choose" : japanese ? "japanese" : "english"} onValueChange={value => { setMobileOpen(false); setFeaturesOpen(false); setProfileOpen(false); setPendingPath(`${base}/${value}`); router.push(`${base}/${value}`); }}><option value="choose" disabled>{c.choose}</option><option value="english">{c.english}</option><option value="japanese">{c.japanese}</option></AppSelect></label>
      <nav className="header-nav" aria-label={t.learningAccountNav}>
        {!choosing && <div className="features-menu"><button type="button" onClick={() => { setMobileOpen(false); setProfileOpen(false); setFeaturesOpen(value => !value); }} aria-expanded={featuresOpen}><Grid2X2 size={17} />{t.learningFeatures}<ChevronDown size={14} /></button>
          {featuresOpen && <div className="features-popover">{featureGroups.filter(group => group.items.some(item => visibleSection(item.slug))).map(group => <div key={group.title === "Kỹ năng" ? t.learningSkills : t.learningTools}><strong>{group.title === "Kỹ năng" ? t.learningSkills : t.learningTools}</strong>{group.items.filter(item => visibleSection(item.slug) && (!guest || item.available)).map(item => <Link key={item.slug} href={`${base}/${item.slug}`} onClick={() => setFeaturesOpen(false)}><item.icon size={16} />{item.slug === "course" ? t.learningCourse : sectionLabel(item.slug, item.label)}</Link>)}</div>)}</div>}
        </div>}
        {guest ? <><div className={guestMenuStyles.desktop}><Preferences onLanguageOpen={() => { setMobileOpen(false); setFeaturesOpen(false); }} /><Link href="/login" prefetch={false}>{g.login}</Link></div><GuestMobileMenu onOpen={() => { setMobileOpen(false); setFeaturesOpen(false); }} /><ThemeToggle className="icon-button guest-mobile-theme" /></> : <>{!japanese && !choosing && <Link href="/home/history"><Clock3 size={17} />{t.progressNav}</Link>}<Preferences onLanguageOpen={() => { setMobileOpen(false); setFeaturesOpen(false); setProfileOpen(false); }} />{profile && <ProfileMenu profile={profile} open={profileOpen} onOpenChange={open => { setProfileOpen(open); if (open) { setMobileOpen(false); setFeaturesOpen(false); } }} />}</>}
        <button className="mobile-menu-button" type="button" aria-label={t.learningToggleNav} aria-expanded={mobileOpen} onClick={() => { setProfileOpen(false); setFeaturesOpen(false); setMobileOpen(value => !value); }}>{mobileOpen ? <X /> : <Menu />}</button>
      </nav>
    </header>
    <div className="learning-body">
      <aside className={`learning-sidebar ${mobileOpen ? "open" : ""}`}><p>{t.learningExplore}</p>
        <nav>{learningSections.filter(item => visibleSection(item.slug) && (!guest || item.available)).map(item => <Link key={item.slug} href={`${base}/${item.slug}`} aria-current={pathname === `${base}/${item.slug}` ? "page" : undefined} className={pathname === `${base}/${item.slug}` ? "active" : ""} onClick={() => setMobileOpen(false)}><span><item.icon size={18} /></span><div><strong>{item.slug === "course" ? t.learningCourse : sectionLabel(item.slug, item.label)}</strong><small>{t[item.descriptionKey]}</small></div>{!item.available && <em>{t.learningSoon}</em>}</Link>)}</nav>
      </aside>
      <main id="learning-main" tabIndex={-1} className="learning-main">{guest && !choosing && <GuestBanner />}{children}{guest && <Link href="/login" prefetch={false}>{g.exit}</Link>}</main>
    </div>
  </div>;
}
