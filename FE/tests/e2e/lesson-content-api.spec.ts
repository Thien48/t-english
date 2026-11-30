import { test, expect } from "./fixtures";
import { resolve } from "node:path";
import { getLessonContentDocuments, localizeLessonContent } from "./lesson-content-fixture";

const contentLocales = ["en", "vi", "es"] as const;
async function installLessonApi(page: import("@playwright/test").Page, options: { empty?: boolean; fail?: boolean } = {}) {
  await page.route("**/api/v1/lessons?**", async route => {
    if (options.fail) return route.fulfill({ status: 503, contentType: "application/problem+json", body: JSON.stringify({ title: "Unavailable", status: 503 }) });
    const url = new URL(route.request().url());
    const section = url.searchParams.get("section");
    const locale = url.searchParams.get("locale") ?? "en";
    const contentDocuments = await getLessonContentDocuments();
    const rows = options.empty ? [] : contentDocuments.filter(document => document.section === section).map(document => ({
      key: document.key, version: 1, section: document.section, cefr: document.cefr, format: document.format,
      bodySchemaVersion: 1, locale, title: document.key, body: localizeLessonContent(document.body, locale as typeof contentLocales[number]), resumeSchema: document.resumeSchema,
    }));
    return route.fulfill({ json: { items: rows, nextCursor: null, locale } });
  });
}

for (const locale of contentLocales) {
  for (const audience of ["guest", "home"] as const) test(`${audience} four-skill lessons load API fixtures (${locale})`, async ({ page, context }, testInfo) => {
    await installLessonApi(page);
    if (audience === "home") await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
    await page.addInitScript(value => localStorage.setItem("tenglish-locale", value), locale);
    for (const section of ["reading", "listening", "speaking", "writing"] as const) {
      await page.goto(`/${audience}/${section}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const starts = page.getByRole("button", { name: /Bắt đầu|Start|Empezar|Vào chủ đề|Open topic|Practice topic|Luyện chủ đề|Practicar tema/i });
      await expect(starts.first()).toBeVisible();
      await expect(page.getByText(/Loading|Đang tải|Cargando/)).toHaveCount(0);
      await page.screenshot({ path: resolve("/tmp", `content-006-${testInfo.project.name}-${locale}-${section}.png`) });
      await starts.first().click();
      if (section === "listening") {
        await page.getByRole("button", { name: /Vào bài nghe|Continue to listening|Continuar a la escucha/i }).click();
      }
      await expect(page.locator("main").getByRole("heading", { level: 1 })).toBeVisible();
    }
  });
}

test("lesson library respects the system dark theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await installLessonApi(page);
  await page.goto("/guest/reading");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.getByRole("button", { name: /Bắt đầu|Start|Empezar/i }).first()).toBeVisible();
  await page.screenshot({ path: resolve("/tmp", "content-006-dark-reading.png") });
});

test("lesson library shows an accessible error state when content API is unavailable", async ({ page }) => {
  await installLessonApi(page, { fail: true });
  await page.goto("/guest/reading");
  await expect(page.locator('p[role="alert"]')).toBeVisible();
});

test("lesson library shows an accessible empty state when no content is published", async ({ page }) => {
  await installLessonApi(page, { empty: true });
  await page.goto("/guest/reading");
  await expect(page.getByRole("status")).toContainText(/No reading lessons|Chưa có bài đọc|Todavía no hay lecturas/i);
});
