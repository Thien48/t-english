import { test, expect } from "./fixtures";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { levelCheckItems, levelCheckStorageKey } from "@/features/onboarding/level-check";
import { levelCheckCopy } from "@/i18n/level-check";

// ONBOARD-001: optional first-visit level check with take, skip, retake and lesson suggestions (local only).
const t = levelCheckCopy.vi;
const PHONE = { width: 375, height: 667 };

async function prefs(page: Page, theme = "light") {
  await page.addInitScript(value => { localStorage.setItem("theme", value); localStorage.setItem("tenglish-locale", "vi"); }, theme);
}
async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page }).include("#learning-main").analyze();
  expect(violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(" ")).join(", ")}`)).toEqual([]);
}
const noHorizontalScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
/** Answer every question: `correct` lists the item indexes answered right, the rest are "I don't know yet". */
async function answer(page: Page, correct: number[]) {
  for (const [index, item] of levelCheckItems.entries()) {
    await expect(page.getByText(t.step(index + 1, levelCheckItems.length))).toBeVisible();
    const group = page.getByRole("group", { name: item.prompt });
    await group.getByRole("radio", { name: correct.includes(index) ? item.options[item.answer] : t.dontKnow, exact: true }).check();
    await page.getByRole("button", { name: index === levelCheckItems.length - 1 ? t.finish : t.next, exact: true }).click();
  }
}
const stored = (page: Page) => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? "null"), levelCheckStorageKey);

for (const theme of ["light", "dark"]) test(`guest takes the check, opens a suggested lesson and retakes (${theme})`, async ({ page }) => {
  await prefs(page, theme);
  await page.goto("/guest/english");
  const offer = page.getByRole("heading", { level: 2, name: t.offerTitle });
  await expect(offer).toBeVisible();
  await axe(page);
  await page.getByRole("button", { name: t.start }).click();
  await expect(page.getByRole("heading", { level: 1, name: t.checkTitle })).toBeFocused();
  // One question at a time; the rest of the home page is out of the way.
  await expect(page.getByRole("group", { name: levelCheckItems[0].prompt })).toBeVisible();
  await expect(page.getByRole("group", { name: levelCheckItems[1].prompt })).toHaveCount(0);
  await page.getByRole("button", { name: t.next, exact: true }).click();
  await expect(page.locator("#learning-main").getByRole("alert")).toHaveText(t.chooseFirst);
  await axe(page);
  await answer(page, [0, 1, 2, 3, 4]);

  const result = page.getByRole("heading", { level: 2, name: t.levelNames.A2 });
  await expect(result).toBeFocused();
  await expect(page.getByText(t.score(5, 8))).toBeVisible();
  expect(await stored(page)).toMatchObject({ version: 1, status: "done", level: "A2", source: "check" });
  await axe(page);
  expect(await noHorizontalScroll(page)).toBe(true);

  await page.getByRole("link", { name: /A different way to travel/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "A different way to travel" })).toBeVisible();
  await expect(page).toHaveURL(/\/guest\/reading$/);

  // The result survives navigation and reloads, and can be retaken.
  await page.goto("/guest/english");
  await expect(result).toBeVisible();
  await expect(offer).toHaveCount(0);
  await page.getByRole("button", { name: t.retake }).click();
  await answer(page, []);
  await expect(page.getByRole("heading", { level: 2, name: t.levelNames.A0 })).toBeFocused();
  await expect(page.getByRole("link", { name: new RegExp(t.soundsCourse.replace(/[()]/g, "\\$&")) })).toHaveAttribute("href", "/guest/ipa");
});

test("skipping is remembered and the check stays available", async ({ page }) => {
  await prefs(page);
  await page.goto("/guest/english");
  await page.getByRole("button", { name: t.skip }).click();
  await expect(page.getByText(t.skipped)).toBeFocused();
  await page.reload();
  await expect(page.getByText(t.skipped)).toBeVisible();
  await expect(page.getByRole("heading", { name: t.offerTitle })).toHaveCount(0);
  await page.getByRole("button", { name: t.takeNow }).click();
  await page.getByRole("button", { name: t.cancel }).click();
  await expect(page.getByText(t.skipped)).toBeFocused();
  expect(await stored(page)).toMatchObject({ status: "skipped" });
});

test("signed-in learner gets /home links and can change the level by hand", async ({ page, context }) => {
  await prefs(page);
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/english");
  await page.getByRole("button", { name: t.start }).click();
  await answer(page, levelCheckItems.map((_, index) => index));
  await expect(page.getByRole("heading", { level: 2, name: t.levelNames.B1 })).toBeFocused();
  await expect(page.getByRole("link", { name: /The North Wind and the Sun/ })).toHaveAttribute("href", "/home/listening?lesson=wind-sun");

  await page.getByRole("button", { name: t.change }).click();
  await page.getByRole("group", { name: t.changeLegend }).getByRole("button", { name: t.levelNames.A1 }).click();
  await expect(page.getByRole("heading", { level: 2, name: t.levelNames.A1 })).toBeFocused();
  await expect(page.getByText(t.manual, { exact: false })).toBeVisible();
  await page.getByRole("link", { name: /Describe your daily routine/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Describe your daily routine" })).toBeVisible();
  await expect(page).toHaveURL(/\/home\/speaking$/);
  expect(await stored(page)).toMatchObject({ level: "A1", source: "manual" });
});

test("on a phone the question and its fixed action bar fit without scrolling", async ({ page }) => {
  await prefs(page);
  await page.setViewportSize(PHONE);
  await page.goto("/guest/english");
  await page.getByRole("button", { name: t.start }).click();
  for (const index of [0, 3]) {
    if (index === 3) for (const step of [0, 1, 2]) {
      await page.getByRole("group", { name: levelCheckItems[step].prompt }).getByRole("radio", { name: t.dontKnow }).check();
      await page.getByRole("button", { name: t.next, exact: true }).click();
    }
    const next = page.locator("[data-lesson-action-bar] [data-action=primary]");
    const bar = (await page.locator("[data-lesson-action-bar]").boundingBox())!;
    const box = (await next.boundingBox())!;
    expect(await next.evaluate(el => getComputedStyle(el.closest("[data-lesson-action-bar]")!).position)).toBe("fixed");
    expect(box.height).toBeGreaterThanOrEqual(48);
    expect(bar.y + bar.height).toBeLessThanOrEqual(PHONE.height + 1);
    // The last answer option ("I don't know yet") is reachable above the bar once the question has focus.
    const group = page.getByRole("group", { name: levelCheckItems[index].prompt });
    await group.focus();
    const last = (await group.getByRole("radio", { name: t.dontKnow }).locator("xpath=..").boundingBox())!;
    expect(last.y + last.height).toBeLessThanOrEqual(bar.y + 1);
    expect(await noHorizontalScroll(page)).toBe(true);
  }
});

// V2 review captures: written only when ONBOARD001_EVIDENCE names a run directory (desktop project drives all widths).
const evidenceRun = process.env.ONBOARD001_EVIDENCE;
test("review captures for widths, themes, text sizes and locales", async ({ page }, info) => {
  test.skip(!evidenceRun || info.project.name !== "desktop", "Set ONBOARD001_EVIDENCE to capture review screenshots");
  const { resolve } = await import("node:path");
  const dir = resolve(process.cwd(), "../docs/reviews/evidence/onboard-001", evidenceRun!);
  const reduced = { reducedMotion: "reduce" as const };
  await page.emulateMedia(reduced);
  const matrix = [
    ...["light", "dark"].flatMap(theme => [375, 768, 1440].map(width => ({ theme, width, size: "M", locale: "vi" as const }))),
    ...[375, 1440].map(width => ({ theme: "light", width, size: "L", locale: "vi" as const })),
    { theme: "light", width: 375, size: "S", locale: "vi" as const },
    ...(["en", "es", "ja"] as const).map(locale => ({ theme: "light", width: 375, size: "M", locale })),
  ];
  for (const { theme, width, size, locale } of matrix) {
    const copy = levelCheckCopy[locale];
    const name = `${width}-${theme}-${size}-${locale}`;
    await page.setViewportSize({ width, height: width === 375 ? 667 : 900 });
    await page.goto("/guest/english");
    await page.evaluate(({ theme, size, locale }) => {
      localStorage.clear(); localStorage.setItem("theme", theme); localStorage.setItem("tenglish-text-size", size); localStorage.setItem("tenglish-locale", locale);
    }, { theme, size, locale });
    await page.reload();
    await expect(page.getByRole("heading", { level: 2, name: copy.offerTitle })).toBeVisible();
    await page.screenshot({ path: resolve(dir, `${name}-offer.png`) });
    await page.getByRole("button", { name: copy.start }).click();
    const item = levelCheckItems[3];
    for (let step = 0; step < 3; step++) {
      // Both A1 items right, then "I don't know yet": three correct in total gives an A1 result.
      const current = levelCheckItems[step];
      await page.getByRole("radio", { name: step < 2 ? current.options[current.answer] : copy.dontKnow, exact: true }).check();
      await page.getByRole("button", { name: copy.next, exact: true }).click();
    }
    await page.getByRole("group", { name: item.prompt }).getByRole("radio", { name: item.options[item.answer] }).check();
    await page.screenshot({ path: resolve(dir, `${name}-quiz.png`) });
    for (let step = 3; step < levelCheckItems.length; step++) {
      if (step > 3) await page.getByRole("radio", { name: copy.dontKnow }).check();
      await page.getByRole("button", { name: step === levelCheckItems.length - 1 ? copy.finish : copy.next, exact: true }).click();
    }
    await expect(page.getByRole("heading", { level: 2, name: copy.levelNames.A1 })).toBeVisible();
    await page.screenshot({ path: resolve(dir, `${name}-result.png`), fullPage: true });
    expect(await noHorizontalScroll(page)).toBe(true);
  }
});

test("on desktop the next button stays in view below the guest banner", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Desktop layout");
  await prefs(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/guest/english");
  await page.getByRole("button", { name: t.start }).click();
  for (const step of [0, 1, 2]) {
    await page.getByRole("group", { name: levelCheckItems[step].prompt }).getByRole("radio", { name: t.dontKnow }).check();
    await page.getByRole("button", { name: t.next, exact: true }).click();
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  const next = (await page.getByRole("button", { name: t.next, exact: true }).boundingBox())!;
  expect(next.y + next.height).toBeLessThanOrEqual(900);
});
