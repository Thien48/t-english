import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";
import { allGrammarPoints as grammarPoints, phase2GrammarPoints } from "@/features/grammar/points";

// GRAMMAR-001: A1–A2 grammar for guests and signed-in learners, every drill type, deep links and the layout matrix.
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

for (const width of [375, 768, 1440]) for (const theme of ["light", "dark"] as const) {
  test(`grammar library, rule and drill ${width}px ${theme}`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "Explicit width matrix");
    await page.setViewportSize({ width, height: 900 });
    await vi(page, theme);
    await page.goto("/guest/grammar");
    await expect(page.getByRole("heading", { level: 1, name: "Ngữ pháp A1–B2" })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Mở:/ })).toHaveCount(grammarPoints.length);
    expect(await noOverflow(page)).toBe(true);
    expect(await smallTargets(page, "main button, main input[type=search], main label:has(input[type=radio])")).toEqual([]);
    expect((await axe(page, "main")).violations).toEqual([]);
    if (width !== 768) await page.screenshot({ path: info.outputPath(`grammar-library-${width}-${theme}.png`) });

    await page.getByRole("button", { name: "Mở: Thì hiện tại hoàn thành" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Thì hiện tại hoàn thành" })).toBeVisible();
    expect(await noOverflow(page)).toBe(true);
    expect((await axe(page, "main")).violations).toEqual([]);
    if (width !== 768) await page.screenshot({ path: info.outputPath(`grammar-rule-${width}-${theme}.png`), fullPage: true });

    await page.getByRole("button", { name: /Luyện tập · 8 bài tập/ }).click();
    await page.getByRole("radio", { name: "Did" }).check({ force: true });
    await page.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(page.getByRole("heading", { name: "Chưa đúng" })).toBeFocused();
    expect(await noOverflow(page)).toBe(true);
    expect(await smallTargets(page, "main button, main label:has(input[type=radio])")).toEqual([]);
    expect((await axe(page, "main")).violations).toEqual([]);
    if (width !== 768) await page.screenshot({ path: info.outputPath(`grammar-drill-${width}-${theme}.png`) });
  });
}

test("guest completes every drill type and retries the missed one", async ({ page }) => {
  await vi(page);
  await page.goto("/guest/grammar?point=grammar.a1.to-be");
  await expect(page.getByRole("heading", { level: 1, name: "Động từ to be" })).toBeVisible();
  await expect(page).toHaveURL(/\/guest\/grammar$/);
  await page.getByRole("button", { name: /Luyện tập · 8 bài tập/ }).click();
  const check = () => page.getByRole("button", { name: "Kiểm tra" }).click();
  const next = () => page.getByRole("button", { name: /^Tiếp/ }).click();
  const choose = (name: string) => page.locator("label", { has: page.getByRole("radio", { name, exact: true }) }).click();

  await choose("is"); await check(); await expect(page.getByRole("heading", { name: "Chính xác" })).toBeVisible(); await next();
  await choose("Are"); await check(); await next();
  await choose("is"); await check(); await expect(page.getByRole("heading", { name: "Chưa đúng" })).toBeVisible(); await next();
  await page.getByRole("textbox", { name: "Câu trả lời" }).fill("am"); await check();
  await expect(page.getByRole("heading", { name: "Chính xác" })).toBeVisible(); await next();
  await page.getByRole("textbox", { name: "Câu trả lời" }).fill("are not"); await page.getByRole("textbox", { name: "Câu trả lời" }).press("Enter");
  await expect(page.getByRole("heading", { name: "Chính xác" })).toBeVisible(); await next();
  for (const word of ["Is", "your", "teacher", "from", "London?"]) await page.getByRole("button", { name: `Thêm “${word}”` }).click();
  await check(); await expect(page.getByRole("heading", { name: "Chính xác" })).toBeVisible(); await next();
  await choose("My parents is"); await check(); await expect(page.getByText("My parents are very kind to our neighbours.")).toBeVisible(); await next();
  await choose("He is teacher there."); await check(); await page.getByRole("button", { name: "Xem kết quả" }).click();

  await expect(page.getByRole("heading", { name: "Kết quả: Đúng 7/8 câu" })).toBeFocused();
  await page.getByRole("button", { name: "Làm lại các câu sai" }).click();
  await expect(page.getByText("Câu 1/1")).toBeVisible();
  await choose("are"); await check(); await page.getByRole("button", { name: "Xem kết quả" }).click();
  await expect(page.getByRole("heading", { name: "Kết quả: Đúng 1/1 câu" })).toBeVisible();
});

test("signed-in learner reaches grammar from the sidebar and keeps it working at large text", async ({ page, context }, info) => {
  await vi(page, "light", "L");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/english");
  const menu = page.locator(".mobile-menu-button");
  if (await menu.isVisible()) await menu.click();
  await page.locator('a[href="/home/grammar"]:visible').first().click();
  await expect(page).toHaveURL(/\/home\/grammar$/);
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "L");
  await page.getByRole("button", { name: "Mở: Câu điều kiện loại 0 và loại 1" }).click();
  await page.getByRole("button", { name: /Luyện tập/ }).click();
  await expect(page.getByText("Câu 1/8")).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  if (info.project.name === "mobile") await page.screenshot({ path: info.outputPath("grammar-drill-large-text-mobile.png") });
});

// GRAMMAR-002: B1–B2 points are reviewed (no draft badge); every drill type, including sentence transformation, works for a guest.
for (const theme of ["light", "dark"] as const) {
  test(`guest finishes a B2 point with all five drill types (${theme})`, async ({ page }) => {
    await vi(page, theme);
    const point = phase2GrammarPoints.find(entry => entry.id === "grammar.b2.mixed-conditionals")!;
    await page.goto("/guest/grammar");
    await page.getByRole("radio", { name: "B2" }).check({ force: true });
    await expect(page.getByRole("button", { name: /^Mở:/ })).toHaveCount(phase2GrammarPoints.filter(entry => entry.cefr === "B2").length);
    await page.getByRole("button", { name: "Mở: Câu điều kiện hỗn hợp" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Câu điều kiện hỗn hợp" })).toBeVisible();
    await expect(page.getByText("Bản nháp: đang chờ giáo viên duyệt")).toHaveCount(0);
    expect(await noOverflow(page)).toBe(true);
    expect((await axe(page, "main")).violations).toEqual([]);
    await page.getByRole("button", { name: /Luyện tập · 10 bài tập/ }).click();
    const check = () => page.getByRole("button", { name: "Kiểm tra" }).click();
    for (const [index, drill] of point.drills.entries()) {
      const body = drill.item.body;
      if (body.kind === "choice") await page.locator("label", { has: page.getByRole("radio", { name: body.options[body.answer], exact: true }) }).click();
      else if (body.kind === "gap") await page.getByRole("textbox", { name: "Câu trả lời" }).fill(body.accepted[0]);
      else if (body.kind === "order") for (const word of body.accepted[0]) await page.getByRole("button", { name: `Thêm “${word}”`, disabled: false }).first().click();
      if (drill.mode === "transform") { await expect(page.getByRole("heading", { name: "Viết lại câu" })).toBeVisible(); expect((await axe(page, "main")).violations).toEqual([]); }
      await check();
      await expect(page.getByRole("heading", { name: "Chính xác" })).toBeVisible();
      expect(await noOverflow(page)).toBe(true);
      await page.getByRole("button", { name: index === point.drills.length - 1 ? "Xem kết quả" : /^Tiếp/ }).click();
    }
    await expect(page.getByRole("heading", { name: "Kết quả: Đúng 10/10 câu" })).toBeFocused();
    expect((await axe(page, "main")).violations).toEqual([]);
  });
}

test("a B1 point opens from a deep link and large text on a phone keeps the drill usable", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "Phone layout only");
  await vi(page, "dark", "L");
  await page.goto("/guest/grammar?point=grammar.b1.second-third-conditionals");
  await expect(page.getByRole("heading", { level: 1, name: "Câu điều kiện loại 2 và loại 3" })).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  await page.getByRole("button", { name: /Luyện tập · 10 bài tập/ }).click();
  expect(await noOverflow(page)).toBe(true);
  await expect(page.locator("[data-action=primary]").first()).toBeInViewport();
  expect(await smallTargets(page, "main button, main label:has(input[type=radio])")).toEqual([]);
});

// CONTENT-015: the A1 step-by-step theory at every width, both themes and the largest text size.
for (const width of [375, 768, 1440]) for (const theme of ["light", "dark"] as const) {
  test(`A1 step-by-step theory ${width}px ${theme}, large text`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "Explicit width matrix");
    await page.setViewportSize({ width, height: 900 });
    await vi(page, theme, "L");
    await page.goto("/guest/grammar");
    await page.getByRole("button", { name: "Mở: Động từ to be" }).click();
    const theory = page.getByRole("region", { name: "Học từng bước" });
    await expect(theory.getByRole("heading", { name: "Bước 1: Ba dạng: am, is, are" })).toBeVisible();
    await expect(theory.getByRole("heading", { name: "Mẹo nhớ" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Học từng bước", "Ví dụ", "Lỗi thường gặp", "Tóm tắt"]);
    expect(await noOverflow(page)).toBe(true);
    expect((await axe(page, "main")).violations).toEqual([]);
    if (width !== 768) await page.screenshot({ path: info.outputPath(`grammar-theory-${width}-${theme}.png`), fullPage: true });
  });
}
