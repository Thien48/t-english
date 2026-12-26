"use client";

import { BookOpen } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { floatingDictionaryCopy } from "@/i18n/floating-dictionary";

/** Window event that opens the quick dictionary panel. */
export const openQuickDictionaryEvent = "tenglish:open-quick-dictionary";
/** `trigger` gets focus back on close. With `term` the panel opens on the dictionary and looks that word up at once. */
export type OpenDictionaryDetail = Readonly<{ trigger: HTMLElement | null; term?: string }> | null;
export const openQuickDictionary = (trigger: HTMLElement | null, term?: string) =>
  window.dispatchEvent(new CustomEvent<OpenDictionaryDetail>(openQuickDictionaryEvent, { detail: { trigger, term } }));

/**
 * Header entry to the quick dictionary (UI-011). It lives in the learning header instead of floating over the page,
 * so it never covers lesson text or answer controls. The panel itself is the shared FloatingDictionary dialog.
 */
export function QuickDictionaryButton() {
  const { locale } = useLocale(); const t = floatingDictionaryCopy[locale];
  return <button type="button" className="header-dictionary" aria-label={t.open} aria-haspopup="dialog" onClick={event => openQuickDictionary(event.currentTarget)}>
    <BookOpen size={17} aria-hidden="true" /><span>{t.title}</span>
  </button>;
}
