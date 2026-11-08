import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";
for (const theme of ["light", "dark"]) for (const width of [320,375,430,768,1024,1440]) {
  test("vocabulary lazy senses " + width + " " + theme, async ({ page, context }, info) => {
    test.skip(info.project.name !== "desktop", "Explicit viewport coverage");
    await page.setViewportSize({ width, height: 900 });
    await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
    await page.addInitScript(theme => { localStorage.setItem("theme", theme); localStorage.setItem("tenglish-locale", "en"); }, theme);
    await context.route("**/api/v1/me/word-notes**", route => route.fulfill({ json: { items: [{ id: "test-word", term: "run", ipa: "/rʌn/", meaningEn: "To move quickly", meaningVi: "chạy", example: "I run every morning.", sourceTitle: "", sourceUrl: "", licenseUrl: "" }], page:0,hasMore:false } }));
    let requests = 0;
    await context.route("**/api/v1/dictionary/senses**", route => { requests++; return route.fulfill({ json: { senses: [{ id: "operate", partOfSpeech: "verb", definition: "To operate", example: "The machine runs." }, ...Array.from({ length: 7 }, (_, index) => ({ id: "long-" + index, partOfSpeech: "noun", definition: "A long dictionary definition with several clauses explaining the meaning in context. ".repeat(5), translation: "Nghĩa tham khảo từ dữ liệu kiểm thử.", example: "This is a controlled example sentence." }))] } }); });
    await page.goto("/home/vocabulary");
    await expect(page.getByRole("heading", { name: "run", exact:true })).toBeVisible();
    expect(requests).toBe(0);
    const search = page.getByRole("searchbox");
    await search.fill("no-match");
    await expect(page.getByRole("heading", { name: "run", exact: true })).toHaveCount(0);
    await search.fill("");
    await expect(page.getByRole("heading", { name: "run", exact: true })).toBeVisible();
    { await page.getByRole("button", { name: "View details" }).click(); await expect(page.getByRole("dialog")).toBeVisible(); expect(requests).toBe(0); }
    const bounds = (await page.getByRole("dialog").boundingBox())!;
    if (width < 640) expect(bounds.height).toBeGreaterThanOrEqual(900 * .95);
    else { expect(bounds.width).toBeLessThanOrEqual(900); expect(Math.abs(bounds.x + bounds.width / 2 - width / 2)).toBeLessThan(2); }
    await page.getByRole("tab", { name: "Other meanings" }).click();
    await expect(page.getByText("To operate").filter({ visible:true })).toBeVisible();
    expect(requests).toBe(1);
    await page.getByRole("tab", { name: "Meaning & examples" }).click();
    await page.getByRole("tab", { name: "Other meanings" }).click();
    expect(requests).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const footer = page.getByRole("dialog").locator("footer");
    const footerBefore = (await footer.boundingBox())!;
    await page.getByRole("tabpanel").evaluate(node => { node.scrollTop = node.scrollHeight; });
    expect((await footer.boundingBox())!.y).toBeCloseTo(footerBefore.y, 1);
    expect(await page.getByRole("dialog").evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath("vocabulary.png") });
    { expect((await new AxeBuilder({ page }).include("dialog").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]); await page.keyboard.press("Escape"); await expect(page.getByRole("dialog")).toHaveCount(0); await expect(page.getByRole("button", { name: "View details" })).toBeFocused(); }
  });
}
