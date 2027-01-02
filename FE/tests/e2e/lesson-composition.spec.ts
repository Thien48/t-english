import { test, expect } from "./fixtures";

for (const theme of ["light", "dark"]) test(`lesson selection composition ${theme}`, async ({ page, context }, info) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(value => { localStorage.setItem("theme", value); localStorage.setItem("tenglish-locale", "vi"); }, theme);
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const base of ["home", "guest"]) for (const section of ["reading", "listening"]) {
      await page.goto(`/${base}/${section}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const start = page.getByRole("button", { name: section === "reading" ? /^Bắt đầu đọc:/ : /^Bắt đầu nghe:/ }).first();
      await expect(start).toBeVisible();
      const target = section === "reading" ? start.locator(".."): start;
      expect((await target.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: info.outputPath(`${base}-${section}-${width}.png`) });
    }
  }
});

for (const theme of ["light", "dark"]) test(`reading compact study flow ${theme}`, async ({ page, context }, info) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(value => { localStorage.setItem("theme", value); localStorage.setItem("tenglish-locale", "vi"); }, theme);
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/home/reading");
    const start = page.getByRole("button", { name: "Bắt đầu đọc: A morning at the café", exact: true });
    await expect(start).toBeVisible(); // PERF-001: the section chunk loads after hydration
    // The entire card, including its title, activates the single semantic button.
    await start.scrollIntoViewIfNeeded();
    const title = await start.locator("xpath=ancestor::*[.//h2][1]").getByRole("heading").boundingBox();
    await page.mouse.click(title!.x + 12, title!.y + 12);
    const passage = page.locator("[data-reading-passage]");
    await expect(passage.getByRole("button", { name: "arrives", exact: true })).toHaveCount(1);
    const vocabulary = page.locator("details").filter({ has: page.locator("dl") });
    await expect(vocabulary).not.toHaveAttribute("open");
    // Stepped questions (UI-010): the primary action reads "next" until every question has an answer.
    await expect(page.locator("[data-lesson-action-bar] [data-action=primary]")).toHaveText(/Câu tiếp/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(`reading-session-${width}-${theme}.png`), fullPage: true });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    // UI-011: the dictionary stays reachable in the sticky header at the end of the lesson, covering nothing.
    const launcher = page.locator(".learning-header").getByRole("button", { name: "Mở tra từ nhanh", exact: true });
    await expect(launcher).toBeInViewport({ ratio: 1 });
    const box = (await launcher.boundingBox())!, header = (await page.locator(".learning-header").boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(header.y + header.height);
  }
});
