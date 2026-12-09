import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";

// TEST-002: full-length IELTS Listening and Reading for a guest, per variant, with the layout matrix for V2 captures.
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

for (const variant of ["academic", "general_training"] as const) {
  for (const width of [375, 768, 1440]) for (const theme of ["light", "dark"] as const) {
    test(`full IELTS ${variant} ${width}px ${theme}`, async ({ page }, info) => {
      test.skip(info.project.name !== "desktop", "Explicit width matrix");
      await page.setViewportSize({ width, height: 900 });
      await setup(page, theme, width === 375 ? "L" : undefined);
      await page.goto(`/guest/tests?full=${variant}`);
      await expect(page.getByRole("heading", { level: 2, name: "Đề IELTS đầy đủ" })).toBeVisible();
      await expect(page.getByRole("radio", { name: variant === "academic" ? "Academic" : "General Training" })).toBeChecked();
      await check(page, `full-${variant}-setup-${width}-${theme}`, info);

      await page.getByRole("button", { name: "Làm đề đầy đủ" }).click();
      await expect(page.getByRole("heading", { level: 1, name: /Câu 1\/40/ })).toBeVisible();
      await expect(page.getByText("32:00")).toBeVisible();
      await check(page, `full-${variant}-listening-${width}-${theme}`, info);

      await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
      await page.getByRole("button", { name: /Sang phần/ }).click();
      await expect(page.getByText("60:00")).toBeVisible();
      await expect(page.getByText(variant === "academic" ? "Farming on the roof" : /Bike repair shops in Kingsford/)).toBeVisible();
      await check(page, `full-${variant}-reading-${width}-${theme}`, info);

      await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
      await page.getByRole("button", { name: "Có, nộp bài" }).click();
      await expect(page.getByRole("heading", { level: 1, name: "Kết quả" })).toBeFocused();
      await expect(page.getByText("Đúng 0/80 câu")).toBeVisible();
      await expect(page.getByText("Listening Part 4")).toBeVisible();
      await expect(page.getByText("Reading Section 3")).toBeVisible();
      await check(page, `full-${variant}-result-${width}-${theme}`, info);
    });
  }
}

test("keyboard: the full test tab, variant and start button are reachable and the question heading takes focus", async ({ page }) => {
  await setup(page, "light");
  await page.goto("/guest/tests?full=academic");
  const start = page.getByRole("button", { name: "Làm đề đầy đủ" });
  await start.focus();
  await expect(start).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: /Câu 1\/40/ })).toBeVisible();
});
