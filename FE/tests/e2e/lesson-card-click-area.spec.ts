import { test, expect } from "./fixtures";

// The whole shared list card opens its lesson, not only the row that holds the action (UI-04).
for (const section of ["grammar", "listening", "reading", "writing", "speaking", "tests", "unit-words", "ielts-words"])
  test(`the whole ${section} card is the click area`, async ({ page, context }) => {
    await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
    await page.addInitScript(() => localStorage.setItem("tenglish-locale", "vi"));
    await page.goto(`/home/${section}`);
    const action = page.locator("main button[data-card-link]").first();
    await expect(action).toBeEnabled();
    const card = page.locator("main [data-app-card]").filter({ has: page.locator("button[data-card-link]") }).first();
    const title = (await card.getByRole("heading").first().boundingBox())!;
    await page.mouse.click(title.x + 8, title.y + 8);
    await expect(action).toHaveCount(0);
  });
