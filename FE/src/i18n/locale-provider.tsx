"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, localeCookieString, parseLocale } from "./locale-cookie";
import { messages, type Locale } from "./messages";

const LocaleContext = createContext<{
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: typeof messages.vi;
} | null>(null);

function saveLocaleCookie(locale: Locale) {
  try { document.cookie = localeCookieString(locale, location.protocol === "https:"); } catch { /* Cookies may be blocked; the choice still applies to this tab. */ }
}

/**
 * `initialLocale` comes from the locale cookie read on the server, so the first paint and <html lang> already match.
 * localStorage stays the browser's source of truth: a valid saved choice that differs (no cookie yet, or another tab
 * changed it) is applied after hydration and copied into the cookie, so the next request renders it directly.
 */
export function LocaleProvider({ children, initialLocale = null }: { children: React.ReactNode; initialLocale?: Locale | null }) {
  const [locale, updateLocale] = useState<Locale>(initialLocale ?? DEFAULT_LOCALE);
  useEffect(() => {
    let saved: Locale | null = null;
    try { saved = parseLocale(localStorage.getItem(LOCALE_STORAGE_KEY)); } catch { /* Preferences work even when storage is unavailable. */ }
    if (!saved || saved === initialLocale) return;
    // Migrate/re-sync the browser preference once; from the next request on the server renders it directly.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    updateLocale(saved);
    saveLocaleCookie(saved);
  }, [initialLocale]);
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  function setLocale(next: Locale) {
    updateLocale(next);
    saveLocaleCookie(next);
    try { localStorage.setItem(LOCALE_STORAGE_KEY, next); } catch { /* Optional persistence. */ }
  }
  return <LocaleContext.Provider value={{ locale, setLocale, t: messages[locale] }}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useLocale must be used within LocaleProvider");
  return context;
}
