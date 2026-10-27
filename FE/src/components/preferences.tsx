"use client";

import { useEffect, useState } from "react";
import { Languages, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useLocale } from "@/i18n/locale-provider";
import type { Locale } from "@/i18n/messages";

export function Preferences({ showLabels = false }: { showLabels?: boolean }) {
  const { locale, setLocale, t } = useLocale();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  // Keep SSR and the first client render identical before reading the browser theme.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  return <div className="preferences">
    <label className="language-control">
      <Languages size={17} aria-hidden="true" />
      <span className={showLabels ? undefined : "sr-only"}>{t.language}</span>
      <select value={locale} onChange={event => setLocale(event.target.value as Locale)}>
        <option value="vi">Tiếng Việt</option><option value="en">English</option><option value="es">Español</option>
      </select>
    </label>
    <button type="button" className="icon-button" aria-label={t.theme} title={t.theme}
      onClick={() => setTheme(dark ? "light" : "dark")} disabled={!mounted}>
      {dark ? <Sun size={19} /> : <Moon size={19} />}{showLabels && <span>{t.theme}</span>}
    </button>
  </div>;
}
