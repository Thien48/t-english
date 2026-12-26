import { act, fireEvent, render, screen, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { WritingPractice } from "@/features/writing/writing-practice";
import { examWritingTasks } from "@/features/writing/exam-writing-tasks";
import { writingExamCopy } from "@/i18n/writing-exam";
import { writingCopy } from "@/i18n/writing";
import { writingFeedbackCopy } from "@/i18n/writing-feedback";
import { ExamWritingSession } from "@/features/writing/exam-writing-session";
import type { LongTask, PictureTask } from "@/features/writing/exam-writing";

// WRITING-003-AC1..AC3: picture sentences, the planner/word count/timer/checklist/model flow, and drafts that never leave the page.
const e = writingExamCopy.vi; const check = writingCopy.vi.check; // the unit tests run in Vietnamese, the default locale
const fetchSpy = vi.fn(() => Promise.reject(new Error("no network in WRITING-003")));
beforeEach(() => { fetchSpy.mockClear(); vi.stubGlobal("fetch", fetchSpy); });
afterEach(() => { vi.useRealTimers(); });

async function open(title: string, user = userEvent.setup()) {
  render(<LocaleProvider><WritingPractice /></LocaleProvider>);
  await user.click(screen.getByRole("radio", { name: e.exam }));
  await user.click(await screen.findByRole("button", { name: `${e.open}: ${title}` }));
  return user;
}
const task = <T,>(id: string) => examWritingTasks.find(item => item.id === id) as T;

it("lists the exam tasks in their own collection with a level filter", async () => {
  const user = userEvent.setup(); render(<LocaleProvider><WritingPractice /></LocaleProvider>);
  await user.click(screen.getByRole("radio", { name: e.exam }));
  expect(await screen.findAllByRole("button", { name: new RegExp(`^${e.open}:`) })).toHaveLength(examWritingTasks.length);
  await user.click(screen.getByRole("radio", { name: "B2" }));
  expect(screen.getAllByRole("button", { name: new RegExp(`^${e.open}:`) })).toHaveLength(examWritingTasks.filter(item => item.level === "B2").length);
  expect(screen.getAllByText("IELTS Task 1 · Academic", { exact: false }).length).toBeGreaterThan(0);
});

it("picture sentences: checks both words (any form) in one sentence, flags errors and shows the models after an attempt", async () => {
  const pictures = task<PictureTask>("w3-picture-everyday");
  const user = await open(pictures.title);
  expect(screen.getByRole("img", { name: pictures.items[0].alt })).toBeInTheDocument();
  expect(screen.queryByText(pictures.items[0].models[0])).toBeNull();
  const answer = screen.getByRole("textbox", { name: e.answer });
  await user.click(screen.getByRole("button", { name: check }));
  expect(screen.getByRole("alert")).toHaveTextContent(e.writeFirst);
  await user.type(answer, "a woman sit in a cafe");
  await user.click(screen.getByRole("button", { name: check }));
  const feedback = screen.getByRole("region", { name: e.fail });
  expect(within(feedback).getByText(e.usedWord("woman"))).toBeInTheDocument();
  expect(within(feedback).getByText(e.missingWord("book"))).toBeInTheDocument();
  expect(within(feedback).getByText(e.mechanics({ kind: "capital" }))).toBeInTheDocument();
  expect(within(feedback).getByText(pictures.items[0].models[0])).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: e.tryAgain }));
  await user.clear(answer); await user.type(answer, "The women are reading books.");
  await user.click(screen.getByRole("button", { name: check }));
  expect(screen.getByRole("region", { name: e.pass })).toBeInTheDocument();
  expect(screen.getByText(e.pictureScore(1, 5))).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: e.next }));
  expect(screen.getByRole("heading", { name: e.picture(2, 5) })).toBeInTheDocument();
  expect(fetchSpy).not.toHaveBeenCalled();
});

it("keeps one available primary action after checking the last picture", async () => {
  const pictures = task<PictureTask>("w3-picture-everyday");
  const user = await open(pictures.title);
  const steps = document.querySelectorAll("nav ol button");
  await user.click(steps[steps.length - 1]);
  const bar = document.querySelector("[data-lesson-action-bar]")!;
  expect(bar.querySelectorAll("button[data-action=primary]")).toHaveLength(1);
  await user.type(screen.getByRole("textbox", { name: e.answer }), "A sentence.");
  await user.click(screen.getByRole("button", { name: check }));
  const primary = bar.querySelectorAll("button[data-action=primary]");
  expect(primary).toHaveLength(1);
  expect(primary[0]).toBe(screen.getByRole("button", { name: e.tryAgain }));
  expect(primary[0]).toBeEnabled();
});

it("an essay: planner, live word count, draft checks, checklist, model after writing, and a delete control; nothing is sent", async () => {
  const essay = task<LongTask>("w3-essay-ielts-traffic");
  const user = await open(essay.title);
  expect(screen.getByText(e.target(250))).toBeInTheDocument();
  await user.click(screen.getByText(e.planner));
  await user.type(screen.getByRole("textbox", { name: new RegExp(e.fields.essay[0].label) }), "Cars and planning; metro and charges");
  expect(screen.getByRole("button", { name: e.showAnyway })).toBeInTheDocument();
  const answer = screen.getByRole("textbox", { name: e.answer });
  await user.type(answer, "traffic is bad. i think we need more buses and it's true.");
  expect(screen.getByText(e.wordStatus(12, 250))).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: e.checkDraft }));
  const checks = screen.getByRole("region", { name: e.draftChecks });
  expect(within(checks).getByText(e.draftCheck({ kind: "under-minimum", words: 12, minimum: 250 }))).toBeInTheDocument();
  expect(within(checks).getByText(e.draftCheck({ kind: "lowercase-i" }))).toBeInTheDocument();
  expect(within(checks).getByText(e.draftCheck({ kind: "contractions", examples: ["it's"] }))).toBeInTheDocument();
  // Model: locked until about 20 words, or on request.
  await user.click(screen.getByRole("button", { name: e.showAnyway }));
  await user.click(screen.getByText(e.showModel));
  expect(screen.getByText(essay.model[0])).toBeInTheDocument();
  // Checklist: one line per task point plus the shared criteria.
  const boxes = within(screen.getByRole("heading", { name: e.checklist }).closest("section")!).getAllByRole("checkbox");
  expect(boxes.length).toBe(essay.points.length + 1 + 6);
  expect(screen.getByRole("group", { name: e.criteria.task })).toBeInTheDocument();
  await user.click(boxes[0]);
  expect(screen.getByText(e.checklistDone(1, boxes.length))).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: e.deleteDraft }));
  expect(answer).toHaveValue("");
  expect(screen.getByRole("textbox", { name: new RegExp(e.fields.essay[0].label) })).toHaveValue("");
  expect(screen.getByText(e.draftDeleted)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: e.deleteDraft })).toBeDisabled();
  expect(fetchSpy).not.toHaveBeenCalled();
  expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
});

it("an email task shows the incoming email; a bar chart has a table as its text version; a process is a numbered list", async () => {
  const email = task<LongTask>("w3-email-gym");
  const user = await open(email.title);
  expect(screen.getByText(email.email!.subject)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: e.back }));
  await user.click(await screen.findByRole("button", { name: `${e.open}: ${task<LongTask>("w3-chart-transport").title}` }));
  expect(screen.getByRole("img", { name: /Main way of travelling/ })).toBeInTheDocument();
  await user.click(screen.getByText(e.chartText));
  const table = screen.getByRole("table");
  expect(within(table).getByRole("row", { name: /Bicycle 10% 25%/ })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: e.back }));
  const process = task<LongTask>("w3-chart-recycling");
  await user.click(await screen.findByRole("button", { name: `${e.open}: ${process.title}` }));
  if (process.chart?.kind !== "process") throw new Error("fixture");
  const first = screen.getByText(process.chart.steps[0]).closest("ol")!;
  expect(within(first).getAllByRole("listitem")).toHaveLength(process.chart.steps.length);
  expect(within(first).getByText(`${e.step(1)}:`, { exact: false })).toBeInTheDocument();
});

it("the optional timer counts down and says when time is up without locking the answer", async () => {
  vi.useFakeTimers();
  const message = task<LongTask>("w3-message-dinner");
  render(<LocaleProvider><WritingPractice /></LocaleProvider>);
  fireEvent.click(screen.getByRole("radio", { name: e.exam }));
  fireEvent.click(screen.getByRole("button", { name: `${e.open}: ${message.title}` }));
  fireEvent.click(screen.getByRole("button", { name: e.startTimer }));
  expect(screen.getByRole("timer")).toHaveTextContent(`10:00 ${e.timeLeft}`);
  act(() => { vi.advanceTimersByTime(61_000); });
  expect(screen.getByRole("timer")).toHaveTextContent("8:59");
  act(() => { vi.advanceTimersByTime(10 * 60_000); });
  expect(screen.queryByRole("timer")).toBeNull();
  expect(screen.getByText(e.timeUp)).toBeInTheDocument();
  const answer = screen.getByRole("textbox", { name: e.answer });
  fireEvent.change(answer, { target: { value: "Still writing after the time." } });
  expect(answer).toHaveValue("Still writing after the time.");
});

it("offers AI feedback only when the build enables it, and drops it with the draft (AI-019)", async () => {
  const f = writingFeedbackCopy.vi; const long = examWritingTasks.find(item => item.kind !== "picture")!;
  const off = render(<LocaleProvider><ExamWritingSession task={long} onBack={() => {}} /></LocaleProvider>);
  expect(screen.queryByRole("heading", { name: f.title })).toBeNull(); expect(screen.getByText(e.draftNote)).toBeVisible();
  off.unmount(); vi.stubEnv("NEXT_PUBLIC_WRITING_FEEDBACK", "true");
  const text = "I go there.";
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => Response.json(String(input).endsWith("/csrf") ? { headerName: "X-CSRF-TOKEN", token: "t" }
    : { status: "ok", reviewedText: text, corrections: [{ id: "1", start: 2, end: 4, quote: "go", corrected: "went", category: "grammar", explanation: "x" }], level: null, upgrade: null, vocabulary: [] })));
  const user = userEvent.setup(); render(<LocaleProvider><ExamWritingSession task={long} onBack={() => {}} /></LocaleProvider>);
  expect(screen.getByText(f.draftNote)).toBeVisible();
  await user.type(screen.getByRole("textbox", { name: e.answer }), text);
  await user.click(screen.getByRole("checkbox", { name: f.consent })); await user.click(screen.getByRole("button", { name: f.correct }));
  await user.click(await screen.findByRole("button", { name: f.correction(1, "go") }));
  expect(screen.getByRole("heading", { name: `1. ${f.category.grammar}` })).toHaveFocus();
  await user.click(screen.getByRole("button", { name: e.deleteDraft }));
  expect(screen.queryByRole("button", { name: f.correction(1, "go") })).toBeNull();
  expect(screen.getByRole("textbox", { name: e.answer })).toHaveValue("");
  vi.unstubAllEnvs();
});
