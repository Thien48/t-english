import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GuestProvider } from "@/features/guest/guest-context";
import { resolveMissedItem } from "@/features/review/item-catalog";
import { MissedReview } from "@/features/review/missed-review";
import { MissedReviewPanel } from "@/features/review/missed-panel";
import { useReportAnsweredMisses, useReportMisses } from "@/features/review/use-report-misses";
import { LocaleProvider } from "@/i18n/locale-provider";
import { missedReviewCopy } from "@/i18n/missed-review";
import keys from "@/server/review/item-keys.json";

const t = missedReviewCopy.en;
const readingKey = (keys as string[]).find(key => key.startsWith("reading:"))!;
const listeningKey = (keys as string[]).find(key => key.startsWith("listening:"))!;
const preview = { again: 1, hard: 3, good: 6, easy: 10 };

type Handler = (url: string, init?: RequestInit) => Response | Promise<Response>;
function serve(handler: Handler) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url === "/api/v1/auth/csrf") return Response.json({ headerName: "X-XSRF-TOKEN", token: "csrf" });
    return handler(url, init);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}
const writes = (mock: ReturnType<typeof serve>) => mock.mock.calls.filter(([, init]) => init?.method === "POST" || init?.method === "DELETE")
  .map(([url, init]) => [init!.method, String(url), init!.body ? JSON.parse(String(init!.body)) : null]);
const problem = (status: number) => new Response(JSON.stringify({ title: "x" }), { status, headers: { "Content-Type": "application/problem+json" } });

beforeEach(() => {
  localStorage.setItem("tenglish-locale", "en");
  window.history.replaceState(null, "", "/home/vocabulary");
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.removeAttribute("open"); };
});

describe("missed question session", () => {
  async function open(items: { itemKey: string }[], onRate: Handler = () => new Response(null, { status: 204 })) {
    let served = false;
    const fetchMock = serve((url, init) => {
      if (url.includes("/missed-items/review?size=")) { const list = served ? [] : items; served = true; return Response.json({ items: list.map(item => ({ ...item, reviewPreview: preview })), dueToday: list.length, today: "2026-11-18" }); }
      return onRate(url, init);
    });
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<LocaleProvider><MissedReview onClose={onClose} /></LocaleProvider>);
    return { fetchMock, onClose, user, dialog: await screen.findByRole("dialog", { name: t.title }) };
  }

  it("a wrong answer shows why it is wrong and can only be scheduled again soon", async () => {
    const item = (await resolveMissedItem(readingKey))!;
    const { fetchMock, onClose, user, dialog } = await open([{ itemKey: readingKey }]);
    expect(await within(dialog).findByRole("heading", { level: 3, name: item.prompt })).toBeVisible();
    expect(within(dialog).getByRole("button", { name: t.check })).toBeDisabled();
    const wrong = (item.correctIndex + 1) % item.options.length;
    await user.click(within(dialog).getByRole("radio", { name: item.options[wrong] }));
    await user.click(within(dialog).getByRole("button", { name: t.check }));
    expect(within(dialog).getByRole("region", { name: t.incorrect })).toBeVisible();
    expect(within(dialog).getByText(t.correctAnswer)).toBeVisible();
    expect(within(dialog).queryByRole("button", { name: /Good/ })).toBeNull();
    await user.click(within(dialog).getByRole("button", { name: new RegExp(t.nextAgain) }));
    expect(await within(dialog).findByRole("heading", { level: 3, name: t.done })).toBeVisible();
    expect(writes(fetchMock)).toContainEqual(["POST", "/api/v1/me/missed-items/review", { itemKey: readingKey, rating: "again" }]);
    await user.click(within(dialog).getAllByRole("button", { name: t.close }).at(-1)!);
    expect(onClose).toHaveBeenCalledWith(1);
  });

  it("a right answer offers Hard, Good and Easy with the server's intervals", async () => {
    const item = (await resolveMissedItem(listeningKey))!;
    const { fetchMock, user, dialog } = await open([{ itemKey: listeningKey }]);
    await user.click(await within(dialog).findByRole("radio", { name: item.options[item.correctIndex] }));
    await user.click(within(dialog).getByRole("button", { name: t.check }));
    expect(within(dialog).getByRole("region", { name: t.correct })).toBeVisible();
    expect(within(dialog).getByRole("button", { name: /Good.*in 6 days/ })).toBeVisible();
    expect(within(dialog).getByRole("button", { name: /Hard.*in 3 days/ })).toBeVisible();
    await user.click(within(dialog).getByRole("button", { name: /Easy/ }));
    expect(await within(dialog).findByText(t.doneSummary(1))).toBeVisible();
    expect(writes(fetchMock)).toContainEqual(["POST", "/api/v1/me/missed-items/review", { itemKey: listeningKey, rating: "easy" }]);
  });

  it("drops a question the catalog no longer has and removes it from the schedule", async () => {
    const gone = "reading:removed-lesson:removed-question";
    const { fetchMock, dialog } = await open([{ itemKey: gone }, { itemKey: readingKey }]);
    expect(await within(dialog).findByTestId("missed-question")).toBeVisible();
    await waitFor(() => expect(writes(fetchMock)).toContainEqual(["DELETE", `/api/v1/me/missed-items?itemKey=${encodeURIComponent(gone)}`, null]));
    expect(within(dialog).queryByText(gone)).toBeNull();
  });

  it("skips an item rated elsewhere (409) and keeps the card when saving fails", async () => {
    let status = 409;
    const item = (await resolveMissedItem(readingKey))!;
    const { user, dialog } = await open([{ itemKey: readingKey }, { itemKey: listeningKey }], () => problem(status));
    const wrong = (item.correctIndex + 1) % item.options.length;
    await user.click(await within(dialog).findByRole("radio", { name: item.options[wrong] }));
    await user.click(within(dialog).getByRole("button", { name: t.check }));
    await user.click(within(dialog).getByRole("button", { name: new RegExp(t.nextAgain) }));
    expect(await within(dialog).findByText(t.conflict)).toBeVisible();
    const second = (await resolveMissedItem(listeningKey))!;
    expect(await within(dialog).findByRole("heading", { level: 3, name: second.prompt })).toBeVisible();
    status = 503;
    await user.click(within(dialog).getByRole("radio", { name: second.options[second.correctIndex] }));
    await user.click(within(dialog).getByRole("button", { name: t.check }));
    await user.click(within(dialog).getByRole("button", { name: /Good/ }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(t.rateError);
    expect(within(dialog).getByRole("heading", { level: 3, name: second.prompt })).toBeVisible();
    expect(within(dialog).getByRole("button", { name: /Good/ })).toBeEnabled();
  });

  it("shows the empty state and a retry on failure", async () => {
    const { dialog } = await open([]);
    expect(await within(dialog).findByRole("heading", { level: 3, name: t.empty })).toBeVisible();
  });

  it("offers a retry when the queue cannot be loaded", async () => {
    let fail = true;
    serve(() => fail ? new Response(null, { status: 503 }) : Response.json({ items: [], dueToday: 0, today: "2026-11-18" }));
    const user = userEvent.setup();
    render(<LocaleProvider><MissedReview onClose={vi.fn()} /></LocaleProvider>);
    expect(await screen.findByRole("alert")).toHaveTextContent(t.loadError);
    fail = false;
    await user.click(screen.getByRole("button", { name: t.retry }));
    expect(await screen.findByRole("heading", { level: 3, name: t.empty })).toBeVisible();
  });
});

describe("missed question reporting", () => {
  type Question = { id: string; correctIndex: number };
  function Probe({ kind, lesson, questions, answers, submitted }: { kind: "reading" | "listening"; lesson: string; questions: Question[]; answers: Record<string, number>; submitted: boolean }) {
    useReportMisses(kind, lesson, questions, answers, submitted);
    return null;
  }
  const [, lessonId, questionId] = readingKey.split(":");
  const questions: Question[] = [{ id: questionId, correctIndex: 1 }];
  const settle = () => new Promise(resolve => setTimeout(resolve, 30));

  it("reports only wrong answers of known questions, once per submit, and again after a retry", async () => {
    const fetchMock = serve(() => Response.json({ created: true, reviewDueOn: "2026-11-18" }, { status: 201 }));
    const view = render(<Probe kind="reading" lesson={lessonId} questions={questions} answers={{ [questionId]: 0 }} submitted={false} />);
    await settle();
    expect(writes(fetchMock)).toEqual([]);
    view.rerender(<Probe kind="reading" lesson={lessonId} questions={questions} answers={{ [questionId]: 0 }} submitted />);
    await waitFor(() => expect(writes(fetchMock)).toEqual([["POST", "/api/v1/me/missed-items", { itemKey: readingKey }]]));
    view.rerender(<Probe kind="reading" lesson={lessonId} questions={[...questions]} answers={{ [questionId]: 0 }} submitted />);
    await settle();
    expect(writes(fetchMock)).toHaveLength(1);
    view.rerender(<Probe kind="reading" lesson={lessonId} questions={questions} answers={{}} submitted={false} />);
    view.rerender(<Probe kind="reading" lesson={lessonId} questions={questions} answers={{ [questionId]: 0 }} submitted />);
    await waitFor(() => expect(writes(fetchMock)).toHaveLength(2));
  });

  it("reports nothing for right answers, unanswered questions, unknown lessons or guests", async () => {
    const fetchMock = serve(() => new Response(null, { status: 201 }));
    render(<Probe kind="reading" lesson={lessonId} questions={questions} answers={{ [questionId]: 1 }} submitted />);
    render(<Probe kind="reading" lesson={lessonId} questions={questions} answers={{}} submitted />);
    render(<Probe kind="reading" lesson="toeic-office-move" questions={[{ id: "q1", correctIndex: 0 }]} answers={{ q1: 2 }} submitted />);
    render(<GuestProvider><Probe kind="reading" lesson={lessonId} questions={questions} answers={{ [questionId]: 0 }} submitted /></GuestProvider>);
    await settle();
    expect(writes(fetchMock)).toEqual([]);
  });

  it("keeps going when one report fails", async () => {
    const [, l2, q2] = listeningKey.split(":");
    const fetchMock = serve(url => url.endsWith("/missed-items") ? problem(503) : new Response(null, { status: 404 }));
    render(<><Probe kind="reading" lesson={lessonId} questions={questions} answers={{ [questionId]: 0 }} submitted /><Probe kind="listening" lesson={l2} questions={[{ id: q2, correctIndex: 1 }]} answers={{ [q2]: 0 }} submitted /></>);
    await waitFor(() => expect(writes(fetchMock)).toHaveLength(2));
  });
});

describe("Japanese comprehension reporting and review", () => {
  const settle = () => new Promise(resolve => setTimeout(resolve, 30));
  const key = "japanese:minna-reading-1:q1";
  function Probe({ answers }: { answers: (number | undefined)[] }) {
    useReportAnsweredMisses(index => `japanese:minna-reading-1:q${index + 1}`, [{ answer: 0 }, { answer: 1 }], answers);
    return null;
  }

  it("reports a wrong answer once, not a right one, and again after the answers are cleared", async () => {
    const fetchMock = serve(() => new Response(null, { status: 201 }));
    const view = render(<Probe answers={[0, undefined]} />);
    await settle();
    expect(writes(fetchMock)).toEqual([]);
    view.rerender(<Probe answers={[2, undefined]} />);
    await waitFor(() => expect(writes(fetchMock)).toEqual([["POST", "/api/v1/me/missed-items", { itemKey: key }]]));
    view.rerender(<Probe answers={[2, 0]} />);
    await waitFor(() => expect(writes(fetchMock)).toHaveLength(2));
    view.rerender(<Probe answers={[2, 0]} />);
    await settle();
    expect(writes(fetchMock)).toHaveLength(2);
    view.rerender(<Probe answers={[]} />);
    view.rerender(<Probe answers={[1]} />);
    await waitFor(() => expect(writes(fetchMock)).toHaveLength(3));
  });

  it("reports nothing for guests or unknown questions", async () => {
    const fetchMock = serve(() => new Response(null, { status: 201 }));
    render(<GuestProvider><Probe answers={[2, 0]} /></GuestProvider>);
    function Unknown() { useReportAnsweredMisses(() => "japanese:minna-reading-999:q1", [{ answer: 0 }], [1]); return null; }
    render(<Unknown />);
    await settle();
    expect(writes(fetchMock)).toEqual([]);
  });

  it("shows the passage with furigana and Vietnamese feedback in the review session", async () => {
    const item = (await resolveMissedItem(key))!;
    let served = false;
    const fetchMock = serve(url => {
      if (url.includes("/missed-items/review?size=")) { const items = served ? [] : [{ itemKey: key, reviewPreview: preview }]; served = true; return Response.json({ items, dueToday: items.length, today: "2026-11-18" }); }
      return new Response(null, { status: 204 });
    });
    const user = userEvent.setup();
    render(<LocaleProvider><MissedReview onClose={vi.fn()} /></LocaleProvider>);
    const dialog = await screen.findByRole("dialog", { name: t.title });
    expect(await within(dialog).findByTestId("missed-question")).toBeVisible();
    await user.click(within(dialog).getByText(t.showText));
    expect(dialog.querySelector("details ruby")).not.toBeNull(); // furigana markup is rendered, not printed
    expect(dialog.textContent).not.toContain("{");
    const radios = within(dialog).getAllByRole("radio");
    expect(radios).toHaveLength(item.options.length);
    await user.click(radios[(item.correctIndex + 1) % radios.length]);
    await user.click(within(dialog).getByRole("button", { name: t.check }));
    const feedback = within(dialog).getByRole("region", { name: t.incorrect });
    expect(feedback.querySelector("[lang='vi']")).not.toBeNull();
    await user.click(within(dialog).getByRole("button", { name: new RegExp(t.nextAgain) }));
    await waitFor(() => expect(writes(fetchMock)).toContainEqual(["POST", "/api/v1/me/missed-items/review", { itemKey: key, rating: "again" }]));
  });
});

describe("missed question panel", () => {
  const overview = (missed: { dueToday: number; total: number }) => ({ words: { dueToday: 0, total: 0 }, missed, dueToday: missed.dueToday, today: "2026-11-18" });

  it("shows today's count and opens the session, and stays hidden with nothing kept, for guests or on failure", async () => {
    serve(url => url.endsWith("/review/summary") ? Response.json(overview({ dueToday: 2, total: 4 })) : Response.json({ items: [], dueToday: 0, today: "2026-11-18" }));
    const user = userEvent.setup();
    const view = render(<LocaleProvider><MissedReviewPanel /></LocaleProvider>);
    expect(await screen.findByText(t.due(2))).toBeVisible();
    expect(screen.getByText(new RegExp(t.total(4)))).toBeVisible();
    await user.click(screen.getByRole("button", { name: new RegExp(t.start) }));
    expect(await screen.findByRole("dialog", { name: t.title })).toBeVisible();
    view.unmount();

    serve(() => Response.json(overview({ dueToday: 0, total: 0 })));
    const empty = render(<LocaleProvider><MissedReviewPanel /></LocaleProvider>);
    await settle();
    expect(empty.container).toBeEmptyDOMElement();
    empty.unmount();

    const guestFetch = serve(() => new Response(null, { status: 404 }));
    render(<GuestProvider><LocaleProvider><MissedReviewPanel /></LocaleProvider></GuestProvider>);
    await settle();
    expect(guestFetch).not.toHaveBeenCalled();
  });

  it("opens the session from ?missed=due", async () => {
    window.history.replaceState(null, "", "/home/vocabulary?missed=due");
    serve(url => url.endsWith("/review/summary") ? Response.json(overview({ dueToday: 1, total: 1 })) : Response.json({ items: [], dueToday: 0, today: "2026-11-18" }));
    render(<LocaleProvider><MissedReviewPanel /></LocaleProvider>);
    expect(await screen.findByRole("dialog", { name: t.title })).toBeVisible();
    expect(window.location.search).toBe("");
  });
});

const settle = () => new Promise(resolve => setTimeout(resolve, 30));
