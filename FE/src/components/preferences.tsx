"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Languages, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useLocale } from "@/i18n/locale-provider";
import type { Locale } from "@/i18n/messages";

export function Preferences({ showLabels = false, onLanguageOpen }: { showLabels?: boolean; onLanguageOpen?: () => void }) {
  const { locale, setLocale, t } = useLocale();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false); const [languageOpen, setLanguageOpen] = useState(false);
  const languageId = useId(); const languageRoot = useRef<HTMLDivElement>(null); const languageTrigger = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const languages: Array<{ value: Locale; label: string }> = [{ value: "vi", label: "Tiếng Việt" }, { value: "en", label: "English" }, { value: "es", label: "Español" }];
  const selectedIndex = languages.findIndex(item => item.value === locale); const selected = languages[selectedIndex];
  // Keep SSR and the first client render identical before reading the browser theme.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!languageOpen) return;
    optionRefs.current[selectedIndex]?.focus();
    const outside = (event: PointerEvent) => { if (event.target instanceof Node && !languageRoot.current?.contains(event.target)) setLanguageOpen(false); };
    document.addEventListener("pointerdown", outside); return () => document.removeEventListener("pointerdown", outside);
  }, [languageOpen, selectedIndex]);
  const dark = mounted && resolvedTheme === "dark";
  function openLanguage() { onLanguageOpen?.(); setLanguageOpen(true); }
  function choose(next: Locale) { setLocale(next); setLanguageOpen(false); languageTrigger.current?.focus(); }
  function optionKey(event: React.KeyboardEvent, index: number) {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); setLanguageOpen(false); languageTrigger.current?.focus(); return; }
    if (event.key === "Tab") { setLanguageOpen(false); return; }
    const next = event.key === "ArrowDown" ? (index + 1) % languages.length : event.key === "ArrowUp" ? (index - 1 + languages.length) % languages.length : event.key === "Home" ? 0 : event.key === "End" ? languages.length - 1 : -1;
    if (next >= 0) { event.preventDefault(); optionRefs.current[next]?.focus(); }
  }
  return <div className="preferences">
    <div className={`language-control ${showLabels ? "labeled" : ""}`} ref={languageRoot} data-language-picker>
      <Languages size={17} aria-hidden="true" />
      <span id={`${languageId}-label`} className={showLabels ? "language-label" : "sr-only"}>{t.language}</span>
      <div className="language-picker">
        <button ref={languageTrigger} className="language-trigger" type="button" aria-labelledby={`${languageId}-label ${languageId}-name ${languageId}-short`} aria-haspopup="listbox" aria-expanded={languageOpen} aria-controls={languageOpen ? languageId : undefined} data-language-trigger
          onClick={() => { if (languageOpen) setLanguageOpen(false); else openLanguage(); }} onKeyDown={event => { if (!languageOpen && (event.key === "ArrowDown" || event.key === "ArrowUp")) { event.preventDefault(); openLanguage(); } }}>
          <span id={`${languageId}-name`} className="language-trigger-label">{selected.label}</span><span id={`${languageId}-short`} className="language-trigger-short">{selected.value.toUpperCase()}</span><ChevronDown size={14} aria-hidden="true" />
        </button>
        {languageOpen && <div id={languageId} className="language-options" role="listbox" aria-label={t.language}>
          {languages.map((item, index) => <button ref={node => { optionRefs.current[index] = node; }} key={item.value} className="language-option" type="button" role="option" aria-selected={locale === item.value} data-locale={item.value}
            onClick={() => choose(item.value)} onKeyDown={event => optionKey(event, index)}>
            <span>{item.label}</span>{locale === item.value && <Check size={16} aria-hidden="true" />}
          </button>)}
        </div>}
      </div>
    </div>
    <button type="button" className="icon-button" aria-label={t.theme} title={t.theme}
      onClick={() => setTheme(dark ? "light" : "dark")} disabled={!mounted}>
      {dark ? <Sun size={19} /> : <Moon size={19} />}{showLabels && <span>{t.theme}</span>}
    </button>
  </div>;
}
