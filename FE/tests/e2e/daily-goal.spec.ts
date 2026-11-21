import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
import { dailyGoalCopy } from "@/i18n/daily-goal";

// PROGRESS-006: the daily goal card on the signed-in English home.
const t = dailyGoalCopy.vi;
const signIn = (context: import("@playwright/test").BrowserContext) => context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);

test("a learner sets a goal on Home and sees today's progress", async ({ page, context, progress }) => {
  await signIn(context);
  progress.dailyGoal = { goal: null, completedToday: 1, learningDate: "2026-11-21" };
  await page.goto("/home/english");
  const card = page.getByRole("region", { name: t.title });
  await card.getByRole("button", { name: t.option(2) }).click();
  await expect(card.getByText(t.remaining(1))).toBeVisible();
  await expect(card.getByRole("progressbar", { name: t.progress(1, 2) })).toBeVisible();
  expect(progress.dailyGoalWrites).toEqual([{ goal: 2 }]);
  await page.reload();
  await expect(page.getByRole("region", { name: t.title }).getByText(t.progress(1, 2))).toBeVisible();
});

test("guests do not see or request the daily goal", async ({ page, progress }) => {
  await page.goto("/guest/english");
  await expect(page.getByRole("region", { name: t.title })).toHaveCount(0);
  expect(progress.requests.filter(request => request.path.includes("daily-goal"))).toEqual([]);
});

for (const theme of ["light", "dark"] as const) test(`the card passes axe, fits and keeps 44px targets (${theme})`, async ({ page, context, progress }, info) => {
  test.skip(info.project.name !== "desktop", "sets its own viewports");
  await signIn(context);
  await page.addInitScript(value => localStorage.setItem("theme", value), theme);
  for (const [width, goal] of [[375, null], [1440, 2]] as const) {
    progress.dailyGoal = { goal, completedToday: 2, learningDate: "2026-11-21" };
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/home/english");
    const card = page.getByRole("region", { name: t.title });
    await expect(card).toBeVisible();
    expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).include("main").analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const button of await card.getByRole("button").all()) expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.evaluate(() => scrollTo(0, 0));
    await card.screenshot({ path: info.outputPath(`daily-goal-${width}-${theme}.png`) });
  }
});
