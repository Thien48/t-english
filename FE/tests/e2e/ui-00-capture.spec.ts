import { appendFileSync, mkdirSync } from "node:fs";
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
// UI_CAPTURE_OUT names the evidence folder; UI_CAPTURE_QUICK=1 takes only light, size M.
const out = resolve(__dirname, "../../../docs/reviews/evidence", process.env.UI_CAPTURE_OUT ?? "UI-00");
const themes = process.env.UI_CAPTURE_QUICK ? ["light"] as const : ["light", "dark"] as const;
const sizes = process.env.UI_CAPTURE_QUICK ? ["M"] as const : ["M", "L"] as const;
const widths = (process.env.UI_CAPTURE_WIDTHS ?? "375,1440").split(",").map(Number);
// UI_CAPTURE_LOCALE checks another language on screens that open without clicking Vietnamese labels.
const locale = process.env.UI_CAPTURE_LOCALE ?? "vi";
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
  { name: "grammar-lesson", path: "/home/grammar", open: async page => { await page.getByRole("button", { name: /^Mở:/ }).first().click(); } },
  { name: "course-path", path: "/home/course", open: async page => { await page.getByRole("main").getByRole("button", { name: /Unit 9/ }).first().click(); } },
  { name: "toeic-week", path: "/home/toeic-path", open: async page => { await page.getByRole("main").getByRole("button", { name: /Tuần 9/ }).first().click(); } },
  { name: "list-reading-ielts", path: "/home/reading", open: async page => { await page.getByRole("radio", { name: "Kiểu IELTS" }).check(); } },
  { name: "list-listening-ielts", path: "/home/listening", open: async page => { await page.getByRole("radio", { name: "Kiểu IELTS" }).check(); } },
  { name: "list-writing-exam", path: "/home/writing", open: async page => { await page.getByRole("radio", { name: "Đề thi" }).check(); } },
  { name: "list-speaking-exam", path: "/home/speaking", open: async page => { await page.getByRole("radio", { name: "Luyện theo dạng thi" }).check(); } },
  { name: "tests-mock", path: "/home/tests", open: async page => { await page.getByRole("button", { name: "Thi thử", exact: true }).click(); } },
  { name: "tests-result", path: "/home/tests", open: async page => {
    await page.getByRole("button", { name: /^Làm checkpoint:/ }).first().click();
    await page.getByRole("button", { name: "Nộp bài" }).click();
    await page.getByRole("button", { name: "Có, nộp bài" }).click();
  } },
  { name: "unit-words-detail", path: "/home/unit-words", open: async page => { await page.getByRole("button", { name: /^Mở:/ }).first().click(); } },
  { name: "word-set-detail", path: "/home/word-sets", before: async (_page, context) => {
    await context.route("**/api/v1/me/word-sets/learned**", route => route.fulfill({ status: 200, headers: { "Cache-Control": "no-store" }, json: new URL(route.request().url()).searchParams.has("set") ? { setId: new URL(route.request().url()).searchParams.get("set"), words: [] } : { level: "a1", counts: {} } }));
  }, open: async page => { await page.locator("[data-word-set]").first().click(); } },
  { name: "guest-home", path: "/guest" },
  { name: "guest-english", path: "/guest/english" },
  { name: "guest-vocabulary", path: "/guest/vocabulary" },
  { name: "login", path: "/login" },
  { name: "404", path: "/guest/profile" },
];

for (const screen of screens) test("UI-00 capture " + screen.name, async ({ page, context }, info) => {
  test.skip(info.project.name !== "desktop", "Viewport matrix runs only in desktop project");
  test.skip(locale !== "vi" && Boolean(screen.open), "This screen is opened by its Vietnamese labels");
  test.setTimeout(300_000);
  mkdirSync(out, { recursive: true });
  await context.addCookies([{ name: "e2e_admin", value: screen.admin ? "1" : "2", url: "http://127.0.0.1:3100" }]);
  if (screen.before) await screen.before(page, context);
  for (const width of widths) for (const theme of themes) for (const size of sizes) {
    await page.setViewportSize({ width, height: width < 768 ? 812 : 900 });
    await page.addInitScript(({ theme, size, locale }) => {
      localStorage.clear(); // A saved answer from the previous variant would lock the exercise.
      localStorage.setItem("theme", theme);
      localStorage.setItem("tenglish-locale", locale);
      localStorage.setItem("tenglish-text-size", size);
    }, { theme, size, locale });
    await page.goto(screen.path);
    if (screen.open) await screen.open(page);
    if (screen.name === "404") await expect(page.getByText("404", { exact: true })).toBeVisible();
    else await expect(page.locator("main").first()).toBeVisible();
    await expect(page.getByText(/^(Đang tải|Loading|Cargando)/)).toHaveCount(0, { timeout: 15_000 });
    await expect(page.locator("html")).toHaveAttribute("data-text-size", size);
    await expect(page.locator("html")).toHaveClass(new RegExp(theme));
    // UI_CAPTURE_AUDIT names a file for measured problems: sideways overflow, small text, small targets.
    if (process.env.UI_CAPTURE_AUDIT) {
      const found = await page.evaluate(() => {
        const bad: string[] = [], root = document.documentElement;
        if (root.scrollWidth > root.clientWidth) bad.push("overflow-x " + root.scrollWidth);
        const label = (el: Element) => el.tagName.toLowerCase() + "." + String(el.getAttribute("class") ?? "").split(" ")[0] + " " + (el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 30);
        const shown = (el: Element) => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(el).visibility !== "hidden" && getComputedStyle(el).opacity !== "0"; };
        for (const el of document.querySelectorAll("main *")) {
          if (!shown(el)) continue;
          const own = [...el.childNodes].some(node => node.nodeType === 3 && node.textContent?.trim());
          if (own && !el.closest("rt,svg,sup") && parseFloat(getComputedStyle(el).fontSize) < 14) bad.push("text " + getComputedStyle(el).fontSize + " " + label(el));
          if (el.matches("button, summary, select, [role=combobox], a[href]")) {
            const r = el.getBoundingClientRect();
            const inline = el.matches("a[href]") && getComputedStyle(el).display === "inline";
            if (!inline && (r.height < 43.5 || r.width < 43.5) && !el.hasAttribute("data-card-link")) bad.push("target " + Math.round(r.width) + "x" + Math.round(r.height) + " " + label(el));
            if (r.right > root.clientWidth + 1 && !el.closest("[role=group],fieldset,nav,ul,ol")) bad.push("cut " + label(el));
          }
        }
        return [...new Set(bad)];
      });
      for (const item of found) appendFileSync(process.env.UI_CAPTURE_AUDIT, `${screen.name} ${width} ${theme} ${size}\t${item}\n`);
    }
    await page.screenshot({ path: resolve(out, screen.name + "-" + width + "-" + theme + "-" + size + ".png"), fullPage: true });
  }
});

