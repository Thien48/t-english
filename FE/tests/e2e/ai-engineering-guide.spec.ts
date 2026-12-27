import { expect, test } from "@playwright/test";

test("AI handbook is paginated, bookmarkable and readable", async ({ page }, testInfo) => {
  await page.goto("/guest/ai-engineering");
  await expect(page.getByRole("heading", { name: "Cẩm nang AI Engineering" })).toBeVisible();
  await page.getByRole("link", { name: /G1 Prompting/ }).click();
  await expect(page.getByRole("heading", { name: "Prompting", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Lý thuyết" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Cách vận hành" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Ví dụ thực tế/ })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("guide-topic.png"), fullPage: true });
  await page.getByRole("link", { name: "Bài tiếp theo" }).click();
  await expect(page).toHaveURL(/module=G1&topic=2$/);
  await expect(page.getByRole("navigation", { name: "Chọn chủ đề" }).locator('a[aria-current="page"]')).toHaveText("2");
  await page.reload();
  await expect(page.getByText("Chủ đề 2/4", { exact: true })).toBeVisible();
  await page.getByText("Nguồn tham khảo (8)", { exact: true }).click();
  await expect(page.getByRole("link", { name: /OpenAI · Prompt engineering/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("link", { name: "Bài trước" }).click();
  await expect(page).toHaveURL(/module=G1&topic=1$/);
  await page.getByRole("link", { name: "Mục lục" }).click();
  await expect(page.getByRole("heading", { name: "Cẩm nang AI Engineering" })).toBeVisible();
});

test("signed-in guide respects the learning shell", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/ai-engineering?module=G9&topic=6");
  await expect(page.getByRole("heading", { name: "RAG", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Bài tiếp theo" }).click();
  await expect(page).toHaveURL(/module=10&topic=1$/);
  await expect(page.getByRole("heading", { name: "Applications & production mindset" })).toBeVisible();
});
