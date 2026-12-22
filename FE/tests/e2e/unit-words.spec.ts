import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";

// VOCAB-009: unit word sets for guests and signed-in learners, notebook saving and the layout matrix.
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
// Inline links inside running text (the attribution line) are exempt from the target size rule, as in grammar.spec.ts.
const targets = "main button, main label:has(input[type=radio])";

for (const width of [375, 768, 1440]) for (const theme of ["light", "dark"] as const) {
  test(`unit words list, card and quiz ${width}px ${theme}`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "Explicit width matrix");
    await page.setViewportSize({ width, height: 900 });
    await vi(page, theme);
    await page.goto("/guest/unit-words");
    await expect(page.getByRole("heading", { level: 1, name: "Từ vựng theo unit" })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Mở: Unit/ })).toHaveCount(28);
    expect(await noOverflow(page)).toBe(true);
    expect(await smallTargets(page, targets)).toEqual([]);
    expect((await axe(page, "main")).violations).toEqual([]);
    if (width !== 768) await page.screenshot({ path: info.outputPath(`unit-words-list-${width}-${theme}.png`) });

    await page.getByRole("button", { name: "Mở: Unit 10 – Đồ ăn và thức uống" }).click();
    await page.getByRole("button", { name: "Hiện nghĩa" }).click();
    await expect(page.getByText("Định nghĩa tiếng Anh")).toBeVisible();
    expect(await noOverflow(page)).toBe(true);
    expect(await smallTargets(page, targets)).toEqual([]);
    expect((await axe(page, "main")).violations).toEqual([]);
    if (width !== 768) await page.screenshot({ path: info.outputPath(`unit-words-card-${width}-${theme}.png`) });

    await page.getByRole("button", { name: "Bài kiểm tra" }).click();
    await page.getByRole("button", { name: "Bắt đầu" }).click();
    await page.locator("main fieldset label").first().click();
    await page.getByRole("button", { name: "Kiểm tra", exact: true }).click();
    await expect(page.getByRole("heading", { name: /Chính xác|Chưa đúng/ })).toBeFocused();
    expect(await noOverflow(page)).toBe(true);
    expect((await axe(page, "main")).violations).toEqual([]);
    if (width !== 768) await page.screenshot({ path: info.outputPath(`unit-words-quiz-${width}-${theme}.png`) });
  });
}

test("guest studies a deep-linked unit without any save request", async ({ page }) => {
  await vi(page);
  const writes: string[] = [];
  page.on("request", request => { if (request.method() !== "GET") writes.push(`${request.method()} ${request.url()}`); });
  await page.goto("/guest/unit-words?unit=3");
  await expect(page.getByRole("heading", { level: 1, name: "Sinh hoạt hằng ngày" })).toBeVisible();
  await expect(page).toHaveURL(/\/guest\/unit-words$/);
  await expect(page.getByText("Thẻ 1/25")).toBeVisible();
  for (let index = 0; index < 3; index++) await page.getByRole("button", { name: /^Tiếp/ }).click();
  await expect(page.getByText("Thẻ 4/25")).toBeVisible();
  await expect(page.getByRole("button", { name: "Lưu vào sổ từ" })).toHaveCount(0);
  await expect(page.locator("[data-unit-word]").getByRole("link", { name: "Đăng nhập" })).toHaveAttribute("href", "/login");
  expect(writes).toEqual([]);
});

test("signed-in learner saves a unit word to the notebook at large text", async ({ page, context }, info) => {
  await vi(page, "light", "L");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  const saved: unknown[] = [];
  await context.route("**/api/v1/me/word-notes", async route => {
    if (route.request().method() !== "POST") return route.fallback();
    saved.push({ body: route.request().postDataJSON(), csrf: route.request().headers()["x-xsrf-token"] });
    await route.fulfill({ status: 201, json: { id: "fixture-note", term: "family", createdAt: "2026-11-30T00:00:00Z" }, headers: { "Cache-Control": "no-store" } });
  });
  await page.goto("/home/english");
  const menu = page.locator(".mobile-menu-button");
  if (await menu.isVisible()) await menu.click();
  await page.locator('a[href="/home/unit-words"]:visible').first().click();
  await expect(page).toHaveURL(/\/home\/unit-words$/);
  await page.getByRole("button", { name: "Mở: Unit 2 – Gia đình" }).click();
  await page.getByRole("button", { name: "Lưu vào sổ từ" }).click();
  await expect(page.getByRole("button", { name: "Đã lưu vào sổ từ" })).toBeDisabled();
  expect(saved).toEqual([{ csrf: "fixture-csrf", body: expect.objectContaining({ term: "family", meaningEs: expect.any(String), licenseName: "CC BY-SA 4.0", sourceUrl: "", partOfSpeech: "noun" }) }]);
  expect(await noOverflow(page)).toBe(true);
  if (info.project.name === "mobile") await page.screenshot({ path: info.outputPath("unit-words-card-large-text-mobile.png") });
});

// VOCAB-010: TOEIC and IELTS track sets (units 29–38) use the same page, with a collocation on each card.
for (const width of [375, 768, 1440]) for (const theme of ["light", "dark"] as const) {
  test(`track word sets list, card and quiz ${width}px ${theme}`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "Explicit width matrix");
    await page.setViewportSize({ width, height: 900 });
    await vi(page, theme);
    await page.goto("/guest/unit-words");
    await page.getByRole("radio", { name: "TOEIC (B1)" }).check({ force: true });
    await expect(page.getByRole("button", { name: /^Mở: Unit/ })).toHaveCount(10);
    await expect(page.getByText(/10 bộ · 250 từ/)).toBeVisible();
    expect(await noOverflow(page)).toBe(true);
    expect(await smallTargets(page, targets)).toEqual([]);
    expect((await axe(page, "main")).violations).toEqual([]);
    if (width !== 768) await page.screenshot({ path: info.outputPath(`track-words-list-${width}-${theme}.png`) });

    await page.getByRole("button", { name: "Mở: Unit 29 – Văn phòng và giấy tờ" }).click();
    await page.getByRole("button", { name: "Hiện nghĩa" }).click();
    await expect(page.getByText("send a memo", { exact: true })).toBeVisible();
    expect(await noOverflow(page)).toBe(true);
    expect(await smallTargets(page, targets)).toEqual([]);
    expect((await axe(page, "main")).violations).toEqual([]);
    if (width !== 768) await page.screenshot({ path: info.outputPath(`track-words-card-${width}-${theme}.png`) });

    await page.getByRole("button", { name: "Bài kiểm tra" }).click();
    await page.getByRole("button", { name: "Bắt đầu" }).click();
    await page.locator("main fieldset label").first().click();
    await page.getByRole("button", { name: "Kiểm tra", exact: true }).click();
    await expect(page.getByRole("heading", { name: /Chính xác|Chưa đúng/ })).toBeFocused();
    expect(await noOverflow(page)).toBe(true);
    expect((await axe(page, "main")).violations).toEqual([]);

    await page.goto("/guest/unit-words?unit=ielts-32");
    await expect(page.getByRole("heading", { level: 1, name: "Sức khỏe và cơ thể" })).toBeVisible();
    await expect(page.getByText("a common symptom", { exact: true })).toBeHidden(); // UI-016: collocations are on the back
    await page.getByRole("button", { name: "Hiện nghĩa" }).click();
    await expect(page.getByText("a common symptom", { exact: true })).toBeVisible();
    expect(await noOverflow(page)).toBe(true);
    expect((await axe(page, "main")).violations).toEqual([]);
    if (width !== 768) await page.screenshot({ path: info.outputPath(`track-words-ielts-${width}-${theme}.png`) });
  });
}

test("signed-in learner saves a TOEIC word to the notebook (it joins the review queue) at large text", async ({ page, context }) => {
  await vi(page, "light", "L");
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  const saved: unknown[] = [];
  await context.route("**/api/v1/me/word-notes", async route => {
    if (route.request().method() !== "POST") return route.fallback();
    saved.push({ body: route.request().postDataJSON(), csrf: route.request().headers()["x-xsrf-token"] });
    await route.fulfill({ status: 201, json: { id: "fixture-note", term: "memo", createdAt: "2026-12-02T00:00:00Z" }, headers: { "Cache-Control": "no-store" } });
  });
  await page.goto("/home/unit-words?unit=toeic-29");
  await expect(page.getByRole("heading", { level: 1, name: "Văn phòng và giấy tờ" })).toBeVisible();
  await page.getByRole("button", { name: "Lưu vào sổ từ" }).click();
  await expect(page.getByRole("button", { name: "Đã lưu vào sổ từ" })).toBeDisabled();
  expect(saved).toEqual([{ csrf: "fixture-csrf", body: expect.objectContaining({ term: "memo", meaningEs: expect.any(String), sourceTitle: "TSL 1.2 – T-English TOEIC words", licenseName: "CC BY-SA 4.0", sourceUrl: "", partOfSpeech: "noun" }) }]);
  expect(await noOverflow(page)).toBe(true);
});
