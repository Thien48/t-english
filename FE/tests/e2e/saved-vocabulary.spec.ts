import { test, expect } from "./fixtures";

test("saved vocabulary supports locale, keyboard save, and removal", async ({ page, context, progress }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/vocabulary");
  const language = page.getByRole("combobox").first();
  await language.selectOption("en");
  await expect(page.getByRole("heading", { name: "Your vocabulary collection" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "clear" })).toBeVisible();
  await language.selectOption("es");
  await expect(page.getByText("fácil de entender")).toBeVisible();
  await language.selectOption("en");

  const input = page.getByLabel("Vocabulary ID");
  await input.fill("00000000-0000-0000-0000-000000000789");
  await input.press("Enter");
  await expect(page.getByRole("status")).toHaveText("Vocabulary saved.");
  expect(progress.requests.some(request => request.method === "PUT")).toBe(true);

  const remove = page.getByRole("button", { name: "Remove" });
  await remove.focus(); await expect(remove).toBeFocused(); await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "clear" })).toHaveCount(0);
  await expect.poll(() => progress.requests.some(request => request.method === "DELETE")).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("saved vocabulary retries failure and hides data when unauthenticated", async ({ page, context, progress }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  progress.mode = "unavailable"; await page.goto("/home/vocabulary");
  await page.getByRole("combobox").first().selectOption("en");
  await expect(page.getByText("Saved vocabulary could not be loaded.")).toBeVisible();
  progress.mode = "success"; await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { name: "clear" })).toBeVisible();
  progress.mode = "unauthenticated"; await page.reload();
  await expect(page.getByText(/Your session has expired/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "clear" })).toHaveCount(0);
});
