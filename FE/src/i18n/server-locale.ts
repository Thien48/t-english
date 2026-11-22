import "server-only";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, parseLocale } from "./locale-cookie";
import type { Locale } from "./messages";

/** The saved interface locale, or null when the browser has not stored one in the cookie yet. */
export async function savedLocale(): Promise<Locale | null> {
  return parseLocale((await cookies()).get(LOCALE_COOKIE)?.value);
}
