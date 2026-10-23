import { test, expect } from "./fixtures";

test("learner restores a checkpoint, completes it, and sees translated progress", async ({ page, context, progress }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/history");
  const language = page.getByRole("combobox").first();
  await language.selectOption("en");

  await expect(page.getByRole("heading", { name: "Your progress" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your learning streak" })).toBeVisible();
  const streakSummary = page.getByRole("heading", { name: "Your learning streak" }).locator("..");
  await expect(streakSummary.locator("dl > div").nth(0).locator("strong")).toHaveText("0");
  await expect(streakSummary.locator("dl > div").nth(1).locator("strong")).toHaveText("3");
  await expect(page.getByText("America/New_York", { exact: true })).toBeVisible();
  await expect(page.getByText("This timezone stays fixed while your streak is active.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Short i", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Exercise history" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Choose the short i sound" })).toBeVisible();
  await expect(page.getByText("Score: 100%")).toBeVisible();
  const resume = page.getByRole("button", { name: "Resume lesson" });
  await resume.focus();
  await expect(resume).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("practice.sound-2");
  await expect(page.getByRole("status")).toContainText("2");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await language.selectOption("vi");
  await expect(page.getByRole("heading", { name: "Tiến độ học tập" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Âm i ngắn", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Chọn âm i ngắn" })).toBeVisible();
  await language.selectOption("es");
  await expect(page.getByRole("heading", { name: "Tu progreso" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "i corta" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Elige el sonido i corto" })).toBeVisible();
  await language.selectOption("en");

  await page.getByRole("button", { name: "Mark complete" }).click();
  await expect(page.getByRole("status")).toContainText("Progress saved.");
  await expect(page.getByText("Completed")).toBeVisible();
  await expect(page.getByRole("button", { name: "Mark complete" })).toHaveCount(0);
  expect(progress.requests.some(request => request.method === "PUT"
    && request.path.endsWith("00000000-0000-0000-0000-000000000123")
    && JSON.stringify(request.body) === JSON.stringify({ expectedVersion: 3, percentage: 100, resumePosition: null }))).toBe(true);
});

test("shows empty and unauthenticated progress states accessibly", async ({ page, context, progress }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  progress.mode = "empty";
  await page.goto("/home/history");
  await page.getByRole("combobox").first().selectOption("en");
  await expect(page.getByText("You have no saved lesson progress yet.")).toBeVisible();

  progress.mode = "unauthenticated";
  await page.reload();
  await page.getByRole("combobox").first().selectOption("en");
  await expect(page.getByText("Your session has expired")).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
  await expect(page.getByText("Short i")).toHaveCount(0);
});

test("recovers from an unavailable progress API and keeps the layout within the viewport", async ({ page, context, progress }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  progress.mode = "unavailable";
  await page.goto("/home/history");
  await page.getByRole("combobox").first().selectOption("en");
  await expect(page.getByText("Progress could not be loaded")).toBeVisible();
  progress.mode = "success";
  await page.getByRole("alert").filter({ hasText: "Progress could not be loaded" })
    .getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { name: "Short i", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("private progress redirects an anonymous visitor to sign in", async ({ page }) => {
  await page.goto("/home/history");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
});
