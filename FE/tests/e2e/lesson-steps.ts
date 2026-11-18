import type { Locator, Page } from "@playwright/test";
import { lessonStepsCopy } from "@/i18n/lesson-steps";

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** UI-010 question navigator: open the question with visible number `n` (any interface locale). */
export async function goToStep(scope: Page | Locator, n: number) {
  const names = Object.values(lessonStepsCopy).map(copy => escape(copy.question(n)));
  await scope.getByRole("button", { name: new RegExp(`^(${names.join("|")})(,|$)`) }).click();
}

/** The navigator itself, for counting the questions of a stepped set. */
export function stepNavigator(scope: Page | Locator) {
  const names = Object.values(lessonStepsCopy).map(copy => escape(copy.navigator));
  return scope.getByRole("navigation", { name: new RegExp(`^(${names.join("|")})$`) });
}
