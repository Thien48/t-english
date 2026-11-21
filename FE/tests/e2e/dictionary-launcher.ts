import type { Page } from "@playwright/test";
import { floatingDictionaryCopy } from "@/i18n/floating-dictionary";
import type { Locale } from "@/i18n/messages";

/** The quick dictionary opens from a button in the learning header (UI-011). Returns that button. */
export async function revealDictionaryLauncher(page: Page, locale: Locale = "vi") {
  return page.locator(".learning-header").getByRole("button", { name: floatingDictionaryCopy[locale].open, exact: true });
}
