"use client";

import { Fragment, useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { AppSelect } from "@/components/app-select";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Clock3, Grid2X2, LogIn, Menu, X } from "lucide-react";
import { Preferences, ThemeToggle } from "@/components/preferences";
import type { AdminProfile } from "@/features/auth/types";
import { featureGroups, isJapaneseSection } from "../navigation";
import { GuestMobileMenu } from "@/features/guest/guest-mobile-menu";
import guestMenuStyles from "@/features/guest/guest-mobile-menu.module.css";
import { GuestBanner } from "@/features/guest/guest-pages";
import { guestCopy } from "@/i18n/guest";
import { ProfileMenu } from "./profile-menu";
import { QuickDictionaryButton } from "@/features/vocabulary/components/quick-dictionary-button";
import { useLocale } from "@/i18n/locale-provider";
import { aiEngineeringPath } from "@/features/ai-engineering/routes";
import { courseCopy } from "@/i18n/courses";
import navigationStyles from "./navigation-pending.module.css";

type ShellProps = ({ guest: true; profile?: never } | { guest?: false; profile: AdminProfile }) & { children: React.ReactNode };
export function LearningShell({ profile, children, guest = false }: ShellProps) {
  const appRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const app = appRef.current, header = headerRef.current;
    if (!app || !header) return;
    const measure = () => app.style.setProperty("--learning-header-height", `${header.getBoundingClientRect().height}px`);
    measure();
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    observer?.observe(header);
    return () => observer?.disconnect();
  }, []);
  const pathname = usePathname(); const [mobileOpen, setMobileOpen] = useState(false); const [featuresOpen, setFeaturesOpen] = useState(false); const [profileOpen, setProfileOpen] = useState(false); const [pendingPath, setPendingPath] = useState<string>();
  const { t, locale } = useLocale(); const g = guestCopy[locale]; const base = guest ? "/guest" : "/home";
  const router = useRouter(); const c = courseCopy[locale]; const choosing = pathname === base; const japanese = pathname.startsWith(`${base}/`) && isJapaneseSection(pathname.slice(base.length + 1));
  const visibleSection = (slug: string) => japanese === isJapaneseSection(slug);
  // English shows grouped navigation (path, skills, vocabulary, tools); the Japanese course is one short list.
  const navGroups = featureGroups.map(group => ({ titleKey: group.titleKey, items: group.items.filter(item => visibleSection(item.slug)) })).filter(group => group.items.length);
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
  return <div ref={appRef} className={`learning-app course-aware ${choosing ? "course-selection" : ""}`} onClickCapture={trackNavigation} aria-busy={navigating}>
    <a className="skip-link" href="#learning-main">{locale === "vi" ? "Đến nội dung chính" : locale === "es" ? "Saltar al contenido principal" : locale === "ja" ? "メインコンテンツへ移動" : "Skip to main content"}</a>
    {navigating && <div className={navigationStyles.indicator} role="status" aria-label={loadingLabel}><span className="sr-only">{loadingLabel}</span></div>}
    <header ref={headerRef} className="learning-header">
      <Link href={base} className="learning-logo"><span>T</span><strong>Tiny Steps</strong></Link>
      {!choosing && <label className="course-switch"><span>{c.change}</span><AppSelect aria-label={c.change} value={choosing ? "choose" : japanese ? "japanese" : "english"} onValueChange={value => { setMobileOpen(false); setFeaturesOpen(false); setProfileOpen(false); const destination = value === "ai-engineering" ? aiEngineeringPath : `${base}/${value}`; setPendingPath(destination); router.push(destination); }}><option value="choose" disabled>{c.choose}</option><option value="english">{c.english}</option><option value="japanese">{c.japanese}</option><option value="ai-engineering">{c.ai}</option></AppSelect></label>}
      <nav className="header-nav" aria-label={t.learningAccountNav}>
        {!choosing && <div className="features-menu"><button type="button" onClick={() => { setMobileOpen(false); setProfileOpen(false); setFeaturesOpen(value => !value); }} aria-expanded={featuresOpen}><Grid2X2 size={18} aria-hidden /><span className="header-label">{t.learningFeatures}</span><ChevronDown size={14} aria-hidden /></button>
          {featuresOpen && <div className="features-popover">{featureGroups.filter(group => group.items.some(item => visibleSection(item.slug))).map(group => <div key={group.titleKey}><strong>{t[group.titleKey]}</strong>{group.items.filter(item => visibleSection(item.slug)).map(item => <Link key={item.slug} href={`${base}/${item.slug}`} onClick={() => setFeaturesOpen(false)}><item.icon size={16} aria-hidden />{t[item.labelKey]}</Link>)}</div>)}</div>}
        </div>}
        {!choosing && !japanese && <QuickDictionaryButton />}
        {guest ? <><div className={guestMenuStyles.desktop}><Preferences onLanguageOpen={() => { setMobileOpen(false); setFeaturesOpen(false); }} /><Link href="/login" prefetch={false} className="guest-login" title={g.login}><LogIn size={18} aria-hidden /><span className="guest-login-label">{g.login}</span></Link></div><GuestMobileMenu onOpen={() => { setMobileOpen(false); setFeaturesOpen(false); }} /><ThemeToggle className="icon-button guest-mobile-theme" /></> : <>{!japanese && !choosing && <Link href="/home/history" aria-current={pathname === "/home/history" ? "page" : undefined}><Clock3 size={18} aria-hidden /><span className="header-label">{t.progressNav}</span></Link>}<Preferences onLanguageOpen={() => { setMobileOpen(false); setFeaturesOpen(false); setProfileOpen(false); }} />{profile && <ProfileMenu profile={profile} open={profileOpen} onOpenChange={open => { setProfileOpen(open); if (open) { setMobileOpen(false); setFeaturesOpen(false); } }} />}</>}
        <button className="mobile-menu-button" type="button" aria-label={t.learningToggleNav} aria-expanded={mobileOpen} onClick={() => { setProfileOpen(false); setFeaturesOpen(false); setMobileOpen(value => !value); }}>{mobileOpen ? <X /> : <Menu />}</button>
      </nav>
    </header>
    <div className="learning-body">
      <aside className={`learning-sidebar ${mobileOpen ? "open" : ""}`}>{navGroups.length > 1 ? null : <p>{t.learningExplore}</p>}
        <nav>{navGroups.map(group => <Fragment key={group.titleKey}>{navGroups.length > 1 && <p className="learning-nav-group">{t[group.titleKey]}</p>}{group.items.map(item => <Link key={item.slug} href={`${base}/${item.slug}`} aria-current={pathname === `${base}/${item.slug}` ? "page" : undefined} className={pathname === `${base}/${item.slug}` ? "active" : ""} onClick={() => setMobileOpen(false)}><span><item.icon size={18} aria-hidden /></span><div><strong>{t[item.labelKey]}</strong></div></Link>)}</Fragment>)}</nav>
      </aside>
      <main id="learning-main" tabIndex={-1} className="learning-main">{guest && !choosing && <GuestBanner />}{children}{guest && <Link className="guest-exit" href="/login" prefetch={false}>{g.exit}</Link>}</main>
    </div>
  </div>;
}
