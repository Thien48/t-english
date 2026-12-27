"use client";

import { AppSelect } from "@/components/app-select";
import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Languages, Moon, Settings2, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useLocale } from "@/i18n/locale-provider";
import type { Locale } from "@/i18n/messages";
import { textSizes, useTextSize } from "./text-size-provider";
import { darkModeEnabled } from "./dark-mode";

const languages: Array<{ value: Locale; label: string }> = [
  { value: "vi", label: "Tiếng Việt" }, { value: "en", label: "English" },
  { value: "es", label: "Español" }, { value: "ja", label: "日本語" },
];

export function ThemeToggle({ className = "icon-button", showLabel = false }: { className?: string; showLabel?: boolean }) {
  const { t } = useLocale();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  // Keep SSR and the first client render identical before reading the browser theme.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  if (!darkModeEnabled()) return null;
  return <button type="button" className={className} aria-label={t.theme} title={t.theme}
    onClick={() => setTheme(dark ? "light" : "dark")} disabled={!mounted}>
    {dark ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}{showLabel && <span>{t.theme}</span>}
  </button>;
}

function MobilePreferenceFields() {
  const { locale, setLocale, t } = useLocale();
  const { textSize, setTextSize } = useTextSize();
  const id = useId();
  return <div className="mobile-preference-fields" role="group" aria-label={t.preferences}>
    <label htmlFor={`${id}-language`}>{t.language}
      <AppSelect id={`${id}-language`} value={locale} onValueChange={value => setLocale(value as Locale)} data-mobile-language-select>
        {languages.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
      </AppSelect>
    </label>
    <label htmlFor={`${id}-text-size`}>{t.textSize}
      <AppSelect id={`${id}-text-size`} value={textSize} onValueChange={value => setTextSize(value as typeof textSize)} data-mobile-text-size-select>
        <option value="S">S — {t.textSizeSmall}</option>
        <option value="M">M — {t.textSizeMedium}</option>
        <option value="L">L — {t.textSizeLarge}</option>
      </AppSelect>
    </label>
  </div>;
}

export function Preferences({ showLabels = false, onLanguageOpen, mobilePanelOnly = false }: { showLabels?: boolean; onLanguageOpen?: () => void; mobilePanelOnly?: boolean }) {
  const { locale, setLocale, t } = useLocale();
  const { textSize, setTextSize } = useTextSize();
  const [languageOpen, setLanguageOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const languageId = useId(); const root = useRef<HTMLDivElement>(null); const languageRoot = useRef<HTMLDivElement>(null);
  const languageTrigger = useRef<HTMLButtonElement>(null); const mobileTrigger = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const sizeLabels = { S: t.textSizeSmall, M: t.textSizeMedium, L: t.textSizeLarge };
  const selectedIndex = languages.findIndex(item => item.value === locale); const selected = languages[selectedIndex];

  useEffect(() => {
    if (!languageOpen) return;
    optionRefs.current[selectedIndex]?.focus();
    const outside = (event: PointerEvent) => { if (event.target instanceof Node && !languageRoot.current?.contains(event.target)) setLanguageOpen(false); };
    document.addEventListener("pointerdown", outside); return () => document.removeEventListener("pointerdown", outside);
  }, [languageOpen, selectedIndex]);
  useEffect(() => {
    if (!mobileOpen) return;
    const outside = (event: PointerEvent) => { if (event.target instanceof Element && !event.target.closest("[data-app-select-content]") && !root.current?.contains(event.target)) setMobileOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape" && !(event.target instanceof Element && event.target.closest("[data-app-select-content]"))) { setMobileOpen(false); mobileTrigger.current?.focus(); } };
    document.addEventListener("pointerdown", outside); document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [mobileOpen]);
  function openLanguage() { onLanguageOpen?.(); setLanguageOpen(true); }
  function openMobile() { onLanguageOpen?.(); setMobileOpen(true); }
  function choose(next: Locale) { setLocale(next); setLanguageOpen(false); languageTrigger.current?.focus(); }
  function optionKey(event: React.KeyboardEvent, index: number) {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); setLanguageOpen(false); languageTrigger.current?.focus(); return; }
    if (event.key === "Tab") { setLanguageOpen(false); return; }
    const next = event.key === "ArrowDown" ? (index + 1) % languages.length : event.key === "ArrowUp" ? (index - 1 + languages.length) % languages.length : event.key === "Home" ? 0 : event.key === "End" ? languages.length - 1 : -1;
    if (next >= 0) { event.preventDefault(); optionRefs.current[next]?.focus(); }
  }

  if (mobilePanelOnly) return <div className="preferences mobile-panel-only"><MobilePreferenceFields /></div>;

  return <div className="preferences" ref={root}>
    <div className="desktop-preferences">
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
      <div className="text-size-control" role="group" aria-label={t.textSize} data-text-size-control>
        {showLabels && <span className="text-size-control-label">{t.textSize}</span>}
        {textSizes.map(size => <button key={size} className="text-size-option" type="button" aria-label={sizeLabels[size]} aria-pressed={textSize === size} onClick={() => setTextSize(size)}>{size}</button>)}
      </div>
    </div>
    <button ref={mobileTrigger} type="button" className="mobile-preferences-trigger" aria-label={t.preferences} aria-expanded={mobileOpen} aria-controls={mobileOpen ? `${languageId}-mobile-panel` : undefined} data-mobile-preferences-trigger onClick={() => mobileOpen ? setMobileOpen(false) : openMobile()}>
      <Settings2 size={19} aria-hidden="true" />
    </button>
    {mobileOpen && <div id={`${languageId}-mobile-panel`} className="mobile-preferences-panel"><MobilePreferenceFields /></div>}
    <ThemeToggle />
  </div>;
}
