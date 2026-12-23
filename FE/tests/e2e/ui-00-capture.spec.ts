import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import type { BrowserContext, Page } from "@playwright/test";
import { test, expect } from "./fixtures";
import { learningSections } from "@/features/home/navigation";
import { listeningCopy } from "@/i18n/listening";
import { listeningLessons } from "@/features/listening/catalog";
import { speakingCopy } from "@/i18n/speaking";
import { writingCopy } from "@/i18n/writing";
import { writingLessons } from "@/features/writing/lessons";
import { wordQuizCopy } from "@/i18n/word-quiz";

test.skip(!process.env.UI_CAPTURE, "Baseline capture is opt in");
const out = resolve(__dirname, "../../../docs/reviews/evidence/UI-00");
type Screen = { name: string; path: string; admin?: boolean; before?: (page: Page, context: BrowserContext) => Promise<void>; open?: (page: Page) => Promise<void> };
const screens: Screen[] = [
  { name: "home", path: "/home" },
  { name: "home-english", path: "/home/english" },
  { name: "history", path: "/home/history" },
  { name: "profile", path: "/home/profile" },
  ...learningSections.filter(item => item.available).map(item => ({ name: "list-" + item.slug, path: "/home/" + item.slug })),
  { name: "admin", path: "/admin", admin: true },
  { name: "admin-accounts", path: "/admin/accounts", admin: true, before: async page => {
    await page.route("**/api/v1/admin/accounts**", route => route.fulfill({ status: 200, json: { page: 0, size: 20, total: 1, hasMore: false, items: [{ id: "00000000-0000-0000-0000-000000000002", email: "learner@example.test", displayName: "E2E Learner", status: "active", roles: ["USER"], createdAt: "2026-10-02T00:00:00Z" }] } }));
  } },
  { name: "grammar-exercise", path: "/home/grammar", open: async page => {
    await page.getByRole("button", { name: /^Mở:/ }).first().click();
    await page.getByRole("button", { name: /Luyện tập · 8 bài tập/ }).click();
    await page.getByRole("radio").first().press("Space");
    await page.getByRole("button", { name: "Kiểm tra", exact: true }).click();
  } },
  { name: "listening-exercise", path: "/home/listening", open: async page => {
    const lesson = listeningLessons[0];
    await page.getByRole("radio", { name: lesson.level, exact: true }).check();
    await page.getByRole("button", { name: listeningCopy.vi.start + ": " + lesson.title, exact: true }).click();
    await page.getByRole("button", { name: "Vào bài nghe", exact: true }).click();
  } },
  { name: "reading-exercise", path: "/home/reading", open: async page => {
    await page.getByRole("button", { name: /Bắt đầu đọc: A morning/ }).click();
  } },
  { name: "speaking-exercise", path: "/home/speaking", open: async page => {
    await page.getByRole("button", { name: speakingCopy.vi.open + ": Introduce yourself" }).click();
  } },
  { name: "writing-exercise", path: "/home/writing", open: async page => {
    await page.getByRole("button", { name: writingCopy.vi.start + ": " + writingLessons[1].title.vi }).click();
  } },
  { name: "vocabulary-exercise", path: "/home/vocabulary", before: async (_page, context) => {
    await context.route("**/api/v1/me/word-notes**", route => route.fulfill({ status: 200, json: { items: ["apple", "river", "house", "cloud", "flower", "chair"].map((term, i) => ({ term, id: "word-" + i, ipa: "/test/", meaningEn: "English " + term, meaningVi: "Nghĩa " + term, meaningEs: "Español " + term, example: "An example of " + term + ".", sourceTitle: "", sourceUrl: "", licenseName: "", licenseUrl: "", translationSource: "authored", createdAt: "2026-11-01T00:00:00Z" })), page: 0, size: 50, hasMore: false } }));
  }, open: async page => {
    await page.getByRole("button", { name: wordQuizCopy.vi.open, exact: true }).click();
    await page.getByRole("dialog", { name: wordQuizCopy.vi.title }).getByRole("button", { name: wordQuizCopy.vi.start }).click();
  } },
  { name: "ipa-exercise", path: "/home/ipa", open: async page => {
    await page.getByRole("button", { name: "Làm bài kiểm tra" }).click();
    await page.getByRole("button", { name: "Bắt đầu" }).click();
    await page.getByRole("radio").first().press("Space");
    await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
  } },
  { name: "tests-exercise", path: "/home/tests", open: async page => {
    await page.getByRole("button", { name: /^Làm checkpoint:/ }).first().click();
    await expect(page.getByRole("heading", { level: 2, name: /^Câu 1\// })).toBeVisible(); // Question order varies: choice or typed.
  } },
  { name: "japanese-exercise", path: "/home/japanese-reading", open: async page => {
    await page.getByRole("heading", { level: 3 }).first().locator("..").getByRole("button").first().click();
  } },
  { name: "404", path: "/guest/profile" },
];

for (const screen of screens) test("UI-00 capture " + screen.name, async ({ page, context }, info) => {
  test.skip(info.project.name !== "desktop", "Viewport matrix runs only in desktop project");
  test.setTimeout(300_000);
  mkdirSync(out, { recursive: true });
  await context.addCookies([{ name: "e2e_admin", value: screen.admin ? "1" : "2", url: "http://127.0.0.1:3100" }]);
  if (screen.before) await screen.before(page, context);
  for (const width of [375, 1440]) for (const theme of ["light", "dark"] as const) for (const size of ["M", "L"] as const) {
    await page.setViewportSize({ width, height: width === 375 ? 812 : 900 });
    await page.addInitScript(({ theme, size }) => {
      localStorage.clear(); // A saved answer from the previous variant would lock the exercise.
      localStorage.setItem("theme", theme);
      localStorage.setItem("tenglish-locale", "vi");
      localStorage.setItem("tenglish-text-size", size);
    }, { theme, size });
    await page.goto(screen.path);
    if (screen.open) await screen.open(page);
    if (screen.name === "404") await expect(page.getByText("404", { exact: true })).toBeVisible();
    else await expect(page.locator("main").first()).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-text-size", size);
    await expect(page.locator("html")).toHaveClass(new RegExp(theme));
    await page.screenshot({ path: resolve(out, screen.name + "-" + width + "-" + theme + "-" + size + ".png"), fullPage: true });
  }
});

