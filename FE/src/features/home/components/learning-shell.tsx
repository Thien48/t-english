"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Clock3, Grid2X2, Menu, X } from "lucide-react";
import { Preferences } from "@/components/preferences";
import type { AdminProfile } from "@/features/auth/types";
import { featureGroups, learningSections } from "../navigation";
import { ProfileMenu } from "./profile-menu";
import { useLocale } from "@/i18n/locale-provider";

export function LearningShell({ profile, children }: { profile: AdminProfile; children: React.ReactNode }) {
  const pathname = usePathname(); const [mobileOpen, setMobileOpen] = useState(false); const [featuresOpen, setFeaturesOpen] = useState(false);
  const { t } = useLocale();
  return <div className="learning-app">
    <header className="learning-header">
      <Link href="/home" className="learning-logo"><span>T</span><strong>T-English</strong></Link>
      <nav className="header-nav" aria-label={t.learningAccountNav}>
        <div className="features-menu"><button type="button" onClick={() => setFeaturesOpen(value => !value)} aria-expanded={featuresOpen}><Grid2X2 size={17} />{t.learningFeatures}<ChevronDown size={14} /></button>
          {featuresOpen && <div className="features-popover">{featureGroups.map(group => <div key={group.title === "Kỹ năng" ? t.learningSkills : t.learningTools}><strong>{group.title === "Kỹ năng" ? t.learningSkills : t.learningTools}</strong>{group.items.map(item => <Link key={item.slug} href={`/home/${item.slug}`} onClick={() => setFeaturesOpen(false)}><item.icon size={16} />{item.slug === "course" ? t.learningCourse : item.label}</Link>)}</div>)}</div>}
        </div>
        <Link href="/home/history"><Clock3 size={17} />{t.progressNav}</Link><Preferences /><ProfileMenu profile={profile} />
        <button className="mobile-menu-button" type="button" aria-label={t.learningToggleNav} onClick={() => setMobileOpen(value => !value)}>{mobileOpen ? <X /> : <Menu />}</button>
      </nav>
    </header>
    <div className="learning-body">
      <aside className={`learning-sidebar ${mobileOpen ? "open" : ""}`}><p>{t.learningExplore}</p>
        <nav>{learningSections.map(item => <Link key={item.slug} href={`/home/${item.slug}`} className={pathname === `/home/${item.slug}` ? "active" : ""} onClick={() => setMobileOpen(false)}><span><item.icon size={18} /></span><div><strong>{item.slug === "course" ? t.learningCourse : item.label}</strong><small>{t[item.descriptionKey]}</small></div>{!item.available && <em>{t.learningSoon}</em>}</Link>)}</nav>
      </aside>
      <main className="learning-main">{children}</main>
    </div>
  </div>;
}
