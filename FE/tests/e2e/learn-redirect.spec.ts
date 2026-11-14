import { test, expect } from "./fixtures";

// NAV-002: the legacy /learn dashboard is retired; IPA lives inside the learning shell.
test("legacy /learn sends guests to the guest IPA lab", async ({ page }) => {
  await page.goto("/learn");
  await expect(page).toHaveURL(/\/guest\/ipa$/);
  await expect(page.getByRole("tab", { name: /Monophthongs/ })).toBeVisible();
});

test("legacy /learn sends signed-in learners to the home IPA lab", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "1", url: "http://127.0.0.1:3100" }]);
  await page.goto("/learn");
  await expect(page).toHaveURL(/\/home\/ipa$/);
  await expect(page.getByRole("tab", { name: /Monophthongs/ })).toBeVisible();
});
