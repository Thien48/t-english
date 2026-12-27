import { fireEvent, render, screen, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { useState } from "react";
import { LocaleProvider } from "@/i18n/locale-provider";
import { GuestProvider } from "@/features/guest/guest-context";
import { WritingFeedback } from "@/features/writing/writing-feedback";
import { applyFeedbackCorrection } from "@/features/writing/feedback-text";
import type { FeedbackCorrection, FeedbackResponse } from "@/features/writing/feedback-contract";
import { writingFeedbackCopy } from "@/i18n/writing-feedback";
import type { Locale } from "@/i18n/messages";

const copy = writingFeedbackCopy.vi;
const corrections: FeedbackCorrection[] = [
  { id: "one", start: 0, end: 2, quote: "go", corrected: "went", category: "grammar", explanation: "Use the past tense." },
  { id: "two", start: 3, end: 5, quote: "go", corrected: "went", category: "word_choice", explanation: "Use the past tense here too." },
];
const reviewed: FeedbackResponse = { status: "ok", reviewedText: "go go\nnow", corrections, level: null, upgrade: null, vocabulary: [] };

function Harness({ guest = false, initial = "go go\nnow", locale = "vi" }: { guest?: boolean; initial?: string; locale?: Locale }) {
  const [draft, setDraft] = useState(initial);
  const [reviewing, setReviewing] = useState(false);
  const content = <><textarea aria-label="Draft" value={draft} hidden={reviewing} onChange={event => setDraft(event.target.value)} />
    <WritingFeedback draft={draft} onDraftChange={setDraft} level="B1" reviewing={reviewing} onReviewChange={setReviewing} /></>;
  return <LocaleProvider initialLocale={locale}>{guest ? <GuestProvider>{content}</GuestProvider> : content}</LocaleProvider>;
}

function stub(result: FeedbackResponse | number) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    void init;
    if (String(input).endsWith("/csrf")) return new Response(JSON.stringify({ headerName: "X-CSRF-TOKEN", token: "test" }), { status: 200, headers: { "content-type": "application/json" } });
    return typeof result === "number" ? new Response("", { status: result }) : new Response(JSON.stringify(result), { status: 200, headers: { "content-type": "application/json" } });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

async function send(result: FeedbackResponse | number, goal: "correct" | "coach" = "correct") {
  const calls = stub(result);
  const user = userEvent.setup();
  render(<Harness />);
  expect(screen.getByRole("button", { name: copy.correct })).toBeDisabled();
  await user.click(screen.getByRole("checkbox", { name: copy.consent }));
  await user.click(screen.getByRole("button", { name: goal === "correct" ? copy.correct : copy.coach }));
  return { user, calls };
}

it("requires consent and sends the task level with an optional auto request", async () => {
  const { user, calls } = await send(reviewed);
  expect(await screen.findByText(copy.reviewed)).toBeInTheDocument();
  expect(JSON.parse(calls.mock.calls[1][1]!.body as string)).toMatchObject({ level: "B1", locale: "vi", goal: "correct", consent: true });
  await user.click(screen.getByText(copy.checkAgain));
  await user.type(screen.getByRole("textbox", { name: copy.request }), "Please check tone");
  await user.click(screen.getByRole("button", { name: copy.coach }));
  expect(JSON.parse(calls.mock.calls[3][1]!.body as string)).toMatchObject({ goal: "auto", request: "Please check tone" });
});

it("uses offsets for repeated words, reveals fixes, applies them, and keeps line breaks", async () => {
  const { user } = await send(reviewed);
  const marked = await screen.findByLabelText(copy.reviewed);
  expect(marked.textContent).toContain("go");
  expect(marked.textContent).toContain("\nnow");
  const marks = within(marked).getAllByRole("button", { name: /Lỗi/ });
  expect(marks).toHaveLength(2);
  await user.click(marks[1]);
  const second = screen.getByRole("heading", { name: `2. ${copy.category.word_choice}` }).closest("article")!;
  expect(within(second).getByRole("heading")).toHaveFocus();
  await user.click(marks[1]);
  expect(within(second).getByRole("heading")).toHaveFocus();
  expect(within(second).queryByText("Use the past tense here too.")).toBeNull();
  await user.click(within(second).getByRole("button", { name: copy.showFix }));
  await user.click(within(second).getByRole("button", { name: copy.apply }));
  expect(screen.getByLabelText(copy.reviewed).textContent).toContain("go went\nnow");
  await user.click(screen.getByRole("button", { name: copy.keepEditing }));
  expect(screen.getByRole("textbox", { name: "Draft" })).toHaveValue("go went\nnow");
});

it("shifts offsets when fixes are applied in either order", () => {
  for (const order of [["one", "two"], ["two", "one"]]) {
    let value = { text: "go go\nnow", corrections: corrections as readonly FeedbackCorrection[] };
    for (const id of order) value = applyFeedbackCorrection(value.text, value.corrections, id)!;
    expect(value.text).toBe("went went\nnow");
    expect(value.corrections).toHaveLength(0);
  }
  expect(applyFeedbackCorrection("go go", [{ ...corrections[0], start: null, end: null }], "one")).toBeNull();
});

it("uses reviewed offsets after trimming and leaves unlocated fixes without marks or apply", async () => {
  const result: FeedbackResponse = { ...reviewed, reviewedText: "go.", corrections: [
    { ...corrections[0], start: 2, end: 3, quote: ".", corrected: "!", category: "punctuation" },
    { ...corrections[1], start: null, end: null, quote: "go", corrected: "went" },
  ] };
  stub(result);
  const user = userEvent.setup(); render(<Harness initial="  go.  " />);
  await user.click(screen.getByRole("checkbox", { name: copy.consent }));
  await user.click(screen.getByRole("button", { name: copy.correct }));
  const marked = await screen.findByLabelText(copy.reviewed);
  expect(within(marked).getAllByRole("button")).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: copy.next }));
  const unlocated = screen.getByRole("heading", { name: `2. ${copy.category.word_choice}` }).closest("article")!;
  expect(within(unlocated).getByRole("heading")).toHaveFocus();
  await user.click(within(unlocated).getByRole("button", { name: copy.showFix }));
  expect(within(unlocated).queryByRole("button", { name: copy.apply })).toBeNull();
  await user.click(screen.getByRole("button", { name: copy.previous }));
  const punctuation = screen.getByRole("heading", { name: `1. ${copy.category.punctuation}` }).closest("article")!;
  await user.click(within(punctuation).getByRole("button", { name: copy.showFix }));
  await user.click(within(punctuation).getByRole("button", { name: copy.apply }));
  await user.click(screen.getByRole("button", { name: copy.keepEditing }));
  expect(screen.getByRole("textbox", { name: "Draft" })).toHaveValue("go!");
});

it("steps between mistakes and keeps each revealed fix", async () => {
  const { user } = await send(reviewed);
  await screen.findByLabelText(copy.reviewed);
  expect(screen.getByRole("button", { name: copy.previous })).toBeDisabled();
  expect(screen.getByText(copy.mistakeStep(1, 2))).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: copy.showFix }));
  expect(screen.getByText("Use the past tense.")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: copy.next }));
  expect(screen.getByRole("heading", { name: `2. ${copy.category.word_choice}` })).toHaveFocus();
  expect(screen.getByText(copy.mistakeStep(2, 2))).toBeInTheDocument();
  expect(screen.getByRole("button", { name: copy.next })).toBeDisabled();
  expect(screen.queryByText("Use the past tense.")).toBeNull();
  await user.click(screen.getByRole("button", { name: copy.previous }));
  expect(screen.getByRole("heading", { name: `1. ${copy.category.grammar}` })).toHaveFocus();
  expect(screen.getByText("Use the past tense.")).toBeInTheDocument();
});

it("focuses the next mistake after apply and the finished message after dismiss", async () => {
  const { user } = await send(reviewed);
  await screen.findByLabelText(copy.reviewed);
  await user.click(screen.getByRole("button", { name: copy.showFix }));
  await user.click(screen.getByRole("button", { name: copy.apply }));
  expect(screen.getByRole("heading", { name: `1. ${copy.category.word_choice}` })).toHaveFocus();
  await user.click(screen.getByRole("button", { name: copy.showFix }));
  await user.click(screen.getByRole("button", { name: copy.dismiss }));
  expect(screen.getByRole("heading", { name: copy.finished })).toHaveFocus();
  expect(screen.getByText(copy.mistakesLeft(0))).toBeInTheDocument();
});

it("focuses the finished message after applying the final mistake", async () => {
  const { user } = await send({ ...reviewed, corrections: [corrections[0]] });
  await screen.findByLabelText(copy.reviewed);
  await user.click(screen.getByRole("button", { name: copy.showFix }));
  await user.click(screen.getByRole("button", { name: copy.apply }));
  expect(screen.getByRole("heading", { name: copy.finished })).toHaveFocus();
});

it("activates inline marks with Enter and Space", async () => {
  const { user } = await send(reviewed);
  const marked = await screen.findByLabelText(copy.reviewed);
  const marks = within(marked).getAllByRole("button", { name: /Lỗi/ });
  marks[1].focus();
  await user.keyboard("{Enter}");
  expect(screen.getByRole("heading", { name: `2. ${copy.category.word_choice}` })).toHaveFocus();
  marks[0].focus();
  await user.keyboard(" ");
  expect(screen.getByRole("heading", { name: `1. ${copy.category.grammar}` })).toHaveFocus();
  expect(marks[0]).toHaveAttribute("aria-current", "true");
});

it("keeps the form values inside a closed disclosure after a result", async () => {
  const calls = stub(reviewed);
  const user = userEvent.setup(); render(<Harness />);
  await user.type(screen.getByRole("textbox", { name: copy.request }), "Check tone");
  await user.click(screen.getByRole("checkbox", { name: copy.consent }));
  await user.click(screen.getByRole("button", { name: copy.correct }));
  expect(await screen.findByRole("heading", { name: copy.title })).toHaveFocus();
  const details = screen.getByText(copy.checkAgain).closest("details")!;
  expect(details).not.toHaveAttribute("open");
  expect(details).toContainElement(screen.getByRole("textbox", { name: copy.request, hidden: true }));
  await user.click(screen.getByText(copy.checkAgain));
  expect(screen.getByRole("textbox", { name: copy.request })).toHaveValue("Check tone");
  expect(screen.getByRole("checkbox", { name: copy.consent })).toBeChecked();
  expect(JSON.parse(calls.mock.calls[1][1]!.body as string)).toMatchObject({ goal: "auto", request: "Check tone" });
});

it("never reports zero mistakes when a partial answer lacks errors", async () => {
  await send({ ...reviewed, status: "partial", corrections: [], missing: [{ part: "errors" }] });
  expect(await screen.findByText(copy.partial)).toBeInTheDocument();
  expect(screen.queryByText(copy.mistakesLeft(0))).toBeNull();
  expect(screen.getByRole("button", { name: copy.retry })).toBeInTheDocument();
});

it("applies to the reviewed text when the server removed invisible characters", async () => {
  stub({ ...reviewed, reviewedText: "go go", corrections: [corrections[0]] });
  const user = userEvent.setup(); render(<Harness initial={"go\u200b go"} />);
  await user.click(screen.getByRole("checkbox", { name: copy.consent }));
  await user.click(screen.getByRole("button", { name: copy.correct }));
  await user.click(await screen.findByRole("button", { name: copy.showFix }));
  await user.click(screen.getByRole("button", { name: copy.apply }));
  await user.click(screen.getByRole("button", { name: copy.keepEditing }));
  expect(screen.getByRole("textbox", { name: "Draft" })).toHaveValue("went go");
});

it("sends the chosen goal, not the unclear request again, after unsure", async () => {
  const calls = stub({ status: "unsure" });
  const user = userEvent.setup(); render(<Harness />);
  await user.type(screen.getByRole("textbox", { name: copy.request }), "help");
  await user.click(screen.getByRole("checkbox", { name: copy.consent }));
  await user.click(screen.getByRole("button", { name: copy.correct }));
  await screen.findByText(copy.unsure);
  await user.click(within(screen.getByText(copy.unsure).closest('[role="status"]')!).getByRole("button", { name: copy.coach }));
  const bodies = calls.mock.calls.filter(call => call[1]?.method === "POST").map(call => JSON.parse(call[1]!.body as string));
  expect(bodies).toHaveLength(2);
  expect(bodies[0]).toMatchObject({ goal: "auto", request: "help" });
  expect(bodies[1].goal).toBe("coach"); expect(bodies[1]).not.toHaveProperty("request");
});

it("retries a partial result with the same goal", async () => {
  const { user, calls } = await send({ ...reviewed, status: "partial", missing: [{ part: "upgrade" }] }, "coach");
  await user.click(await screen.findByRole("button", { name: copy.retry }));
  const bodies = calls.mock.calls.filter(call => call[1]?.method === "POST").map(call => JSON.parse(call[1]!.body as string));
  expect(bodies.map(body => body.goal)).toEqual(["coach", "coach"]);
});

it("sends English explanations for the Japanese interface", async () => {
  const calls = stub({ status: "unsure" });
  const user = userEvent.setup(); render(<Harness locale="ja" />);
  await user.click(screen.getByRole("checkbox", { name: writingFeedbackCopy.ja.consent }));
  await user.click(screen.getByRole("button", { name: writingFeedbackCopy.ja.correct }));
  expect(await screen.findByText(writingFeedbackCopy.ja.unsure)).toBeInTheDocument();
  expect(JSON.parse(calls.mock.calls[1][1]!.body as string)).toMatchObject({ locale: "en", level: "B1" });
});

it("treats changed drafts as stale and disables apply", async () => {
  const { user } = await send(reviewed);
  await screen.findByLabelText(copy.reviewed);
  await user.click(screen.getByRole("button", { name: copy.keepEditing }));
  fireEvent.change(screen.getByRole("textbox", { name: "Draft" }), { target: { value: "changed" } });
  expect(screen.getByText(copy.stale)).toBeInTheDocument();
  const card = screen.getByRole("heading", { name: `1. ${copy.category.grammar}` }).closest("article")!;
  await user.click(within(card).getByRole("button", { name: copy.showFix }));
  expect(within(card).getByRole("button", { name: copy.apply })).toBeDisabled();
  expect(screen.getByRole("textbox", { name: "Draft" })).toHaveValue("changed");
});

it("shows no-errors, partial, cannot-assess, unsure and distinct HTTP failures", async () => {
  const base = { ...reviewed, corrections: [] };
  const states: Array<[FeedbackResponse | number, string]> = [
    [{ ...base, status: "no_errors" }, copy.noErrors],
    [{ ...base, status: "partial", missing: [{ part: "errors", paragraph: 2 }] }, copy.missing("errors", 2)],
    [{ status: "cannot_assess", reason: "too_short" }, copy.cannot.too_short],
    [{ status: "cannot_assess", reason: "not_english" }, copy.cannot.not_english],
    [{ status: "cannot_assess", reason: "not_a_writing_sample" }, copy.cannot.not_a_writing_sample],
    [{ status: "cannot_assess", reason: "unreadable" }, copy.cannot.unreadable],
    [{ status: "unsure" }, copy.unsure], [401, copy.signedOut], [429, copy.limit], [503, copy.unavailable], [500, copy.failed],
  ];
  for (const [response, message] of states) {
    const { unmount } = render(<Harness />);
    stub(response);
    fireEvent.click(screen.getByRole("checkbox", { name: copy.consent }));
    fireEvent.click(screen.getByRole("button", { name: copy.correct }));
    expect(await screen.findByText(message, { exact: false })).toBeInTheDocument();
    expect(document.querySelector('textarea[aria-label="Draft"]')).toHaveValue("go go\nnow");
    unmount();
  }
});

it("does not call the API for a guest", () => {
  const calls = stub(reviewed);
  render(<Harness guest />);
  expect(screen.getByText(copy.signedOut, { exact: false })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: copy.signIn })).toHaveAttribute("href", "/login");
  expect(screen.queryByRole("button", { name: copy.correct })).toBeNull();
  expect(calls).not.toHaveBeenCalled();
});

it("cancels a pending request and keeps the draft", async () => {
  const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
    if (String(input).endsWith("/csrf")) return Promise.resolve(new Response(JSON.stringify({ headerName: "X-CSRF-TOKEN", token: "test" }), { status: 200, headers: { "content-type": "application/json" } }));
    return new Promise<Response>((_, reject) => init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError"))));
  });
  vi.stubGlobal("fetch", fetchMock);
  const user = userEvent.setup(); render(<Harness />);
  await user.click(screen.getByRole("checkbox", { name: copy.consent }));
  await user.click(screen.getByRole("button", { name: copy.correct }));
  expect(screen.getByText(copy.loading)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: copy.cancel }));
  expect(screen.getByText(copy.cancelled)).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Draft" })).toHaveValue("go go\nnow");
});
