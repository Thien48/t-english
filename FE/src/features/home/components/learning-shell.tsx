"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Clock3, Grid2X2, Menu, X } from "lucide-react";
import { Preferences } from "@/components/preferences";
import type { AdminProfile } from "@/features/auth/types";
import { featureGroups, learningSections } from "../navigation";
import { GuestMobileMenu } from "@/features/guest/guest-mobile-menu";
import guestMenuStyles from "@/features/guest/guest-mobile-menu.module.css";
import { GuestBanner } from "@/features/guest/guest-pages";
import { guestCopy } from "@/i18n/guest";
import { ProfileMenu } from "./profile-menu";
import { useLocale } from "@/i18n/locale-provider";
import { FloatingDictionary } from "@/features/vocabulary/components/floating-dictionary";

type ShellProps = ({ guest: true; profile?: never } | { guest?: false; profile: AdminProfile }) & { children: React.ReactNode };
export function LearningShell({ profile, children, guest = false }: ShellProps) {
  const pathname = usePathname(); const [mobileOpen, setMobileOpen] = useState(false); const [featuresOpen, setFeaturesOpen] = useState(false); const [profileOpen, setProfileOpen] = useState(false);
  const { t, locale } = useLocale(); const g = guestCopy[locale]; const base = guest ? "/guest" : "/home";
  return <div className="learning-app">
    <header className="learning-header">
      <Link href={base} className="learning-logo"><span>T</span><strong>T-English</strong></Link>
      <nav className="header-nav" aria-label={t.learningAccountNav}>
        <div className="features-menu"><button type="button" onClick={() => { setMobileOpen(false); setProfileOpen(false); setFeaturesOpen(value => !value); }} aria-expanded={featuresOpen}><Grid2X2 size={17} />{t.learningFeatures}<ChevronDown size={14} /></button>
          {featuresOpen && <div className="features-popover">{featureGroups.map(group => <div key={group.title === "Kỹ năng" ? t.learningSkills : t.learningTools}><strong>{group.title === "Kỹ năng" ? t.learningSkills : t.learningTools}</strong>{group.items.filter(item => !guest || item.available).map(item => <Link key={item.slug} href={`${base}/${item.slug}`} onClick={() => setFeaturesOpen(false)}><item.icon size={16} />{item.slug === "course" ? t.learningCourse : item.label}</Link>)}</div>)}</div>}
        </div>
        {guest ? <><div className={guestMenuStyles.desktop}><Preferences onLanguageOpen={() => { setMobileOpen(false); setFeaturesOpen(false); }} /><Link href="/login" prefetch={false}>{g.login}</Link></div><GuestMobileMenu onOpen={() => { setMobileOpen(false); setFeaturesOpen(false); }} /></> : <><Link href="/home/history"><Clock3 size={17} />{t.progressNav}</Link><Preferences onLanguageOpen={() => { setMobileOpen(false); setFeaturesOpen(false); setProfileOpen(false); }} />{profile && <ProfileMenu profile={profile} open={profileOpen} onOpenChange={open => { setProfileOpen(open); if (open) { setMobileOpen(false); setFeaturesOpen(false); } }} />}</>}
        <button className="mobile-menu-button" type="button" aria-label={t.learningToggleNav} aria-expanded={mobileOpen} onClick={() => { setProfileOpen(false); setFeaturesOpen(false); setMobileOpen(value => !value); }}>{mobileOpen ? <X /> : <Menu />}</button>
      </nav>
    </header>
    <div className="learning-body">
      <aside className={`learning-sidebar ${mobileOpen ? "open" : ""}`}><p>{t.learningExplore}</p>
        <nav>{learningSections.filter(item => !guest || item.available).map(item => <Link key={item.slug} href={`${base}/${item.slug}`} className={pathname === `${base}/${item.slug}` ? "active" : ""} onClick={() => setMobileOpen(false)}><span><item.icon size={18} /></span><div><strong>{item.slug === "course" ? t.learningCourse : item.label}</strong><small>{t[item.descriptionKey]}</small></div>{!item.available && <em>{t.learningSoon}</em>}</Link>)}</nav>
      </aside>
      <main className="learning-main">{guest && <GuestBanner />}{children}{guest && <Link href="/login" prefetch={false}>{g.exit}</Link>}</main>
    </div>
    {!guest && <FloatingDictionary />}
  </div>;
}
