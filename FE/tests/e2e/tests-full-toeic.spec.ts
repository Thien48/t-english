import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";

// COURSE-004-AC2: the full-length TOEIC Listening & Reading test (200 items) for a guest, with the layout matrix for V2.
const axe = (page: Page) => new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const smallTargets = (page: Page) => page.locator("main button, main label:has(input[type=radio])").evaluateAll(nodes => nodes.filter(node => {
  const box = node.getBoundingClientRect();
  return box.width > 0 && (box.width < 44 || box.height < 44);
}).map(node => node.textContent));
const setup = (page: Page, theme: "light" | "dark", size?: "L") => page.addInitScript(({ theme, size }) => {
  localStorage.setItem("theme", theme); localStorage.setItem("tenglish-locale", "vi");
  if (size) localStorage.setItem("tenglish-text-size", size);
}, { theme, size });

async function check(page: Page, name: string, info: { outputPath: (name: string) => string }) {
  expect(await noOverflow(page)).toBe(true);
  expect(await smallTargets(page)).toEqual([]);
  expect((await axe(page)).violations).toEqual([]);
  await page.screenshot({ path: info.outputPath(`${name}.png`) });
}

for (const width of [375, 768, 1440]) for (const theme of ["light", "dark"] as const) {
  test(`full TOEIC ${width}px ${theme}`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "Explicit width matrix");
    await page.setViewportSize({ width, height: 900 });
    await setup(page, theme, width === 375 ? "L" : undefined);
    await page.goto("/guest/tests?full=toeic");
    await expect(page.getByRole("radio", { name: "TOEIC" })).toBeChecked();
    await expect(page.getByRole("radio", { name: "Academic" })).toHaveCount(0);
    await expect(page.getByText(/200 câu trong 7 Part/)).toBeVisible();
    await check(page, `full-toeic-setup-${width}-${theme}`, info);

    await page.getByRole("button", { name: "Làm đề đầy đủ" }).click();
    await expect(page.getByRole("heading", { level: 1, name: /Câu 1\/100/ })).toBeVisible();
    await expect(page.getByText("45:00")).toBeVisible();
    await expect(page.getByRole("img", { name: "Tranh cho câu 1" })).toBeVisible();
    await check(page, `full-toeic-listening-${width}-${theme}`, info);

    await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
    await page.getByRole("button", { name: /Sang phần/ }).click();
    await expect(page.getByText("75:00")).toBeVisible();
    await expect(page.getByText(/expense reports by Friday/)).toBeVisible();
    await check(page, `full-toeic-reading-${width}-${theme}`, info);

    await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
    await page.getByRole("button", { name: "Có, nộp bài" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Kết quả" })).toBeFocused();
    await expect(page.getByText("Đúng 0/200 câu")).toBeVisible();
    await expect(page.getByText("TOEIC Part 1", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("TOEIC Part 7", { exact: true }).first()).toBeVisible();
    await check(page, `full-toeic-result-${width}-${theme}`, info);
  });
}

test("the course's full-test unit opens the TOEIC full test", async ({ page }) => {
  await setup(page, "light");
  await page.goto("/guest/tests?full=toeic");
  const start = page.getByRole("button", { name: "Làm đề đầy đủ" });
  await start.focus(); await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: /Câu 1\/100/ })).toBeVisible();
});
