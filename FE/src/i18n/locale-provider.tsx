"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { locales, messages, type Locale } from "./messages";

const LocaleContext = createContext<{
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: typeof messages.vi;
} | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, updateLocale] = useState<Locale>("vi");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("tenglish-locale");
      // Restore browser-only preference after hydration; SSR must start with the same locale.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (locales.includes(saved as Locale)) updateLocale(saved as Locale);
    } catch { /* Preferences work even when storage is unavailable. */ }
  }, []);
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  function setLocale(next: Locale) {
    updateLocale(next);
    try { localStorage.setItem("tenglish-locale", next); } catch { /* Optional persistence. */ }
  }
  return <LocaleContext.Provider value={{ locale, setLocale, t: messages[locale] }}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useLocale must be used within LocaleProvider");
  return context;
}
