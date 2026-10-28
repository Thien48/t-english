import type { Locator, Page } from "@playwright/test";
import type { Locale } from "@/i18n/messages";

export async function chooseLocale(scope: Page | Locator, locale: Locale) {
  const picker = scope.locator("[data-language-picker]").first();
  await picker.locator("[data-language-trigger]").click();
  await picker.locator(`[role="option"][data-locale="${locale}"]`).click();
}
