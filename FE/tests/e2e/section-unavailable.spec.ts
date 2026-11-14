import { test, expect } from "./fixtures";

// LOCALE-001: unavailable sections are hidden from navigation; direct visits get a localized notice.
for (const [locale, title, backLabel] of [["vi", "Nội dung này chưa sẵn sàng", "Về trang học"], ["en", "This section isn't ready yet", "Back to learning home"]] as const) {
  test(`hidden section shows a localized not-available state in ${locale}`, async ({ page, context }) => {
    await context.addCookies([{ name: "e2e_admin", value: "1", url: "http://127.0.0.1:3100" }]);
    // vi runs in light theme, en in dark theme, to cover both palettes.
    await page.addInitScript(value => { localStorage.setItem("tenglish-locale", value); localStorage.setItem("theme", value === "en" ? "dark" : "light"); }, locale);
    await page.goto("/home/songs");
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.locator("a[href='/home/songs'], a[href='/home/course']")).toHaveCount(0);
    const back = page.getByRole("link", { name: backLabel }); expect((await back.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    await page.screenshot({ path: test.info().outputPath(`unavailable-${locale}.png`) });
    await back.click();
    await expect(page).toHaveURL(/\/home$/);
  });
}
