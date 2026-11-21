import { test, expect } from "./fixtures";
import { floatingDictionaryCopy } from "@/i18n/floating-dictionary";

const t = floatingDictionaryCopy.vi;
test("phone dictionary tab stays clear of the quiz's page-end buttons", async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "phone-only edge tab");
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/ipa"); await page.getByRole("button", { name: "Làm bài kiểm tra" }).click();
  await page.getByRole("radio", { name: /Nâng cao/ }).check(); await page.getByRole("button", { name: "Bắt đầu" }).click();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const tab = page.getByRole("button", { name: t.reveal, exact: true }); await expect(tab).toBeVisible();
  const next = page.getByRole("button", { name: "Câu sau" }); await expect(next).toBeVisible();
  const a = (await tab.boundingBox())!, b = (await next.boundingBox())!;
  const overlap = a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  expect(overlap).toBe(false);
  await page.screenshot({ path: testInfo.outputPath("edge-tab-quiz-end.png") });
  await tab.click(); await expect(page.getByRole("button", { name: t.open, exact: true })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("edge-tab-open.png") });
});
test("tab slides out a visible launcher even after scrolling down, and tucks back on the next scroll", async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "phone-only edge tab");
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/reading"); await page.getByRole("button", { name: /^Bắt đầu đọc: Repair/ }).click();
  await page.mouse.move(200, 600); await page.mouse.wheel(0, 400); await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
  await page.getByRole("button", { name: t.reveal, exact: true }).click();
  const launcher = page.getByRole("button", { name: t.open, exact: true }); await expect(launcher).toBeVisible();
  await expect(page.getByRole("button", { name: t.tuck, exact: true })).toBeVisible();
  await page.mouse.wheel(0, 300);
  await expect(page.getByRole("button", { name: t.reveal, exact: true })).toBeVisible(); await expect(page.getByRole("button", { name: t.tuck, exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: t.reveal, exact: true }).click(); await launcher.click(); await expect(page.getByRole("dialog")).toBeVisible();
});
