"use client";
import { useLocale } from "./locale-provider";
import { ipaText } from "./ipa";

export function useIpaText() {
  const { locale } = useLocale();
  return (message: string, values?: Record<string, string | number>) => ipaText(locale, message, values);
}
