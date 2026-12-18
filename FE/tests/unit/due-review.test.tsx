import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DueReviewPanel, DueWordsLink } from "@/features/vocabulary/components/due-summary";
import { GuestProvider } from "@/features/guest/guest-context";
import { LocaleProvider } from "@/i18n/locale-provider";
import { missedReviewCopy } from "@/i18n/missed-review";
import { wordDueReviewCopy } from "@/i18n/word-due-review";
import type { ReviewCard } from "@/features/vocabulary/word-notes-api";

const t = wordDueReviewCopy.en;
const card = (id: string, term: string, preview = { again: 1, hard: 1, good: 1, easy: 1 }): ReviewCard => ({
  note: { id, term, ipa: `/${term}/`, meaningEn: `meaning of ${term}`, meaningVi: "", meaningEs: "", example: `A ${term}.`, sourceTitle: "", sourceUrl: "", licenseName: "",
    licenseUrl: "", translationSource: "", createdAt: "2026-11-01T00:00:00Z", reviewDueOn: "2026-11-18", reviewIntervalDays: 0, reviewRepetitions: 0 },
  reviewPreview: preview,
});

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
const ratings = (mock: ReturnType<typeof serve>) => mock.mock.calls.filter(([, init]) => init?.method === "POST").map(([url, init]) => [String(url), JSON.parse(String(init!.body))]);

beforeEach(() => {
  localStorage.setItem("tenglish-locale", "en");
  vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), speak: vi.fn(), getVoices: () => [] });
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.removeAttribute("open"); };
});

describe("due review panel and session", () => {
  it("shows today's count, serves only due cards, rates with buttons and keys, and refreshes", async () => {
    let summary = { dueToday: 2, total: 5, today: "2026-11-18" };
    let queue: ReviewCard[] = [card("n1", "harbor", { again: 1, hard: 1, good: 1, easy: 1 }), card("n2", "journey", { again: 1, hard: 15, good: 15, easy: 15 })];
    const fetchMock = serve((url, init) => {
      if (url.endsWith("/review/summary")) return Response.json(summary);
      if (url.includes("/review?size=")) return Response.json({ items: queue, dueToday: queue.length, today: "2026-11-18" });
      if (init?.method === "POST") { queue = queue.filter(item => !url.includes(item.note.id)); return Response.json({}); }
      return new Response(null, { status: 404 });
    });
    const onReviewed = vi.fn();
    const user = userEvent.setup();
    render(<LocaleProvider><DueReviewPanel onReviewed={onReviewed} /></LocaleProvider>);
    expect(await screen.findByText(t.due(2))).toBeVisible();
    expect(screen.getByText(new RegExp(t.saved(5)))).toBeVisible();
    await user.click(screen.getByRole("button", { name: new RegExp(t.start) }));

    const dialog = await screen.findByRole("dialog", { name: t.title });
    expect(await within(dialog).findByRole("heading", { level: 3, name: "harbor" })).toBeVisible();
    expect(within(dialog).queryByText("meaning of harbor")).toBeNull();
    // Rating keys do nothing before the answer is shown.
    await user.keyboard("3");
    expect(ratings(fetchMock)).toEqual([]);
    await user.click(within(dialog).getByRole("button", { name: t.reveal }));
    expect(within(dialog).getByRole("region")).toHaveFocus();
    expect(within(dialog).getByText("meaning of harbor")).toBeVisible();
    const group = within(dialog).getByRole("group", { name: t.prompt });
    expect(within(group).getAllByRole("button").map(button => button.textContent)).toEqual(["Againin 1 day", "Hardin 1 day", "Goodin 1 day", "Easyin 1 day"]);
    await user.click(within(group).getByRole("button", { name: /Good/ }));

    expect(await within(dialog).findByRole("heading", { level: 3, name: "journey" })).toBeVisible();
    await user.click(within(dialog).getByRole("button", { name: t.reveal }));
    expect(within(dialog).getByRole("button", { name: /Easy\s*in 15 days/ })).toBeVisible();
    await user.keyboard("4");
    expect(await within(dialog).findByRole("heading", { level: 3, name: t.done })).toHaveFocus();
    expect(ratings(fetchMock)).toEqual([["/api/v1/me/word-notes/n1/review", { rating: "good" }], ["/api/v1/me/word-notes/n2/review", { rating: "easy" }]]);
    expect(within(dialog).getByText(t.doneSummary(2))).toBeVisible();

    summary = { dueToday: 0, total: 5, today: "2026-11-18" };
    await user.click(within(dialog).getAllByRole("button", { name: t.close }).at(-1)!);
    expect(await screen.findByText(t.none)).toBeVisible();
    expect(screen.queryByRole("button", { name: new RegExp(t.start) })).toBeNull();
    expect(onReviewed).toHaveBeenCalledOnce();
  });

  it("skips a card already reviewed elsewhere and keeps a card whose rating failed", async () => {
    let status = 409;
    const queue = [card("n1", "harbor"), card("n2", "journey")];
    let served = false;
    serve((url, init) => {
      if (url.endsWith("/review/summary")) return Response.json({ dueToday: 2, total: 2, today: "2026-11-18" });
      if (url.includes("/review?size=")) { const items = served ? [] : queue; served = true; return Response.json({ items, dueToday: items.length, today: "2026-11-18" }); }
      if (init?.method === "POST") return new Response(JSON.stringify({ title: "x" }), { status, headers: { "Content-Type": "application/problem+json" } });
      return new Response(null, { status: 404 });
    });
    const user = userEvent.setup();
    render(<LocaleProvider><DueReviewPanel /></LocaleProvider>);
    await user.click(await screen.findByRole("button", { name: new RegExp(t.start) }));
    const dialog = await screen.findByRole("dialog");
    await user.click(await within(dialog).findByRole("button", { name: t.reveal }));
    await user.click(within(dialog).getByRole("button", { name: /Good/ }));
    expect(await within(dialog).findByText(t.conflict)).toBeVisible();
    expect(await within(dialog).findByRole("heading", { level: 3, name: "journey" })).toBeVisible();

    status = 503;
    await user.click(within(dialog).getByRole("button", { name: t.reveal }));
    await user.click(within(dialog).getByRole("button", { name: /Hard/ }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(t.rateError);
    expect(within(dialog).getByRole("heading", { level: 3, name: "journey" })).toBeVisible();
    expect(within(dialog).getByRole("button", { name: /Hard/ })).toBeEnabled();
  });

  it("hides on 401 or an unexpected payload, and offers a retry on failure", async () => {
    serve(() => new Response(null, { status: 401 }));
    const first = render(<LocaleProvider><DueReviewPanel /></LocaleProvider>);
    await waitFor(() => expect(screen.queryByRole("region", { name: t.panelTitle })).toBeNull());
    first.unmount();
    serve(() => Response.json({ items: [], page: 0, hasMore: false }));
    const second = render(<LocaleProvider><DueReviewPanel /></LocaleProvider>);
    await waitFor(() => expect(screen.queryByText(t.panelTitle)).toBeNull());
    second.unmount();
    let fail = true;
    serve(() => fail ? new Response(null, { status: 503 }) : Response.json({ dueToday: 0, total: 1, today: "2026-11-18" }));
    const user = userEvent.setup();
    render(<LocaleProvider><DueReviewPanel /></LocaleProvider>);
    expect(await screen.findByRole("alert")).toHaveTextContent(t.loadError);
    fail = false;
    await user.click(screen.getByRole("button", { name: t.retry }));
    expect(await screen.findByText(t.none)).toBeVisible();
  });

  it("opens the session from ?review=due", async () => {
    window.history.replaceState(null, "", "/home/vocabulary?review=due");
    serve(url => url.endsWith("/review/summary") ? Response.json({ dueToday: 1, total: 1, today: "2026-11-18" }) : Response.json({ items: [card("n1", "harbor")], dueToday: 1, today: "2026-11-18" }));
    render(<LocaleProvider><DueReviewPanel /></LocaleProvider>);
    expect(await screen.findByRole("dialog", { name: t.title })).toBeVisible();
    expect(window.location.search).toBe("");
  });
});

describe("home due-words link", () => {
  // REVIEW-001: the home link reads the combined overview (saved words and missed questions) in one request.
  const overview = (words: { dueToday: number; total: number }, missed = { dueToday: 0, total: 0 }) =>
    ({ words, missed, dueToday: words.dueToday + missed.dueToday, today: "2026-11-18" });
  it("links to the due session, says when the day is done, and stays hidden for empty notebooks and guests", async () => {
    let body = overview({ dueToday: 3, total: 4 });
    const fetchMock = serve(url => url.endsWith("/api/v1/me/review/summary") ? Response.json(body) : new Response(null, { status: 404 }));
    const view = render(<LocaleProvider><DueWordsLink /></LocaleProvider>);
    expect(await screen.findByRole("link", { name: t.home(3) })).toHaveAttribute("href", "/home/vocabulary?review=due");
    view.unmount();
    body = overview({ dueToday: 0, total: 4 });
    const done = render(<LocaleProvider><DueWordsLink /></LocaleProvider>);
    expect(await screen.findByText(t.homeNone)).toBeVisible();
    done.unmount();
    body = overview({ dueToday: 0, total: 0 });
    const empty = render(<LocaleProvider><DueWordsLink /></LocaleProvider>);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    expect(empty.container).toBeEmptyDOMElement();
    empty.unmount();
    render(<GuestProvider><LocaleProvider><DueWordsLink /></LocaleProvider></GuestProvider>);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("also links to the missed-question session when some are due, even without saved words", async () => {
    serve(() => Response.json(overview({ dueToday: 0, total: 0 }, { dueToday: 2, total: 5 })));
    render(<LocaleProvider><DueWordsLink /></LocaleProvider>);
    expect(await screen.findByRole("link", { name: missedReviewCopy.en.home(2) })).toHaveAttribute("href", "/home/vocabulary?missed=due");
    expect(screen.queryByText(t.homeNone)).toBeNull();
  });

  it("shows nothing when the overview fails or has an unexpected shape", async () => {
    const fetchMock = serve(() => new Response(null, { status: 503 }));
    const failed = render(<LocaleProvider><DueWordsLink /></LocaleProvider>);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(failed.container).toBeEmptyDOMElement();
    failed.unmount();
    serve(() => Response.json({ dueToday: 2, total: 2, today: "2026-11-18" })); // the old word-notes shape
    const old = render(<LocaleProvider><DueWordsLink /></LocaleProvider>);
    await waitFor(() => expect(old.container).toBeEmptyDOMElement());
  });
});
