import type { Metadata } from "next";
import { aiEngineeringPath } from "@/features/ai-engineering/routes";
import { availableSections } from "@/features/home/navigation";
import { courseCopy } from "@/i18n/courses";
import { DEFAULT_LOCALE } from "@/i18n/locale-cookie";
import { messages, type Locale } from "@/i18n/messages";
import { seoCopy } from "@/i18n/seo";

const FALLBACK_ORIGIN = "http://localhost:3000";

/** Public origin for absolute sitemap/metadata URLs. Reads the same non-secret APP_PUBLIC_ORIGIN as auth redirects. */
export function siteOrigin(env: Readonly<Record<string, string | undefined>> = process.env): string {
  const value = env.APP_PUBLIC_ORIGIN?.trim();
  if (!value) return FALLBACK_ORIGIN;
  try {
    const url = new URL(value);
    return /^https?:$/.test(url.protocol) ? url.origin : FALLBACK_ORIGIN;
  } catch {
    return FALLBACK_ORIGIN;
  }
}

/** Guest sections with real public content. "vocabulary" is only a sign-in gate for guests, so it is not listed. */
const gatedGuestSections = new Set(["vocabulary"]);
export const publicGuestSections = ["english", ...availableSections.map(item => item.slug).filter(slug => !gatedGuestSections.has(slug))] as const;

export function isPublicGuestSection(slug: string): boolean {
  return (publicGuestSections as readonly string[]).includes(slug);
}

/** Paths that must never be crawled: signed-in pages, admin, API and auth endpoints. */
export const privatePathPrefixes = ["/home", "/admin", "/api", "/oauth2", "/login/oauth2", "/logout", "/next-backend"] as const;

export function publicPaths(): string[] {
  return ["/guest", ...publicGuestSections.map(slug => `/guest/${slug}`), aiEngineeringPath];
}

function sectionCopy(slug: string, locale: Locale): { title: string; description: string } | null {
  if (slug === "english") return { title: courseCopy[locale].english, description: courseCopy[locale].englishHint };
  const section = availableSections.find(item => item.slug === slug);
  if (!section) return null;
  const t = messages[locale];
  return { title: t[section.labelKey], description: t[section.descriptionKey] };
}

/** Pages pass the locale from the locale cookie; without one the server renders the default (Vietnamese) interface. */
export function guestHomeMetadata(locale: Locale = DEFAULT_LOCALE): Metadata {
  return { title: seoCopy[locale].guestTitle, description: seoCopy[locale].guestDescription, alternates: { canonical: "/guest" } };
}

/** Localized title/description for a guest section; gated or unknown sections are kept out of search results. */
export function guestSectionMetadata(slug: string, locale: Locale = DEFAULT_LOCALE): Metadata {
  const copy = isPublicGuestSection(slug) ? sectionCopy(slug, locale) : null;
  if (!copy) {
    const gated = sectionCopy(slug, locale);
    return { ...(gated ? { title: gated.title } : {}), robots: { index: false, follow: true } };
  }
  return { title: copy.title, description: copy.description, alternates: { canonical: `/guest/${slug}` } };
}
