import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { irregularVerbsCopy } from "@/i18n/irregular-verbs";
import { floatingDictionaryCopy } from "@/i18n/floating-dictionary";
import { endingPronunciationCopy } from "@/i18n/ending-pronunciation";
import { irregularVerbs } from "@/features/irregular-verbs/verbs";
import { revealDictionaryLauncher } from "./dictionary-launcher";

// VOCAB-016: the irregular verb table (static data, no API) and the verb forms in the quick dictionary.
// Review captures (V2) go to docs/reviews/evidence/VOCAB-016/<run>/ when VOCAB016_RUN is set.
const t = irregularVerbsCopy.vi;
const clean = async (page: Page, include = "main") => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "no horizontal page scroll").toBe(true);
  expect((await new AxeBuilder({ page }).include(include).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
};

for (const theme of ["light", "dark"] as const) test(`irregular verbs: search any form, filter a group (${theme})`, async ({ page }) => {
  const writes: string[] = []; page.on("request", request => { if (request.method() !== "GET") writes.push(request.url()); });
  await page.addInitScript(value => { localStorage.setItem("theme", value); localStorage.setItem("tenglish-locale", "vi"); }, theme);
  await page.goto("/guest/irregular-verbs");
  await expect(page.getByRole("heading", { level: 1, name: t.title })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: t.count(irregularVerbs.length, irregularVerbs.length) })).toBeVisible();
  await clean(page);
  const search = page.getByRole("searchbox", { name: t.searchLabel });
  await search.fill("went");
  await expect(page.getByRole("row", { name: /^go\b/ })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: t.count(1, irregularVerbs.length) })).toBeVisible();
  await search.fill("walked");
  await expect(page.getByText(t.empty("walked"))).toBeVisible();
  await page.getByRole("button", { name: t.clear }).click();
  await expect(search).toHaveValue("");
  const group = page.getByRole("button", { name: t.groups.aaa.name, exact: true });
  await group.focus(); await page.keyboard.press("Enter");
  await expect(group).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("table")).toHaveCount(1);
  await expect(page.getByRole("row", { name: /^cut\b/ })).toBeVisible();
  // The listen buttons are real touch targets.
  const listen = (await page.getByRole("button", { name: /^Nghe: / }).first().boundingBox())!;
  expect(listen.width).toBeGreaterThanOrEqual(44); expect(listen.height).toBeGreaterThanOrEqual(44);
  await clean(page);
  expect(writes).toEqual([]);
});

test("irregular verbs appear in the navigation and in the quick dictionary", async ({ page, context }) => {
  const f = floatingDictionaryCopy.vi, e = endingPronunciationCopy.vi;
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(() => localStorage.setItem("tenglish-locale", "vi"));
  await page.route("**/api/v1/dictionary**", route => route.fulfill({ status: 503, headers: { "Cache-Control": "no-store" }, body: "" }));
  await page.goto("/home/ipa");
  await (await revealDictionaryLauncher(page, "vi")).click();
  await page.getByRole("button", { name: e.dictionary, exact: true }).click();
  await page.getByRole("textbox", { name: f.label }).fill("gone");
  await page.getByRole("button", { name: f.search, exact: true }).click();
  const box = page.getByRole("region", { name: t.dictionaryTitle });
  await expect(box).toContainText("go · went · gone");
  await clean(page, "[data-floating-dictionary-panel]");
  await box.getByRole("link", { name: t.dictionaryOpen }).click();
  await expect(page).toHaveURL(/\/home\/irregular-verbs$/);
  await expect(page.getByRole("heading", { level: 1, name: t.title })).toBeVisible();
  await expect(page.locator("[data-floating-dictionary-panel]")).toHaveCount(0);
});

test("review captures for widths, themes, text sizes and locales", async ({ page, context }, info) => {
  test.skip(!process.env.VOCAB016_RUN || info.project.name !== "desktop", "Set VOCAB016_RUN to capture; one project is enough.");
  test.setTimeout(300_000);
  const out = resolve(__dirname, "../../../docs/reviews/evidence/VOCAB-016", process.env.VOCAB016_RUN ?? "local"); mkdirSync(out, { recursive: true });
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.route("**/api/v1/dictionary**", route => route.fulfill({ status: 503, headers: { "Cache-Control": "no-store" }, body: "" }));
  const shots: { width: number; theme: "light" | "dark"; size: "S" | "M" | "L"; locale: "vi" | "en" | "es" | "ja" }[] = [];
  for (const theme of ["light", "dark"] as const) for (const width of [375, 768, 1440]) shots.push({ width, theme, size: "M", locale: "vi" });
  for (const width of [375, 1440]) shots.push({ width, theme: "light", size: "L", locale: "vi" });
  shots.push({ width: 375, theme: "light", size: "S", locale: "vi" });
  for (const locale of ["en", "es", "ja"] as const) shots.push({ width: 375, theme: "light", size: "M", locale });
  for (const shot of shots) {
    await page.addInitScript(({ theme, size, locale }) => { localStorage.setItem("theme", theme); localStorage.setItem("tenglish-text-size", size); localStorage.setItem("tenglish-locale", locale); }, shot);
    await page.setViewportSize({ width: shot.width, height: shot.width < 700 ? 844 : 900 });
    const name = `${shot.width}-${shot.theme}-${shot.size}-${shot.locale}`;
    await page.goto("/home/irregular-verbs");
    await expect(page.getByRole("heading", { level: 1, name: irregularVerbsCopy[shot.locale].title })).toBeVisible();
    await page.screenshot({ path: resolve(out, `${name}-table.png`) });
    await page.getByRole("searchbox").fill("went");
    await page.screenshot({ path: resolve(out, `${name}-search.png`) });
    await (await revealDictionaryLauncher(page, shot.locale)).click();
    await page.getByRole("button", { name: endingPronunciationCopy[shot.locale].dictionary, exact: true }).click();
    await page.getByRole("textbox", { name: floatingDictionaryCopy[shot.locale].label }).fill("bought");
    await page.getByRole("button", { name: floatingDictionaryCopy[shot.locale].search, exact: true }).click();
    await expect(page.locator("[data-floating-dictionary-panel]").getByRole("region", { name: irregularVerbsCopy[shot.locale].dictionaryTitle })).toBeVisible();
    await expect(page.locator("[data-floating-dictionary-panel]").getByRole("alert")).toBeVisible();
    await page.screenshot({ path: resolve(out, `${name}-dictionary.png`) });
  }
});
