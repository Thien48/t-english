import { test, expect } from "./fixtures";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { prosodyDrills } from "@/features/ipa/prosody";
import { prosodyCopy } from "@/i18n/prosody";

// IPA-009: stress and linking drills inside the IPA page. Session-only, browser voice, local recording.
const t = prosodyCopy.vi;
const signIn = (context: import("@playwright/test").BrowserContext) => context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
async function stubVoice(page: Page) {
  await page.addInitScript(() => {
    class Utterance { lang = ""; rate = 1; onend: (() => void) | null = null; onerror: (() => void) | null = null; constructor(public text: string) {} }
    const spoken: string[] = []; (window as unknown as { __spoken: string[] }).__spoken = spoken;
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: Utterance });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { speak(utterance: Utterance) { spoken.push(utterance.text); setTimeout(() => utterance.onend?.(), 50); }, cancel() {} } });
  });
}
async function openDrills(page: Page, root: "/home" | "/guest") {
  await page.goto(`${root}/ipa`);
  await page.getByRole("button", { name: t.open }).click();
  await expect(page.getByRole("heading", { level: 1, name: t.title })).toBeFocused();
}

test("a signed-in learner completes a linking drill with feedback, then returns to the IPA page", async ({ page, context, progress, completions }) => {
  await signIn(context); await stubVoice(page);
  await openDrills(page, "/home");
  const drill = prosodyDrills.find(item => item.id === "linking-sounds")!;
  await page.getByRole("button", { name: `${t.start}: ${drill.title.vi}` }).click();
  for (const [index, item] of drill.items.entries()) {
    await expect(page.getByRole("heading", { level: 2, name: t.question.linkSound })).toBeFocused();
    await page.getByRole("button", { name: t.listen }).click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken.at(-1))).toBe(item.speak);
    await page.getByRole("radio", { name: item.options[index === 0 ? (item.answer + 1) % 3 : item.answer], exact: true }).check();
    await page.getByRole("button", { name: t.check }).click();
    const feedback = page.getByRole("status").filter({ hasText: item.reveal });
    await expect(feedback).toBeFocused();
    await expect(feedback).toContainText(index === 0 ? t.incorrect : t.correct);
    await page.getByRole("button", { name: index === drill.items.length - 1 ? t.finish : t.next }).click();
  }
  await expect(page.getByRole("heading", { level: 2, name: t.result(drill.items.length - 1, drill.items.length) })).toBeFocused();
  await page.getByRole("button", { name: t.title }).first().click();
  await expect(page.getByRole("button", { name: `${t.start}: ${drill.title.vi}` })).toBeFocused();
  await page.getByRole("button", { name: t.back }).click();
  await expect(page.getByRole("button", { name: t.open })).toBeFocused();
  expect(progress.requests.filter(request => request.method !== "GET")).toEqual([]);
  expect(progress.lessonCredits).toEqual([]);
  expect(completions.requests.filter(request => request.method !== "GET")).toEqual([]);
});

test("guests can use the drills without an account", async ({ page }) => {
  await stubVoice(page);
  await openDrills(page, "/guest");
  await page.getByRole("button", { name: new RegExp(`^${t.start}:`) }).first().click();
  await expect(page.getByRole("button", { name: t.listen })).toBeVisible();
});

for (const theme of ["light", "dark"] as const) test(`drill list and an item pass axe and fit at 375 and 1440 (${theme})`, async ({ page, context }, info) => {
  test.skip(info.project.name !== "desktop", "sets its own viewports");
  await signIn(context); await stubVoice(page);
  await page.addInitScript(value => localStorage.setItem("theme", value), theme);
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await openDrills(page, "/home");
    expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).include("main").analyze()).violations).toEqual([]);
    await page.getByRole("button", { name: new RegExp(`^${t.start}:`) }).nth(9).click(); // weak forms: highlighted target word
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: t.check }).click();
    expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).include("main").analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const control of await page.locator("main button:visible, main label:visible").all()) {
      const box = await control.boundingBox();
      if (box) expect(box.height, await control.innerText()).toBeGreaterThanOrEqual(44);
    }
  }
});

test("review captures: 375/768/1440, light/dark, S/M/L, reduced motion", async ({ page, context }, info) => {
  test.skip(info.project.name !== "desktop", "capture matrix");
  test.setTimeout(180_000);
  await signIn(context); await stubVoice(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [375, 768, 1440]) for (const theme of ["light", "dark"] as const) for (const size of ["S", "M", "L"] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/home/ipa");
    await page.evaluate(({ theme, size }) => { localStorage.setItem("theme", theme); localStorage.setItem("tenglish-text-size", size); }, { theme, size });
    await page.reload();
    await page.getByRole("button", { name: t.open }).click();
    if (size === "M") await page.evaluate(() => { (document.activeElement as HTMLElement | null)?.blur(); scrollTo(0, 0); }); await page.screenshot({ path: info.outputPath(`list-${width}-${theme}.png`), fullPage: true });
    await page.getByRole("button", { name: new RegExp(`^${t.start}:`) }).nth(2).click(); // noun-verb pairs with a context sentence
    await page.getByRole("radio").nth(1).check();
    await page.getByRole("button", { name: t.check }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width} ${theme} ${size}`).toBe(true);
    await page.evaluate(() => { (document.activeElement as HTMLElement | null)?.blur(); scrollTo(0, 0); }); await page.screenshot({ path: info.outputPath(`item-${width}-${theme}-${size}.png`), fullPage: true });
  }
  for (const locale of ["en", "es", "ja"] as const) {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto("/home/ipa");
    await page.evaluate(value => localStorage.setItem("tenglish-locale", value), locale);
    await page.reload();
    await page.getByRole("button", { name: prosodyCopy[locale].open }).click();
    await expect(page.getByRole("heading", { level: 1, name: prosodyCopy[locale].title })).toBeVisible();
    await page.evaluate(() => { (document.activeElement as HTMLElement | null)?.blur(); scrollTo(0, 0); }); await page.screenshot({ path: info.outputPath(`list-375-${locale}.png`), fullPage: true });
  }
});
