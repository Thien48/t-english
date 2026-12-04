import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";
import { test, expect } from "./fixtures";

// UI-016: Words by unit cards are two-sided flashcards (front: word, IPA, part of speech, level, audio; back: meaning,
// definition, collocation, example). Captures are written only when UI016_EVIDENCE names a run directory.
const evidenceRun = process.env.UI016_EVIDENCE;
const evidence = evidenceRun ? resolve(process.cwd(), "../docs/reviews/evidence/ui-016", evidenceRun) : undefined;
if (evidence) mkdirSync(evidence, { recursive: true });

const prefs = (page: Page, theme = "light", size = "M") => page.addInitScript(value => {
  localStorage.setItem("theme", value.theme); localStorage.setItem("tenglish-locale", "vi"); localStorage.setItem("tenglish-text-size", value.size);
  const spoken: string[] = []; Object.assign(window, { __spoken: spoken });
  Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { cancel() {}, getVoices: () => [], speak(utterance: { text: string }) { spoken.push(utterance.text); } } });
  Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: class { lang = ""; rate = 1; voice = null; constructor(public text: string) {} } });
}, { theme, size });
const axe = (page: Page) => new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
const face = (page: Page, side: "front" | "back") => page.locator(`[data-face="${side}"]`);
const flipped = (page: Page) => page.locator("[data-flipped]");
/** A tap on the card face away from any visible control (the IPA text), as a learner would. */
async function tapFace(page: Page, target: Locator) {
  const box = (await target.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}
/** Neither face clips its text: every face is as tall as its content. */
const clipped = (page: Page) => page.locator("[data-face]").evaluateAll(nodes => nodes.filter(node => node.scrollHeight > node.clientHeight + 1).map(node => node.getAttribute("data-face")));

test("a tap on the face turns the card, audio does not, focus follows and Next starts on the front", async ({ page }) => {
  await prefs(page);
  await page.goto("/guest/unit-words?unit=toeic-29");
  await expect(page.getByRole("heading", { level: 2, name: "memo" })).toBeVisible();
  await expect(face(page, "back")).toBeHidden();
  await expect(page.getByText("send a memo", { exact: true })).toBeHidden();

  await page.getByRole("button", { name: "Nghe: memo" }).click();
  expect(await page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken)).toEqual(["memo"]);
  await expect(flipped(page)).toHaveCount(0);

  await tapFace(page, face(page, "front").locator("[lang=en-GB]"));
  await expect(flipped(page)).toHaveCount(1);
  await expect(page.getByText("send a memo", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Ẩn nghĩa" })).toBeFocused();
  await expect(face(page, "front")).toBeHidden();
  await expect(page.getByRole("button", { name: "Nghe: memo" })).toHaveCount(0);
  expect((await axe(page)).violations).toEqual([]);

  await page.keyboard.press("Enter");
  await expect(flipped(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Hiện nghĩa" })).toBeFocused();
  await expect(face(page, "back")).toBeHidden();

  await page.keyboard.press("Space");
  await expect(flipped(page)).toHaveCount(1);
  await page.getByRole("button", { name: /^Tiếp/ }).click();
  await expect(page.getByText("Thẻ 2/25")).toBeVisible();
  // The next word's back is never painted: the new card mounts on its front.
  await expect(flipped(page)).toHaveCount(0);
  await expect(face(page, "back")).toBeHidden();
  await expect(face(page, "front").getByRole("heading", { level: 2 })).not.toHaveText("memo");
});

test("with reduced motion the faces swap without a turn", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await prefs(page);
  await page.goto("/guest/unit-words?unit=toeic-29");
  const faces = face(page, "front").locator("xpath=..");
  await expect(face(page, "front")).toBeVisible();
  expect(await faces.evaluate(node => getComputedStyle(node).transitionDuration.split(",").every(value => parseFloat(value) < 0.001))).toBe(true);
  await page.getByRole("button", { name: "Hiện nghĩa" }).click();
  // No wait: the swap is immediate.
  expect(await face(page, "front").evaluate(node => getComputedStyle(node).visibility)).toBe("hidden");
  expect(await face(page, "back").evaluate(node => getComputedStyle(node).visibility)).toBe("visible");
});

test("signed-in learners can save from either face", async ({ page, context }) => {
  await prefs(page);
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await context.route("**/api/v1/me/word-notes", route => route.request().method() === "POST"
    ? route.fulfill({ status: 201, json: { id: "fixture-note", term: "memo", createdAt: "2026-12-04T00:00:00Z" }, headers: { "Cache-Control": "no-store" } })
    : route.fallback());
  await page.goto("/home/unit-words?unit=toeic-29");
  await expect(page.getByRole("button", { name: "Lưu vào sổ từ" })).toBeVisible();
  await page.getByRole("button", { name: "Hiện nghĩa" }).click();
  await page.getByRole("button", { name: "Lưu vào sổ từ" }).click();
  await expect(page.getByRole("button", { name: "Đã lưu vào sổ từ" })).toBeDisabled();
  await expect(flipped(page)).toHaveCount(1);
});

test("on a 375x667 phone the card fits between the sticky layers and nothing clips at L", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "phone layout");
  await page.setViewportSize({ width: 375, height: 667 });
  for (const size of ["M", "L"]) {
    await prefs(page, "light", size);
    await page.goto("/guest/unit-words?unit=ielts-32");
    await expect(face(page, "front")).toBeVisible();
    for (const side of ["front", "back"] as const) {
      if (side === "back") await page.getByRole("button", { name: "Hiện nghĩa" }).click();
      await expect(face(page, side)).toBeVisible();
      expect(await clipped(page)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (size === "M") {
        // Scrolled to the card, it fits between the sticky lesson bar and the fixed action bar (scroll-economy rule).
        // Two passes: the lesson bar only sticks once the page has scrolled past its resting place.
        for (let pass = 0; pass < 2; pass++) {
          const bar = (await page.locator("[data-lesson-back-bar]").boundingBox())!, box = (await face(page, side).boundingBox())!;
          await page.evaluate(by => window.scrollBy({ top: by, behavior: "instant" }), box.y - (bar.y + bar.height) - 4);
        }
        const card = (await face(page, side).boundingBox())!, bar = (await page.locator("[data-lesson-action-bar]:visible").last().boundingBox())!;
        const lesson = (await page.locator("[data-lesson-back-bar]").boundingBox())!;
        expect(card.y).toBeGreaterThanOrEqual(lesson.y + lesson.height - 1);
        expect(card.y + card.height).toBeLessThanOrEqual(bar.y + 1);
      }
    }
  }
});

test("dark theme keeps both faces accessible", async ({ page }) => {
  await prefs(page, "dark");
  await page.goto("/guest/unit-words?unit=ielts-32");
  await expect(face(page, "front")).toBeVisible();
  expect((await axe(page)).violations).toEqual([]);
  await page.getByRole("button", { name: "Hiện nghĩa" }).click();
  await expect(face(page, "back")).toBeVisible();
  expect((await axe(page)).violations).toEqual([]);
});

test("review captures at 375/768/1440, light/dark, S/M/L", async ({ page }, info) => {
  test.skip(!evidence || info.project.name !== "desktop", "Set UI016_EVIDENCE to capture review screenshots");
  for (const width of [375, 768, 1440]) for (const theme of ["light", "dark"]) for (const size of ["S", "M", "L"]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : width === 768 ? 1024 : 667 });
    await prefs(page, theme, size);
    await page.goto("/guest/unit-words?unit=toeic-29");
    await expect(face(page, "front")).toBeVisible();
    await page.screenshot({ path: resolve(evidence!, `${width}-${theme}-${size}-front.png`) });
    await page.getByRole("button", { name: "Hiện nghĩa" }).click();
    await expect(face(page, "back")).toBeVisible();
    await expect(face(page, "front")).toBeHidden();
    await page.screenshot({ path: resolve(evidence!, `${width}-${theme}-${size}-back.png`) });
  }
});
