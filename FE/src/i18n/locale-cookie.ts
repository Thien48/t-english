import { locales, type Locale } from "./messages";

/** Interface language preference. Not sensitive: readable by the browser, validated against the locale allowlist. */
export const LOCALE_COOKIE = "tenglish-locale";
/** Legacy browser-only storage key; kept in sync so older tabs and tests keep working. */
export const LOCALE_STORAGE_KEY = "tenglish-locale";
export const DEFAULT_LOCALE: Locale = "vi";
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export function parseLocale(value: string | null | undefined): Locale | null {
  return value && (locales as readonly string[]).includes(value) ? value as Locale : null;
}

/** Browser-side cookie string. Secure on HTTPS; Lax so the first navigation from another site still renders the chosen language. */
export function localeCookieString(locale: Locale, secure: boolean): string {
  return `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax${secure ? "; Secure" : ""}`;
}
