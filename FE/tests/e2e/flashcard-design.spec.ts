import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
for (const width of [375,768,1440]) for (const theme of ["light","dark"]) {
  test("single flashcard " + width + " " + theme, async ({ page, context }, info) => {
    test.skip(info.project.name !== "desktop", "Explicit viewport matrix");
    const height = width === 375 ? 844 : width === 768 ? 1024 : 900;
    await page.setViewportSize({ width, height });
    await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
    await page.addInitScript(theme => { localStorage.setItem("theme", theme); localStorage.setItem("tenglish-locale", "vi"); }, theme);
    await context.route("**/api/v1/me/word-notes**", route => route.fulfill({ json: { items:[{ id:"fixture",term:"temperature",partOfSpeech:"noun",ipa:"/ˈtemprətʃə(r)/",meaningVi:"nhiệt độ",meaningEn:"A measure of cold or heat, often measurable with a thermometer.",example:"The temperature in the room dropped nearly 20 degrees; it went from hot to cold.",createdAt:"2026-11-08T00:00:00Z" }],page:0,hasMore:false } }));
    await page.goto("/home/vocabulary");
    await page.getByRole("button", { name:/Ôn bằng flashcard/ }).click();
    const dialog = page.getByRole("dialog");
    const bounds = await dialog.boundingBox();
    expect(bounds).not.toBeNull();
    expect(Math.round(bounds!.width)).toBe(width < 640 ? width : Math.min(960, width - 40));
    if (width < 640) expect(Math.round(bounds!.height)).toBe(height);
    await expect(dialog.locator('[data-flashcard-face="front"]')).toHaveCount(1);
    await expect(dialog.getByText("noun", { exact:true })).toBeVisible();
    await expect(dialog.getByText("nhiệt độ", { exact:true })).toHaveCount(0);
    if (width < 640) {
      const card = await dialog.locator('[data-flashcard-face="front"]').boundingBox();
      const footer = await dialog.locator("footer").boundingBox();
      expect(card).not.toBeNull();
      expect(card!.y).toBeLessThan(height * 0.45);
      expect(footer!.y - (card!.y + card!.height)).toBeLessThan(40);
    }
    expect((await new AxeBuilder({ page }).include("dialog").withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze()).violations).toEqual([]);
    await page.screenshot({ path:info.outputPath("front.png") });
    await dialog.getByRole("button", { name:"Xem nghĩa",exact:true }).click();
    await expect(dialog.locator('[data-flashcard-face="back"]')).toHaveCount(1);
    await expect(dialog.locator('[data-flashcard-face="front"]')).toHaveCount(0);
    await expect(dialog.getByText("A measure of cold or heat, often measurable with a thermometer.")).toBeVisible();
    expect((await new AxeBuilder({ page }).include("dialog").withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze()).violations).toEqual([]);
    expect(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path:info.outputPath("back.png") });
    await dialog.getByRole("button", { name:"Cần ôn lại",exact:true }).click();
    await expect(dialog.locator('[data-flashcard-face="front"]')).toHaveCount(1);
    await dialog.getByRole("button", { name:"Xem nghĩa",exact:true }).click();
    await dialog.getByRole("button", { name:"Đã nhớ",exact:true }).click();
    await expect(dialog.getByRole("heading", { name:"Đã ôn hết lượt này!" })).toBeVisible();
  });
}

test("short-height mobile review remains vertically scrollable", async ({ page, context }, info) => {
  test.skip(info.project.name !== "desktop", "Short viewport check");
  await page.setViewportSize({ width: 375, height: 420 });
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(() => { localStorage.setItem("theme", "dark"); localStorage.setItem("tenglish-locale", "vi"); });
  await context.route("**/api/v1/me/word-notes**", route => route.fulfill({ json: { items:[{ id:"short",term:"instead of",partOfSpeech:"preposition",ipa:"/ɪnˈsted əv/",meaningVi:"thay vì",meaningEn:"in place of",example:"Last month, Daniel started cycling to work instead of taking the bus.",createdAt:"2026-11-08T00:00:00Z" }],page:0,hasMore:false } }));
  await page.goto("/home/vocabulary");
  await page.getByRole("button", { name:/Ôn bằng flashcard/ }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name:"Xem nghĩa",exact:true }).click();
  expect(await dialog.evaluate(node => node.scrollHeight > node.clientHeight)).toBe(true);
  await dialog.getByRole("button", { name:"Đã nhớ",exact:true }).click();
  await expect(dialog.getByRole("heading", { name:"Đã ôn hết lượt này!" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("legacy POS enrichment is automatic, retryable and retained on reopen", async ({page,context},info) => {
 test.skip(info.project.name !== "desktop", "Dedicated legacy flow");
 await context.addCookies([{name:"e2e_admin",value:"2",url:"http://127.0.0.1:3100"}]);
 await page.addInitScript(()=>{localStorage.setItem("tenglish-locale","vi");localStorage.setItem("theme","dark");});
 const note={id:"legacy",term:"temperature",ipa:"/test/",meaningEn:"a measure of heat",meaningVi:"nhiệt độ",createdAt:"2026-11-08"};
 let calls=0;
 await context.route("**/api/v1/me/word-notes**",route=>route.fulfill({json:{items:[note],page:0,hasMore:false}}));
 await context.route("**/api/v1/me/word-notes/legacy/part-of-speech",route=>{calls++;return calls===1?route.fulfill({status:503,json:{title:"Unavailable"}}):route.fulfill({json:calls===2?note:{...note,partOfSpeech:"noun"}});});
 await page.goto("/home/vocabulary");await page.getByRole("button",{name:/Ôn bằng flashcard/}).click();
 const dialog=page.getByRole("dialog");await expect(dialog.getByRole("status").filter({hasText:"Không tải được"})).toBeVisible();expect(calls).toBe(1);
 await dialog.getByRole("button",{name:"Bổ sung loại từ"}).click();await expect(dialog.getByRole("status").filter({hasText:"Chưa tìm được"})).toBeVisible();
 await dialog.getByRole("button",{name:"Bổ sung loại từ"}).click();await expect(dialog.getByText("noun",{exact:true})).toBeVisible();
 await dialog.getByRole("button",{name:"Đóng ôn từ"}).click();await page.getByRole("button",{name:/Ôn bằng flashcard/}).click();
 await expect(dialog.getByText("noun",{exact:true})).toBeVisible();expect(calls).toBe(3);
});
