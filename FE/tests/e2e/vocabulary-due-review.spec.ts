import { test, expect } from "./fixtures";
import type { BrowserContext, Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { wordDueReviewCopy } from "@/i18n/word-due-review";

// VOCAB-008: home due count, Vocabulary due panel and the due-only review session (synthetic API, SM-2 on the server).
const t = wordDueReviewCopy.vi;
type Note = { id: string; term: string; due: boolean; preview: Record<"again" | "hard" | "good" | "easy", number> };

async function signedIn(page: Page, context: BrowserContext, theme = "light") {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(value => { localStorage.setItem("theme", value); localStorage.setItem("tenglish-locale", "vi"); }, theme);
}
/** Stateful word-notes API: rating a due word makes it not due; a second rating gets 409 like the real server. */
async function api(context: BrowserContext, conflictOnce = false) {
  const notes: Note[] = [
    { id: "n1", term: "harbor", due: true, preview: { again: 1, hard: 1, good: 1, easy: 1 } },
    { id: "n2", term: "journey", due: true, preview: { again: 1, hard: 15, good: 15, easy: 15 } },
    { id: "n3", term: "lantern", due: false, preview: { again: 1, hard: 6, good: 6, easy: 6 } },
  ];
  const posted: { id: string; rating: string; csrf?: string }[] = [];
  const toNote = (note: Note) => ({ id: note.id, term: note.term, ipa: `/${note.term}/`, meaningEn: `meaning of ${note.term}`, meaningVi: `nghĩa của ${note.term}`, meaningEs: "",
    example: `A ${note.term} story.`, sourceTitle: "", sourceUrl: "", licenseName: "", licenseUrl: "", translationSource: "", createdAt: "2026-11-01T00:00:00Z", partOfSpeech: "noun" });
  // REVIEW-001: the home link reads the combined overview, so the same notes are reported there.
  await context.route("**/api/v1/me/review/summary", route => route.fulfill({ json: { words: { dueToday: notes.filter(n => n.due).length, total: notes.length },
    missed: { dueToday: 0, total: 0 }, dueToday: notes.filter(n => n.due).length, today: "2026-11-18" }, headers: { "Cache-Control": "no-store" } }));
  await context.route(/\/api\/v1\/me\/word-notes(\/.*)?(\?.*)?$/, async route => {
    const request = route.request(), url = new URL(request.url());
    const headers = { "Cache-Control": "no-store" };
    if (url.pathname === "/api/v1/me/word-notes/review/summary") return route.fulfill({ json: { dueToday: notes.filter(n => n.due).length, total: notes.length, today: "2026-11-18" }, headers });
    if (url.pathname === "/api/v1/me/word-notes/review") {
      const due = notes.filter(n => n.due);
      return route.fulfill({ json: { items: due.map(note => ({ note: toNote(note), reviewPreview: note.preview })), dueToday: due.length, today: "2026-11-18" }, headers });
    }
    const review = /^\/api\/v1\/me\/word-notes\/([^/]+)\/review$/.exec(url.pathname);
    if (review && request.method() === "POST") {
      const note = notes.find(n => n.id === review[1]);
      posted.push({ id: review[1], rating: request.postDataJSON().rating, csrf: request.headers()["x-xsrf-token"] });
      if (!note) return route.fulfill({ status: 404, json: { title: "Word not found." }, headers });
      if (!note.due || (conflictOnce && posted.length === 1)) { note.due = false; return route.fulfill({ status: 409, contentType: "application/problem+json", body: JSON.stringify({ title: "Word is not due for review." }), headers }); }
      note.due = false;
      return route.fulfill({ json: { ...toNote(note), reviewDueOn: "2026-11-19", reviewIntervalDays: 1, reviewRepetitions: 1 }, headers });
    }
    if (url.pathname === "/api/v1/me/word-notes" && request.method() === "GET") return route.fulfill({ json: { items: notes.map(toNote), page: 0, size: 50, hasMore: false }, headers });
    return route.fallback();
  });
  return { notes, posted };
}
async function axe(page: Page, include: string) {
  const { violations } = await new AxeBuilder({ page }).include(include).analyze();
  expect(violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

for (const theme of ["light", "dark"]) test(`home due count leads to a due-only review session (${theme})`, async ({ page, context }) => {
  await signedIn(page, context, theme);
  const { posted } = await api(context);
  await page.goto("/home/english");
  const link = page.getByRole("link", { name: t.home(2) });
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/\/home\/vocabulary$/);
  const dialog = page.getByRole("dialog", { name: t.title });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { level: 3, name: "harbor" })).toBeVisible();
  await expect(dialog.getByText("nghĩa của harbor")).toHaveCount(0);
  await axe(page, "dialog");
  await dialog.getByRole("button", { name: t.reveal }).click();
  await expect(dialog.getByRole("region")).toBeFocused();
  await expect(dialog.getByText("nghĩa của harbor")).toBeVisible();
  await axe(page, "dialog");
  await dialog.getByRole("group", { name: t.prompt }).getByRole("button", { name: /Nhớ/ }).click();

  await expect(dialog.getByRole("heading", { level: 3, name: "journey" })).toBeVisible();
  await dialog.getByRole("button", { name: t.reveal }).click();
  await expect(dialog.getByRole("button", { name: /Dễ\s*sau 15 ngày/ })).toBeVisible();
  await page.keyboard.press("2");
  await expect(dialog.getByRole("heading", { level: 3, name: t.done })).toBeFocused();
  expect(posted).toEqual([{ id: "n1", rating: "good", csrf: "fixture-csrf" }, { id: "n2", rating: "hard", csrf: "fixture-csrf" }]);
  // "lantern" was not due and never appeared.
  await dialog.getByRole("button", { name: t.close }).last().click();
  await expect(page.getByText(t.none)).toBeVisible();
  await axe(page, "#learning-main");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("a rating already applied elsewhere is skipped, and the session ends cleanly", async ({ page, context }) => {
  await signedIn(page, context);
  await api(context, true);
  await page.goto("/home/vocabulary");
  await expect(page.getByText(t.due(2))).toBeVisible();
  await page.getByRole("button", { name: new RegExp(t.start) }).click();
  const dialog = page.getByRole("dialog", { name: t.title });
  await dialog.getByRole("button", { name: t.reveal }).click();
  await dialog.getByRole("button", { name: /Nhớ/ }).click();
  await expect(dialog.getByText(t.conflict)).toBeVisible();
  await expect(dialog.getByRole("heading", { level: 3, name: "journey" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.getByText(t.due(1))).toBeVisible();
});

test("on a phone the rating buttons are large and stay on screen", async ({ page, context }) => {
  await signedIn(page, context);
  await api(context);
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/home/vocabulary?review=due");
  const dialog = page.getByRole("dialog", { name: t.title });
  await dialog.getByRole("button", { name: t.reveal }).click();
  const buttons = dialog.getByRole("group", { name: t.prompt }).getByRole("button");
  await expect(buttons).toHaveCount(4);
  for (const button of await buttons.all()) {
    const box = (await button.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(48);
    expect(box.y + box.height).toBeLessThanOrEqual(667 + 1);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

// Review captures, written only when VOCAB008_EVIDENCE names a run directory (desktop project drives all widths).
const evidenceRun = process.env.VOCAB008_EVIDENCE;
test("review captures for the due panel and session", async ({ page, context }, info) => {
  test.skip(!evidenceRun || info.project.name !== "desktop", "Set VOCAB008_EVIDENCE to capture review screenshots");
  const { resolve } = await import("node:path");
  const dir = resolve(process.cwd(), "../docs/reviews/evidence/vocab-008", evidenceRun!);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  for (const [width, theme, size] of [[375, "light", "M"], [375, "dark", "L"], [768, "light", "M"], [1440, "light", "M"], [1440, "dark", "M"]] as const) {
    await context.unrouteAll({ behavior: "ignoreErrors" });
    await api(context);
    await page.setViewportSize({ width, height: width === 375 ? 667 : 900 });
    await page.goto("/home/english");
    await page.evaluate(({ theme, size }) => { localStorage.setItem("theme", theme); localStorage.setItem("tenglish-locale", "vi"); localStorage.setItem("tenglish-text-size", size); }, { theme, size });
    await page.reload();
    await expect(page.getByRole("link", { name: t.home(2) })).toBeVisible();
    await page.screenshot({ path: resolve(dir, `${width}-${theme}-${size}-home.png`) });
    await page.goto("/home/vocabulary");
    await expect(page.getByText(t.due(2))).toBeVisible();
    await page.screenshot({ path: resolve(dir, `${width}-${theme}-${size}-panel.png`) });
    await page.getByRole("button", { name: new RegExp(t.start) }).click();
    const dialog = page.getByRole("dialog", { name: t.title });
    await dialog.getByRole("button", { name: t.reveal }).click();
    await page.screenshot({ path: resolve(dir, `${width}-${theme}-${size}-session.png`) });
  }
});
