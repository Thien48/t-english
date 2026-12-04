import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";

// TEST-001: checkpoints, timed mock sections and the session error log for a guest, with the layout matrix.
const axe = (page: Page, include: string) => new AxeBuilder({ page }).include(include).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const smallTargets = (page: Page, selector: string) => page.locator(selector).evaluateAll(nodes => nodes.filter(node => {
  const box = node.getBoundingClientRect();
  return box.width > 0 && (box.width < 44 || box.height < 44);
}).map(node => node.textContent || node.getAttribute("aria-label")));
const vi = (page: Page, theme: "light" | "dark" = "light", size?: "L") => page.addInitScript(({ theme, size }) => {
  localStorage.setItem("theme", theme); localStorage.setItem("tenglish-locale", "vi");
  if (size) localStorage.setItem("tenglish-text-size", size);
}, { theme, size });
const targets = "main button, main label:has(input[type=radio])";

for (const width of [375, 768, 1440]) for (const theme of ["light", "dark"] as const) {
  test(`tests page, checkpoint and results ${width}px ${theme}`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "Explicit width matrix");
    await page.setViewportSize({ width, height: 900 });
    await vi(page, theme);
    await page.goto("/guest/tests");
    await expect(page.getByRole("heading", { level: 1, name: "Checkpoint và thi thử" })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Làm checkpoint:/ })).toHaveCount(6);
    expect(await noOverflow(page)).toBe(true);
    expect(await smallTargets(page, targets)).toEqual([]);
    expect((await axe(page, "main")).violations).toEqual([]);
    if (width !== 768) await page.screenshot({ path: info.outputPath(`tests-list-${width}-${theme}.png`) });

    await page.getByRole("button", { name: "Làm checkpoint: Checkpoint sau unit 12" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Câu 1/20" })).toBeVisible();
    expect(await noOverflow(page)).toBe(true);
    expect(await smallTargets(page, targets)).toEqual([]);
    expect((await axe(page, "main")).violations).toEqual([]);
    if (width !== 768) await page.screenshot({ path: info.outputPath(`tests-question-${width}-${theme}.png`) });
    await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Nộp bài này?" })).toBeVisible();
    await page.getByRole("button", { name: "Có, nộp bài" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Kết quả" })).toBeFocused();
    expect(await noOverflow(page)).toBe(true);
    expect((await axe(page, "main")).violations).toEqual([]);
    if (width !== 768) await page.screenshot({ path: info.outputPath(`tests-result-${width}-${theme}.png`) });
  });
}

test("a guest takes the exam-mode Reading section on a controlled clock and logs the missed questions", async ({ page }) => {
  await vi(page);
  await page.clock.install();
  await page.goto("/guest/tests");
  await page.getByRole("button", { name: "Thi thử" }).click();
  await page.getByRole("radio", { name: "Thi", exact: true }).check({ force: true });
  await page.getByRole("radio", { name: "Chỉ phần Đọc" }).check({ force: true });
  await page.getByRole("button", { name: "Bắt đầu" }).click();
  await expect(page.getByText("15:00")).toBeVisible();
  await expect(page.getByRole("button", { name: "Tạm dừng đồng hồ" })).toHaveCount(0);
  await page.clock.runFor(8 * 60_000);
  await expect(page.getByText("Đã qua một nửa thời gian.")).toBeVisible();
  await page.clock.runFor(6 * 60_000 + 1000);
  await expect(page.getByText("Còn một phút.")).toBeVisible();
  await page.clock.runFor(60_000);
  await expect(page.getByRole("heading", { level: 1, name: "Kết quả" })).toBeVisible();
  await expect(page.getByText("Hết giờ. Bài của bạn đã được nộp.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Nhãn sẵn sàng" })).toBeVisible();
  await page.getByRole("button", { name: "Thêm tất cả câu sai vào sổ lỗi" }).click();
  await page.getByRole("button", { name: "Về trang bài kiểm tra" }).first().click();
  await page.getByRole("button", { name: /^Sổ lỗi \(/ }).click();
  await expect(page.getByRole("heading", { name: "Sổ lỗi", level: 2 })).toBeVisible();
  await expect(page.getByRole("link", { name: /Luyện đọc/ }).first()).toHaveAttribute("href", "/guest/reading");
  expect((await axe(page, "main")).violations).toEqual([]);
});

test("practice mode pauses the clock and asks before finishing", async ({ page }) => {
  await vi(page);
  await page.clock.install();
  await page.goto("/guest/tests");
  await page.getByRole("button", { name: "Thi thử" }).click();
  await page.getByRole("radio", { name: "Chỉ phần Nghe" }).check({ force: true });
  await page.getByRole("button", { name: "Bắt đầu" }).click();
  await expect(page.getByText("12:00")).toBeVisible();
  await page.clock.runFor(5000);
  await expect(page.getByText("11:55")).toBeVisible();
  await page.getByRole("button", { name: "Tạm dừng đồng hồ" }).click();
  await page.clock.runFor(30_000);
  await expect(page.getByText("11:55")).toBeVisible();
  await expect(page.getByText("Đồng hồ đang tạm dừng")).toBeVisible();
  await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Nộp bài này?" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Phát âm thanh" })).toBeVisible();
  await page.getByRole("button", { name: "Làm tiếp" }).click();
  await expect(page.getByRole("heading", { name: "Nộp bài này?" })).toHaveCount(0);
});

test("large text on a phone keeps the question, timer and actions reachable", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "Phone layout only");
  await vi(page, "dark", "L");
  await page.goto("/guest/tests");
  await page.getByRole("button", { name: "Thi thử" }).click();
  await page.getByRole("radio", { name: "Chỉ phần Đọc" }).check({ force: true });
  await page.getByRole("button", { name: "Bắt đầu" }).click();
  await expect(page.getByText(/^\d+:\d{2}$/)).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  await expect(page.locator("[data-action=primary]").first()).toBeInViewport();
  expect(await smallTargets(page, targets)).toEqual([]);
});
