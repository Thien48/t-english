import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";

// VOCAB-012: signed-in learned words are read from and saved to the owner API (synthetic fixture here).
const SET = "a1-pronouns-1";

async function mockLearned(page: Page, options: { failSave?: boolean } = {}) {
  const words = new Set<string>(["you"]);
  const puts: unknown[] = [];
  await page.route("**/api/v1/me/word-sets/learned**", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === "PUT") {
      const body = request.postDataJSON() as { setId: string; word: string; learned: boolean };
      puts.push({ ...body, csrf: request.headers()["x-xsrf-token"] });
      if (options.failSave) return route.fulfill({ status: 500, contentType: "application/problem+json", body: JSON.stringify({ status: 500, title: "Error" }) });
      if (body.learned) words.add(body.word); else words.delete(body.word);
      return route.fulfill({ status: 200, json: { setId: SET, words: [...words] } });
    }
    if (url.searchParams.has("set")) return route.fulfill({ status: 200, json: { setId: SET, words: [...words] } });
    return route.fulfill({ status: 200, json: { level: "a1", counts: { [SET]: words.size, "a1-pronouns-2": 3 } } });
  });
  return puts;
}

async function signIn(page: Page, context: import("@playwright/test").BrowserContext, theme: string, size = "M") {
  await page.addInitScript(([value, text]) => { localStorage.setItem("theme", value); localStorage.setItem("tenglish-text-size", text); }, [theme, size]);
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
}

for (const theme of ["light", "dark"] as const) test(`VOCAB-012 signed-in learned words ${theme}`, async ({ page, context }, info) => {
  test.skip(info.project.name !== "desktop", "Widths are set explicitly; one project is enough.");
  test.setTimeout(120_000);
  const puts = await mockLearned(page);
  await signIn(page, context, theme, theme === "dark" ? "L" : "M");
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: width < 700 ? 812 : 900 });
    await page.goto(`/home/word-sets?set=${SET}`);
    const you = page.getByRole("checkbox", { name: "Đánh dấu đã học: you" });
    await expect(you).toBeChecked();
    await expect(page.getByText(/lưu vào tài khoản của bạn/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow ${width}`).toBe(true);
    expect((await new AxeBuilder({ page }).include("#learning-main").withTags(["wcag2a", "wcag2aa"]).analyze()).violations, `axe ${width}`).toEqual([]);
  }
  const it = page.getByRole("checkbox", { name: "Đánh dấu đã học: it" });
  await it.click(); // the mark changes after the server answers, so check() would race it
  await expect(it).toBeChecked();
  await expect(page.getByRole("progressbar", { name: "Tiến độ của bạn" })).toHaveAttribute("aria-valuetext", /^2 \/ \d+ từ$/);
  expect(puts).toEqual([{ setId: SET, word: "it", learned: true, csrf: expect.any(String) }]);
  await page.getByRole("tab", { name: "Thống kê" }).click();
  await expect(page.getByRole("tabpanel", { name: "Thống kê" })).toContainText("Đã học trong chủ đề");
  await expect(page.getByRole("tabpanel", { name: "Thống kê" })).toContainText("5 từ");
  expect(await page.evaluate(() => localStorage.getItem("tenglish.wordSets") ?? "")).not.toContain('"it"');
});

test("VOCAB-012 save failure keeps the mark and announces the error", async ({ page, context }, info) => {
  test.skip(info.project.name !== "mobile", "Phone layout covers the error row.");
  await mockLearned(page, { failSave: true });
  await signIn(page, context, "light");
  await page.goto(`/home/word-sets?set=${SET}`);
  const it = page.getByRole("checkbox", { name: "Đánh dấu đã học: it" });
  await it.click();
  await expect(page.getByRole("alert").filter({ hasText: "Chưa lưu" })).toContainText("Chưa lưu được thay đổi.");
  await expect(it).not.toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
