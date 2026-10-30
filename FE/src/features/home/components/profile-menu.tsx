"use client";

import { useLocale } from "@/i18n/locale-provider";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { LogOut, ShieldCheck, UserRound } from "lucide-react";
import { LogoutButton } from "@/features/auth/components/logout-button";
import type { AdminProfile } from "@/features/auth/types";

export function ProfileMenu({ profile, open, onOpenChange }: { profile: AdminProfile; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useLocale();
  const container = useRef<HTMLDivElement>(null); const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const close = (event: MouseEvent) => { if (!container.current?.contains(event.target as Node)) onOpenChange(false); };
    document.addEventListener("mousedown", close); return () => document.removeEventListener("mousedown", close);
  }, [onOpenChange]);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") { onOpenChange(false); trigger.current?.focus(); } };
    document.addEventListener("keydown", close); return () => document.removeEventListener("keydown", close);
  }, [open, onOpenChange]);
  return <div className="profile-menu" ref={container}>
    <button ref={trigger} type="button" className="profile-trigger" aria-label={t.learningProfileMenu} aria-expanded={open} onClick={() => onOpenChange(!open)}>
      {(profile.displayName || profile.email || "U").slice(0, 1).toUpperCase()}
    </button>
    {open && <div className="profile-popover">
      <div className="profile-identity"><strong>{profile.displayName || t.learningLearner}</strong><span>{profile.email}</span></div>
      <Link href="/home/profile" onClick={() => onOpenChange(false)}><UserRound size={17} />{t.learningProfile}</Link>
      {(profile.roles?.includes("ADMIN") || profile.role === "ADMIN") && <Link href="/admin/accounts" onClick={() => onOpenChange(false)}><ShieldCheck size={17} />{t.adminAccountsMenu}</Link>}
      <div className="profile-signout"><LogOut size={17} aria-hidden="true" /><LogoutButton /></div>
    </div>}
  </div>;
}
