import type { Page } from "@playwright/test";
import { floatingDictionaryCopy } from "@/i18n/floating-dictionary";
import type { Locale } from "@/i18n/messages";

/** On phones the dictionary launcher waits as an edge tab; slide it out first. Returns the launcher button. */
export async function revealDictionaryLauncher(page: Page, locale: Locale = "vi") {
  const copy = floatingDictionaryCopy[locale];
  const reveal = page.getByRole("button", { name: copy.reveal, exact: true });
  if (await reveal.isVisible()) await reveal.click();
  return page.getByRole("button", { name: copy.open, exact: true });
}
