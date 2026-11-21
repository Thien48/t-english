import { test, expect } from "./fixtures";
import { floatingDictionaryCopy } from "@/i18n/floating-dictionary";

// UI-011: on phones the quick dictionary opens from the sticky header instead of an edge tab over the page.
const t = floatingDictionaryCopy.vi;
const headerButton = (page: import("@playwright/test").Page) => page.locator(".learning-header").getByRole("button", { name: t.open, exact: true });

test("phone header dictionary stays reachable at the quiz end without covering its buttons", async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "phone layout");
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/ipa"); await page.getByRole("button", { name: "Làm bài kiểm tra" }).click();
  await page.getByRole("radio", { name: /Nâng cao/ }).check(); await page.getByRole("button", { name: "Bắt đầu" }).click();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const button = headerButton(page); await expect(button).toBeInViewport({ ratio: 1 });
  const next = page.getByRole("button", { name: "Câu sau" }); await expect(next).toBeVisible();
  const a = (await button.boundingBox())!, b = (await next.boundingBox())!;
  expect(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height).toBe(false);
  expect(a.width).toBeGreaterThanOrEqual(44); expect(a.height).toBeGreaterThanOrEqual(44);
  // No floating launcher or edge tab remains.
  await expect(page.getByRole("button", { name: t.reveal, exact: true })).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath("header-dictionary-quiz-end.png") });
  await button.click(); await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape"); await expect(button).toBeFocused();
});

test("header dictionary opens in one tap after scrolling down a lesson", async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "phone layout");
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/reading"); await page.getByRole("button", { name: /^Bắt đầu đọc: Repair/ }).click();
  await page.mouse.move(200, 600); await page.mouse.wheel(0, 400); await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
  await headerButton(page).click(); await expect(page.getByRole("dialog")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("header-dictionary-open.png") });
});
