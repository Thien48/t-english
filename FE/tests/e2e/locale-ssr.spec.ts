import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";
import { courseCopy } from "@/i18n/courses";
import { seoCopy } from "@/i18n/seo";

const origin = "http://127.0.0.1:3100";

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", error => errors.push(error.message));
  return errors;
}

for (const locale of ["vi", "en", "es", "ja"] as const) {
  test(`server renders the ${locale} cookie locale on first paint`, async ({ page, context }) => {
    await context.addCookies([{ name: "tenglish-locale", value: locale, url: origin }]);
    const html = await (await page.request.get("/guest")).text();
    expect(html).toMatch(new RegExp(`<html[^>]*\\blang="${locale}"`));
    expect(html).toContain(courseCopy[locale].title);
    expect(html).toContain(`<title>${seoCopy[locale].guestTitle} · Tiny Steps</title>`);

    const errors = collectErrors(page);
    await page.goto("/guest");
    await expect(page.getByRole("heading", { level: 1, name: courseCopy[locale].title })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await page.waitForLoadState("networkidle");
    expect(errors.filter(text => /hydrat|#418|#423|#425/i.test(text))).toEqual([]);
  });
}

test("an invalid cookie falls back to Vietnamese", async ({ page, context }) => {
  await context.addCookies([{ name: "tenglish-locale", value: "fr", url: origin }]);
  const html = await (await page.request.get("/guest")).text();
  expect(html).toMatch(/<html[^>]*\blang="vi"/);
  expect(html).toContain(courseCopy.vi.title);
});

test("a localStorage-only choice migrates once to the cookie", async ({ page, context }) => {
  await page.addInitScript(() => { if (!document.cookie.includes("tenglish-locale=")) localStorage.setItem("tenglish-locale", "en"); });
  const errors = collectErrors(page);
  await page.goto("/guest");
  await expect(page.getByRole("heading", { level: 1, name: courseCopy.en.title })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect.poll(async () => (await context.cookies(origin)).find(cookie => cookie.name === "tenglish-locale")?.value).toBe("en");
  const cookie = (await context.cookies(origin)).find(item => item.name === "tenglish-locale");
  expect(cookie).toMatchObject({ path: "/", sameSite: "Lax", httpOnly: false });

  const html = await (await page.request.get("/guest")).text();
  expect(html).toMatch(/<html[^>]*\blang="en"/);
  expect(html).toContain(courseCopy.en.title);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: courseCopy.en.title })).toBeVisible();
  expect(errors.filter(text => /hydrat|#418|#423|#425/i.test(text))).toEqual([]);
});
