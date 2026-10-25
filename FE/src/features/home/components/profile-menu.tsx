"use client";

import { useLocale } from "@/i18n/locale-provider";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LogOut, UserRound } from "lucide-react";
import { LogoutButton } from "@/features/auth/components/logout-button";
import type { AdminProfile } from "@/features/auth/types";

export function ProfileMenu({ profile }: { profile: AdminProfile }) {
  const { t } = useLocale();
  const [open, setOpen] = useState(false); const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (event: MouseEvent) => { if (!container.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close); return () => document.removeEventListener("mousedown", close);
  }, []);
  return <div className="profile-menu" ref={container}>
    <button type="button" className="profile-trigger" aria-label={t.learningProfileMenu} aria-expanded={open} onClick={() => setOpen(value => !value)}>
      {(profile.displayName || profile.email || "U").slice(0, 1).toUpperCase()}
    </button>
    {open && <div className="profile-popover">
      <div className="profile-identity"><strong>{profile.displayName || t.learningLearner}</strong><span>{profile.email}</span></div>
      <Link href="/home/profile" onClick={() => setOpen(false)}><UserRound size={17} />{t.learningProfile}</Link>
      <div className="profile-signout"><LogOut size={17} aria-hidden="true" /><LogoutButton /></div>
    </div>}
  </div>;
}
