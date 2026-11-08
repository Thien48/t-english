import { selectOption } from "./select-option";
import type { Locator, Page } from "@playwright/test";
import type { Locale } from "@/i18n/messages";

export async function chooseLocale(scope: Page | Locator, locale: Locale) {
  let mobileSelect = scope.locator("[data-mobile-language-select]:visible").first();
  if (await mobileSelect.count()) { await selectOption(mobileSelect, locale); return; }
  const guestSettings = scope.locator("[data-guest-mobile-settings-trigger]:visible").first();
  if (await guestSettings.count()) { await guestSettings.click(); mobileSelect = scope.locator("[data-mobile-language-select]:visible").first(); await selectOption(mobileSelect, locale); return; }
  const mobileTrigger = scope.locator("[data-mobile-preferences-trigger]:visible").first();
  if (await mobileTrigger.count()) { await mobileTrigger.click(); mobileSelect = scope.locator("[data-mobile-language-select]:visible").first(); await selectOption(mobileSelect, locale); return; }
  const picker = scope.locator("[data-language-picker]:visible").first();
  await picker.locator("[data-language-trigger]").click();
  await picker.locator(`[role="option"][data-locale="${locale}"]`).click();
}

export async function chooseTextSize(scope: Page | Locator, size: "S" | "M" | "L") {
  let mobileSelect = scope.locator("[data-mobile-text-size-select]:visible").first();
  if (await mobileSelect.count()) { await selectOption(mobileSelect, size); return; }
  const guestSettings = scope.locator("[data-guest-mobile-settings-trigger]:visible").first();
  if (await guestSettings.count()) { await guestSettings.click(); mobileSelect = scope.locator("[data-mobile-text-size-select]:visible").first(); await selectOption(mobileSelect, size); return; }
  const mobileTrigger = scope.locator("[data-mobile-preferences-trigger]:visible").first();
  if (await mobileTrigger.count()) { await mobileTrigger.click(); mobileSelect = scope.locator("[data-mobile-text-size-select]:visible").first(); await selectOption(mobileSelect, size); return; }
  const labels = { S: /Small|Pequeño|小|Nhỏ/, M: /Standard|Mediano|標準|Tiêu chuẩn/, L: /Large|Grande|大|Lớn/ };
  await scope.locator("[data-text-size-control]:visible").getByRole("button", { name: labels[size] }).click();
}
