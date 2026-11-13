import { test, expect } from "./fixtures";
for (const width of [375, 1440]) for (const theme of ["light", "dark"]) {
  test("shared theme cards " + width + " " + theme, async ({ page, context }, info) => {
    test.skip(info.project.name !== "desktop", "Explicit viewport matrix");
    await page.setViewportSize({ width, height: 900 });
    await context.addCookies([{ name:"e2e_admin", value:"2", url:"http://127.0.0.1:3100" }]);
    await page.addInitScript(theme => { localStorage.setItem("theme",theme); localStorage.setItem("tenglish-locale","vi"); },theme);
    await context.route("**/api/v1/me/word-notes**",route=>route.fulfill({json:{items:[{id:"surface",term:"temperature",partOfSpeech:"noun",ipa:"/test/",meaningEn:"a measure of heat",meaningVi:"nhiệt độ",createdAt:"2026-11-08"}],page:0,hasMore:false}}));
    for (const section of ["/english", "/reading", "/listening", "/ipa", "/speaking", "/vocabulary"]) {
      await page.goto("/home" + section);
      const card=page.locator("[data-app-card]").first();
      await expect(card).toBeVisible();
      await expect(card).toHaveCSS("border-top-color",theme==="dark" ? "rgb(53, 75, 62)" : "rgb(220, 230, 223)");
      await expect(card).toHaveCSS("background-color",theme==="dark" ? "rgb(24, 37, 31)" : "rgb(255, 255, 255)");
      await expect(card).toHaveCSS("background-image","none");
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      await page.screenshot({path:info.outputPath((section.slice(1)||"home")+".png")});
    }
  });
}
