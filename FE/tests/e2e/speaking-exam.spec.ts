import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";
import { speakingTasks } from "@/features/speaking/exam-speaking-tasks";
import { speakingCopy } from "@/i18n/speaking";
import { speakingExamCopy } from "@/i18n/speaking-exam";
import { goToStep } from "./lesson-steps";

// SPEAKING-003: journeys per task type with a controlled microphone and a controlled clock. Review captures (V2) go to
// docs/reviews/evidence/SPEAKING-003/<run>/ when SPEAKING003_RUN is set. A real-device recording check (V4) is manual.
const t = speakingCopy.vi, e = speakingExamCopy.vi;
const run = process.env.SPEAKING003_RUN ?? "local";
const out = resolve(__dirname, "../../../docs/reviews/evidence/SPEAKING-003", run);
const task = (kind: string, id?: string) => speakingTasks.find(item => (id ? item.id === id : item.kind === kind))!;
const asLearner = (context: Parameters<Parameters<typeof test>[2]>[0]["context"]) => context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);

async function installMedia(page: Page) {
  await page.addInitScript(() => {
    const media = { opened: 0, stopped: 0, recorders: 0 }; Object.assign(window, { __media: media });
    const track = { stop() { media.stopped++; } };
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => { media.opened++; return { getTracks: () => [track] }; } } });
    class Recorder { state = "inactive"; mimeType = "audio/webm"; ondataavailable: ((event: { data: Blob }) => void) | null = null; onstop: (() => void) | null = null; onerror: (() => void) | null = null;
      constructor() { media.recorders++; } start() { this.state = "recording"; } stop() { this.state = "inactive"; this.ondataavailable?.({ data: new Blob([new Uint8Array(10)]) }); this.onstop?.(); } }
    Object.defineProperty(window, "MediaRecorder", { configurable: true, value: Recorder });
  });
}
const media = (page: Page) => page.evaluate(() => (window as typeof window & { __media: { opened: number; stopped: number; recorders: number } }).__media);
async function openTask(page: Page, title: string, path = "/home/speaking") {
  await page.goto(path); await page.getByRole("radio", { name: e.exam, exact: true }).check();
  await expect(page.locator("summary", { hasText: e.examTitle })).toBeVisible();
  await page.getByRole("button", { name: `${t.open}: ${title}`, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
}
const clean = async (page: Page, progress: { requests: { method: string }[] }) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).include('section[aria-labelledby="exam-speaking-title"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  expect(progress.requests.filter(r => r.method !== "GET")).toEqual([]);
};
const setTheme = (page: Page, theme: string) => page.addInitScript(value => localStorage.setItem("theme", value), theme);

for (const theme of ["light", "dark"] as const) {
  test(`read aloud: prep handover, auto-stop at 45 s, replay and delete (${theme})`, async ({ page, context, progress }) => {
    await installMedia(page); await page.clock.install(); await asLearner(context); await setTheme(page, theme);
    const item = task("read-aloud"); await openTask(page, item.title);
    await page.getByRole("button", { name: e.startPrep, exact: true }).click();
    await expect(page.getByRole("timer")).toContainText(`${e.prep}: 0:45`);
    expect((await media(page)).opened).toBe(0);
    await page.clock.runFor(45_000);
    await expect(page.getByRole("button", { name: t.stop, exact: true })).toBeVisible();
    expect((await media(page)).opened).toBe(1);
    await page.clock.runFor(45_000);
    await expect(page.getByRole("button", { name: t.play, exact: true })).toBeVisible();
    expect((await media(page)).stopped).toBe(1);
    await expect(page.getByText(e.timeUp)).toBeVisible();
    await clean(page, progress);
    await page.getByRole("button", { name: t.remove, exact: true }).click();
    await expect(page.getByRole("button", { name: t.play, exact: true })).toHaveCount(0);
  });

  test(`questions: three steps with short timers, discard on moving on, self-check without a score (${theme})`, async ({ page, context, progress }) => {
    await installMedia(page); await page.clock.install(); await asLearner(context); await setTheme(page, theme);
    const item = task("respond-questions"); await openTask(page, item.title);
    for (const index of [0, 1, 2]) {
      await goToStep(page, index + 1);
      await expect(page.getByText(item.questions[index])).toBeVisible();
      await page.getByRole("button", { name: e.startPrep, exact: true }).click(); await page.clock.runFor(3_000);
      await expect(page.getByRole("button", { name: t.stop, exact: true })).toBeVisible();
      await page.getByRole("button", { name: t.stop, exact: true }).click();
      await expect(page.getByRole("button", { name: t.play, exact: true })).toBeVisible();
    }
    expect((await media(page)).opened).toBe(3);
    await goToStep(page, 1); await expect(page.getByRole("button", { name: t.play, exact: true })).toHaveCount(0); // moving on discarded the take
    const check = page.getByRole("region", { name: e.selfCheck });
    await expect(check.getByText(e.selfNote)).toBeVisible();
    for (const id of ["relevance", "language", "delivery"] as const) await check.getByRole("group", { name: e.criteria[id].label }).getByRole("radio", { name: e.ratings[2], exact: true }).check();
    await expect(check.getByText(e.allGood)).toBeVisible();
    await clean(page, progress);
  });

  test(`information task: reading time, then questions with 3 s preparation (${theme})`, async ({ page, context, progress }) => {
    await installMedia(page); await page.clock.install(); await asLearner(context); await setTheme(page, theme);
    const item = task("respond-info"); await openTask(page, item.title);
    await expect(page.getByText(item.questions[0])).toHaveCount(0);
    await page.getByRole("button", { name: e.startReading, exact: true }).click();
    await expect(page.getByRole("timer")).toContainText(`${e.read}: 0:45`);
    await page.clock.runFor(45_000);
    await expect(page.getByText(item.questions[0])).toBeVisible();
    await clean(page, progress);
  });

  test(`IELTS Part 2 cue card and picture task render with their official timings (${theme})`, async ({ page, context, progress }) => {
    await installMedia(page); await asLearner(context); await setTheme(page, theme);
    const part2 = task("ielts-part2"); await openTask(page, part2.title);
    await expect(page.getByText(part2.cue!.topic)).toBeVisible();
    await expect(page.getByText(`${e.prep}: ${e.seconds(60)} · ${e.speak}: ${e.seconds(120)} · ${e.officialTiming}`)).toBeVisible();
    await clean(page, progress);
    const picture = task("describe-picture"); await page.getByRole("button", { name: t.back, exact: true }).click();
    await page.getByRole("button", { name: `${t.open}: ${picture.title}`, exact: true }).click();
    await expect(page.getByRole("img", { name: e.sceneLabel })).toBeVisible();
    await clean(page, progress);
  });
}

test("practice mode records without a countdown", async ({ page, context }) => {
  await installMedia(page); await page.clock.install(); await asLearner(context);
  const item = task("opinion"); await openTask(page, item.title);
  await page.getByRole("checkbox", { name: e.practiceMode }).check();
  await page.getByRole("button", { name: e.startRecording, exact: true }).click();
  await expect(page.getByRole("button", { name: t.stop, exact: true })).toBeVisible();
  await page.clock.runFor(90_000);
  await expect(page.getByRole("button", { name: t.stop, exact: true })).toBeVisible(); // past the official 60 s
});

test("a guest can practise an exam task and nothing is sent", async ({ page }) => {
  await installMedia(page); await page.clock.install();
  const writes: string[] = []; page.on("request", request => { if (request.method() !== "GET" && request.url().includes("/api/")) writes.push(request.url()); });
  const item = task("ielts-part1"); await openTask(page, item.title, "/guest/speaking");
  await page.getByRole("button", { name: e.startRecording, exact: true }).click();
  await expect(page.getByRole("button", { name: t.stop, exact: true })).toBeVisible();
  expect(writes).toEqual([]);
});

test("leaving the task releases the microphone", async ({ page, context }) => {
  await installMedia(page); await page.clock.install(); await asLearner(context);
  const item = task("ielts-part1"); await openTask(page, item.title);
  await page.getByRole("button", { name: e.startRecording, exact: true }).click();
  await expect(page.getByRole("button", { name: t.stop, exact: true })).toBeVisible();
  await page.getByRole("button", { name: t.back, exact: true }).click();
  await expect.poll(async () => (await media(page)).stopped).toBe(1);
});

test("large text on a phone keeps the record action in view and nothing overflows", async ({ page, context }, info) => {
  test.skip(info.project.name !== "mobile", "Phone layout only.");
  await installMedia(page); await asLearner(context);
  await page.addInitScript(() => { localStorage.setItem("tenglish-text-size", "L"); localStorage.setItem("theme", "dark"); });
  for (const item of [task("read-aloud"), task("respond-info"), task("ielts-part2")]) {
    await openTask(page, item.title);
    await expect(page.locator("html")).toHaveAttribute("data-text-size", "L");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), item.title).toBe(true);
    if (item.kind === "respond-info") await page.getByRole("button", { name: e.continueToQuestions, exact: true }).click();
    await expect(page.locator("[data-action=primary]").first()).toBeInViewport();
    await page.getByRole("button", { name: t.back, exact: true }).click();
  }
});

// V2 review captures: each task type at 375/768/1440 in both themes.
test("SPEAKING-003 review captures", async ({ page, context }, info) => {
  test.skip(!process.env.SPEAKING003_RUN || info.project.name !== "desktop", "Set SPEAKING003_RUN to capture; one project is enough.");
  test.setTimeout(300_000); mkdirSync(out, { recursive: true }); await installMedia(page); await asLearner(context);
  const kinds = ["read-aloud", "describe-picture", "respond-info", "opinion", "ielts-part2"] as const;
  for (const theme of ["light", "dark"] as const) {
    await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    for (const width of [375, 768, 1440]) for (const kind of kinds) {
      await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
      const item = speakingTasks.filter(entry => entry.kind === kind).at(-1)!; await openTask(page, item.title);
      await page.screenshot({ path: resolve(out, `${kind}-${width}-${theme}.png`) });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${kind} overflow ${width}`).toBe(true);
    }
  }
});
