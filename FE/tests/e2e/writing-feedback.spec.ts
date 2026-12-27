import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";
import { writingExamCopy } from "@/i18n/writing-exam";
import { writingFeedbackCopy } from "@/i18n/writing-feedback";
import type { FeedbackRequest, FeedbackResponse } from "@/features/writing/feedback-contract";

// AI-019: from the Writing screen to marked words, one fix applied to the draft, and an honest partial answer. The model is
// never called: the answer below is synthetic. AI019_SHOTS=<absolute folder> saves screenshots for review.
const e = writingExamCopy.vi; const c = writingFeedbackCopy.vi;
const text = "I am sad because my order are late. Can you please explain me why it happened and when it will arrive? I has two questions.";
const at = (quote: string) => ({ quote, start: text.indexOf(quote), end: text.indexOf(quote) + quote.length });
const answer: FeedbackResponse = {
  status: "ok", reviewedText: text,
  corrections: [
    { id: "c1", ...at("my order are late"), corrected: "my order is late", category: "grammar", explanation: "Chủ ngữ số ít đi với \"is\"." },
    // A long quote: it must wrap inside a 375px screen.
    { id: "c2", ...at("Can you please explain me why it happened and when it will arrive"), corrected: "Can you please explain to me why it happened and when it will arrive", category: "word_order", explanation: "Dùng \"explain to\" trước người nghe." },
    { id: "c3", ...at("I has"), corrected: "I have", category: "grammar", explanation: "\"I\" đi với \"have\"." },
  ],
  level: { estimate: "A2", reason: "Câu ngắn, từ vựng quen thuộc." },
  upgrade: { targetLevel: "B1", text: "I am disappointed because my order is late. Could you explain why?", lessons: [{ phrase: "Could you explain why?", why: "Lịch sự hơn." }] },
  vocabulary: [{ word: "sad", suggestion: "disappointed", why: "Đúng sắc thái hơn." }],
};

async function openWithAnswer(page: Page, theme: string, size: string, response: FeedbackResponse) {
  const sent: FeedbackRequest[] = [];
  await page.context().addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.addInitScript(([t, s]) => { localStorage.setItem("theme", t); localStorage.setItem("tenglish-locale", "vi"); localStorage.setItem("tenglish-text-size", s); }, [theme, size]);
  await page.context().route("**/api/v1/writing/feedback", route => {
    sent.push(route.request().postDataJSON() as FeedbackRequest);
    return route.fulfill({ status: 200, json: response, headers: { "Cache-Control": "no-store" } });
  });
  await page.goto("/home/writing");
  const open = page.getByRole("button", { name: `${e.open}: Email: a late delivery`, exact: true });
  await expect(async () => {
    await page.locator("label", { hasText: new RegExp(`^${e.exam}$`) }).click();
    await expect(open).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 15_000 });
  await open.click();
  await page.getByRole("textbox", { name: e.answer, exact: true }).fill(text);
  return sent;
}

async function sound(page: Page, label: string) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${label}: no sideways scroll`).toBe(true);
  const panel = page.getByRole("region", { name: c.title }).first();
  const small = await panel.locator("button:not([aria-label^='Lỗi'])").evaluateAll(list => list.filter(item => item.getBoundingClientRect().height < 43.5).map(item => item.textContent));
  expect(small, `${label}: touch targets`).toEqual([]);
  const outside = await panel.evaluate(node => { const box = node.getBoundingClientRect(); return [...node.querySelectorAll("*")].filter(item => item.getBoundingClientRect().right > box.right + 1).map(item => item.textContent); });
  expect(outside, `${label}: nothing sticks out of the panel`).toEqual([]);
  expect((await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations, label).toEqual([]);
}

for (const [theme, size] of [["light", "L"], ["dark", "M"]] as const) {
  test(`marks wrong words, explains one and puts the fix into the draft (${theme}, ${size})`, async ({ page }, info) => {
    if (info.project.name === "mobile") await page.setViewportSize({ width: 375, height: 812 });
    const sent = await openWithAnswer(page, theme, size, answer);
    const coach = page.getByRole("button", { name: c.coach, exact: true });
    await expect(coach).toBeDisabled(); // nothing is sent without consent
    await page.getByRole("checkbox", { name: c.consent }).check();
    await coach.click();
    await expect(page.getByRole("heading", { name: c.title })).toBeFocused();
    await expect(page.locator("html")).toHaveAttribute("data-text-size", size);
    expect(sent).toEqual([{ text, level: "A2", locale: "vi", goal: "coach", consent: true }]);
    await expect(page.getByText(c.mistakesLeft(3))).toBeVisible();
    await expect(page.getByText(`${c.level}: A2`)).toBeVisible();
    await expect(page.getByText(`${c.targetLevel}: B1`)).toBeVisible();
    const recheck = page.locator("details", { has: page.getByText(c.checkAgain) });
    await expect(recheck).not.toHaveAttribute("open", "");
    await recheck.locator("summary").click();
    await expect(recheck.getByRole("checkbox", { name: c.consent })).toBeChecked();
    await recheck.locator("summary").click();
    await sound(page, "result");
    if (process.env.AI019_SHOTS) await page.getByRole("region", { name: c.title }).first().screenshot({ path: resolve(process.env.AI019_SHOTS, `${info.project.name}-${theme}-${size}.png`) });

    await expect(page.getByRole("button", { name: c.previous })).toBeDisabled();
    await page.getByRole("button", { name: c.next }).click();
    await expect(page.getByRole("heading", { name: `2. ${c.category.word_order}` })).toBeFocused();
    await page.getByRole("button", { name: c.previous }).click();
    await page.getByRole("button", { name: c.correction(1, "my order are late") }).press("Enter");
    await expect(page.getByRole("heading", { name: `1. ${c.category.grammar}` })).toBeFocused();
    await expect(page.getByText("my order is late", { exact: true })).toHaveCount(0); // the learner tries first
    await page.getByRole("button", { name: c.showFix }).click();
    await page.getByRole("button", { name: c.next }).click();
    await page.getByRole("button", { name: c.previous }).click();
    await expect(page.getByText("Chủ ngữ số ít đi với \"is\".")).toBeVisible(); // reveal survives a step away
    if (process.env.AI019_SHOTS) await page.getByRole("article").filter({ has: page.getByRole("button", { name: c.apply }) }).last().screenshot({ path: resolve(process.env.AI019_SHOTS, `${info.project.name}-${theme}-${size}-fix.png`) });
    await page.getByRole("button", { name: c.apply }).click();
    await expect(page.getByRole("heading", { name: `1. ${c.category.word_order}` })).toBeFocused();
    await expect(page.getByRole("button", { name: c.correction(2, "I has") })).toBeVisible(); // later marks moved with the text
    await sound(page, "after a fix");
    await page.getByRole("button", { name: c.keepEditing }).click();
    const draft = page.getByRole("textbox", { name: e.answer, exact: true });
    await expect(draft).toBeFocused();
    await expect(draft).toHaveValue(text.replace("my order are late", "my order is late"));
    await draft.press("End"); await draft.pressSequentially(" Bye");
    await expect(page.getByText(c.stale)).toBeVisible();
  });
}

test("names the part that failed and never calls the text correct", async ({ page }) => {
  const sent = await openWithAnswer(page, "light", "M", { ...answer, status: "partial", corrections: [], level: null, missing: [{ part: "errors", paragraph: 2 }, { part: "level" }] } as FeedbackResponse);
  await page.getByRole("checkbox", { name: c.consent }).check();
  await page.getByRole("button", { name: c.coach, exact: true }).click();
  await expect(page.getByText(c.partial)).toBeVisible();
  await expect(page.getByText(c.missing("errors", 2))).toBeVisible();
  await expect(page.getByText(c.missing("level"), { exact: true })).toBeVisible();
  await expect(page.getByText(c.noErrors)).toHaveCount(0);
  await expect(page.getByText(c.mistakesLeft(0))).toHaveCount(0);
  await expect(page.locator("details", { has: page.getByText(c.checkAgain) })).not.toHaveAttribute("open", "");
  await page.getByRole("button", { name: c.retry }).click();
  await expect.poll(() => sent.map(item => item.goal)).toEqual(["coach", "coach"]);
});

test("dismisses the final mistakes and focuses the finished message", async ({ page }) => {
  await openWithAnswer(page, "light", "M", answer);
  await page.getByRole("checkbox", { name: c.consent }).check();
  await page.getByRole("button", { name: c.correct, exact: true }).click();
  for (let remaining = 3; remaining > 0; remaining--) {
    await page.getByRole("button", { name: c.showFix }).click();
    await page.getByRole("button", { name: c.dismiss }).click();
    if (remaining > 1) await expect(page.getByRole("heading", { name: `1. ${remaining === 3 ? c.category.word_order : c.category.grammar}` })).toBeFocused();
  }
  await expect(page.getByRole("heading", { name: c.finished })).toBeFocused();
});
