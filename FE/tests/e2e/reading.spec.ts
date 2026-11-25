import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
import { showReadingSection } from "./listening-sections";
import { goToStep } from "./lesson-steps";

test("reading remains protected", async ({ page }) => {
  await page.goto("/home/reading");
  await expect(page).toHaveURL(/\/login$/);
});

test("read, review and retry without submitting learning records", async ({ page, context, progress }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/reading");
  await page.getByRole("button", { name: /Bắt đầu đọc: A morning/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  // Inline translation: sentence mode puts the Vietnamese line under each English sentence.
  await page.getByRole("button", { name: "Theo câu", exact: true }).click();
  await expect(page.getByText("Cô đến lúc chín giờ và gọi một tách trà.")).toBeVisible();
  await showReadingSection(page, "questions");
  // One question per step (UI-010): Check appears once every question has an answer.
  const check = page.getByRole("button", { name: "Kiểm tra đáp án" }), next = page.getByRole("button", { name: "Câu tiếp", exact: true });
  await expect(check).toHaveCount(0);
  await page.getByRole("radio", { name: "A cup of tea", exact: true }).focus();
  await page.keyboard.press("Space");
  await next.click();
  await page.getByRole("radio", { name: "At nine o’clock", exact: true }).focus();
  await page.keyboard.press("ArrowDown");
  await next.click();
  await page.getByRole("radio", { name: "To look for birds", exact: true }).check();
  await check.click();
  await expect(page.getByRole("heading", { name: "Kết quả lượt luyện: 3/3" })).toBeFocused();
  const review = page.getByRole("region", { name: "Kết quả lượt luyện: 3/3", exact: true });
  await review.focus();
  await expect(review).toBeFocused();
  expect((await new AxeBuilder({ page }).include('section[aria-labelledby="reading-lesson-title"]').analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: testInfo.outputPath("reading-light.png"), fullPage: true });
  await page.getByRole("button", { name: "Luyện lại" }).click();
  await expect(check).toHaveCount(0);
  await expect(next).toBeVisible();
  await expect(page.getByRole("radio", { name: "A cup of tea", exact: true })).not.toBeChecked();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Đọc một chút, hiểu nhiều hơn" })).toBeVisible();
  expect(progress.requests.filter(request => request.method !== "GET")).toEqual([]);
});

for (const locale of ["en", "es"] as const) test(`reading support works in ${locale} and dark mode`, async ({ page, context }, testInfo) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(value => { localStorage.setItem("tenglish-locale", value); localStorage.setItem("theme", "dark"); }, locale);
  await page.goto("/home/reading");
  await page.getByRole("radio", { name: "A2", exact: true }).check();
  await expect(page.getByRole("button", { name: /A morning at the café/ })).toHaveCount(0);
  await page.getByRole("button", { name: /A different way to travel/ }).click();
  if (locale === "en") await page.getByText("View summary", { exact: true }).click();
  else { await page.getByRole("button", { name: "Por párrafo", exact: true }).click(); await expect(page.getByText(/^El mes pasado, Daniel empezó/)).toBeVisible(); }
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAttribute("lang", "en");
  expect((await new AxeBuilder({ page }).include('section[aria-labelledby="reading-lesson-title"]').analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: testInfo.outputPath("reading-dark.png"), fullPage: true });
});

test("review questions remain keyboard-scrollable in both themes and text sizes", async ({ page, context }, info) => {
  test.setTimeout(90_000);
  test.skip(info.project.name !== "desktop", "Matrix sets its own desktop/mobile viewports");
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  for (const width of [375, 1440]) for (const theme of ["light", "dark"]) for (const size of ["M", "L"]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/home/reading");
    await page.evaluate(({ theme, size }) => { localStorage.setItem("theme", theme); localStorage.setItem("tenglish-text-size", size); }, { theme, size });
    await page.reload();
    await expect(page.locator("html")).toHaveClass(new RegExp(theme));
    await expect(page.locator("html")).toHaveAttribute("data-text-size", size);
    await page.getByRole("button", { name: /Bắt đầu đọc: A morning/ }).click();
    await showReadingSection(page, "questions");
    for (const [index, answer] of ["A cup of tea", "At nine o’clock", "To look for birds"].entries()) { await goToStep(page, index + 1); await page.getByRole("radio", { name: answer, exact: true }).check(); }
    await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
    // The review replaces the stepped form; its pane (desktop) or the page (phone) scrolls by keyboard.
    const questions = page.getByRole("region", { name: /^Kết quả lượt luyện:/ });
    await questions.focus();
    await expect(questions).toBeFocused();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(questions).toBeFocused();
    // On desktop the questions pane around the review is the scroll container (UI-010).
    const scrollable = await questions.evaluate(node => node.parentElement!.scrollHeight > node.parentElement!.clientHeight);
    if (scrollable) {
      await page.keyboard.press("End");
      await expect.poll(() => questions.evaluate(node => node.parentElement!.scrollTop)).toBeGreaterThan(0);
    }
    expect((await new AxeBuilder({ page }).include('section[aria-labelledby="reading-lesson-title"]').analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `../docs/reviews/evidence/arch-002-ui-2026-11-15/reading-review-${width}-${theme}-${size}.png`, fullPage: true });
  }
});
