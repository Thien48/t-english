import type { Locator } from "@playwright/test";
export async function selectOption(target: Locator, value: string) {
  await target.click();
  await target.page().locator('[role="option"][data-select-value="' + value + '"]').click();
}
