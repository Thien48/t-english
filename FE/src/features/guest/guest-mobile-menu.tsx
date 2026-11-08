"use client";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogIn, Settings2 } from "lucide-react";
import { Preferences } from "@/components/preferences";
import { useLocale } from "@/i18n/locale-provider";
import { guestCopy } from "@/i18n/guest";
import styles from "./guest-mobile-menu.module.css";
export function GuestMobileMenu({ onOpen }: { onOpen: () => void }) {
  const { locale } = useLocale(); const t = guestCopy[locale]; const id = useId(); const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null), trigger = useRef<HTMLButtonElement>(null), login = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (!open) return;
    login.current?.focus();
    const outside = (event: PointerEvent) => { if (event.target instanceof Element && !event.target.closest("[data-app-select-content]") && !root.current?.contains(event.target)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape" && !(event.target instanceof Element && event.target.closest("[data-app-select-content]"))) { setOpen(false); trigger.current?.focus(); } };
    const media = window.matchMedia("(max-width: 760px)"); const resize = (event: MediaQueryListEvent) => { if (!event.matches) setOpen(false); };
    document.addEventListener("pointerdown", outside); document.addEventListener("keydown", escape); media.addEventListener("change", resize);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); media.removeEventListener("change", resize); };
  }, [open]);
  return <div ref={root} className={styles.root}>
    <button ref={trigger} className={styles.trigger} type="button" aria-label={t.settings} aria-expanded={open} aria-controls={id} data-guest-mobile-settings-trigger onClick={() => { if (!open) onOpen(); setOpen(value => !value); }}><Settings2 size={20} aria-hidden="true" /><ChevronDown size={13} aria-hidden="true" /></button>
    {open && <div id={id} className={styles.panel} role="region" aria-label={t.settings}>
      <Link ref={login} href="/login" prefetch={false} onClick={() => setOpen(false)}><LogIn size={18} aria-hidden="true" />{t.login}</Link>
      <Preferences mobilePanelOnly />
    </div>}
  </div>;
}
