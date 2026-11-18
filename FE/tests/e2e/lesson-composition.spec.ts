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
    const start = page.getByRole("button", { name: /^Bắt đầu đọc:/ }).first();
    // The entire card, including its title, activates the single semantic button.
    const title = await start.locator("..").getByRole("heading").boundingBox();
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
    const launcher = page.locator("aside").getByRole("button").filter({ has: page.locator("svg.lucide-book-open") });
    if (width === 375) {
      // Phones (≤560px) keep the dictionary as a tab tucked against the right edge at ~38% height, clear of
      // page-end controls, instead of hiding it on scroll (see dictionary-edge-tab.spec.ts).
      await expect(page.getByRole("button", { name: "Hiện nút từ điển", exact: true })).toBeVisible();
      await page.evaluate(() => window.scrollBy(0, -120));
      await expect(launcher).toBeVisible();
    }
    if (await launcher.count() && await launcher.isVisible()) {
      const box = await launcher.boundingBox();
      expect(box!.y + box!.height).toBeLessThanOrEqual(884);
    }
  }
});
