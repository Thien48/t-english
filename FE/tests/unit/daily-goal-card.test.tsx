import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { GuestProvider } from "@/features/guest/guest-context";
import { DailyGoalCard } from "@/features/progress/components/daily-goal-card";
import { dailyGoalCopy } from "@/i18n/daily-goal";

// PROGRESS-006: the Home card for today's activity goal.
const t = dailyGoalCopy.vi;
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
let server: { goal: 1 | 2 | 3 | null; completedToday: number; learningDate: string };
let failPut = false;
beforeEach(() => {
  localStorage.clear(); localStorage.setItem("tenglish-locale", "vi"); failPut = false;
  server = { goal: null, completedToday: 1, learningDate: "2026-11-21" };
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    if (url.endsWith("/auth/csrf")) return json({ token: "t", headerName: "X-XSRF-TOKEN" });
    if (url.endsWith("/me/daily-goal") && init?.method === "PUT") {
      if (failPut) return json({ status: 500 }, 500);
      server = { ...server, goal: JSON.parse(String(init.body)).goal }; return json(server);
    }
    if (url.endsWith("/me/daily-goal")) return json(server);
    throw new Error(`unexpected ${url}`);
  }));
});
afterEach(() => vi.unstubAllGlobals());
const renderCard = (guest = false) => render(<LocaleProvider>{guest ? <GuestProvider><DailyGoalCard /></GuestProvider> : <DailyGoalCard />}</LocaleProvider>);

it("offers 1, 2 or 3 activities when no goal is set, then shows progress as text and a bar", async () => {
  const user = userEvent.setup();
  renderCard();
  expect(screen.getByRole("status")).toHaveTextContent(t.loading);
  const group = await screen.findByRole("group", { name: t.choose });
  expect(screen.getByText(new RegExp(t.noGoalToday(1)))).toBeVisible();
  await user.click(screen.getByRole("button", { name: t.option(2) }));
  expect(await screen.findByText(t.remaining(1))).toBeVisible();
  expect(screen.getByRole("progressbar", { name: t.progress(1, 2) })).toHaveAttribute("value", "1");
  expect(screen.getByText(t.progress(1, 2))).toBeVisible();
  expect(group).not.toBeInTheDocument();
  const put = vi.mocked(fetch).mock.calls.find(([, init]) => init?.method === "PUT")!;
  expect(JSON.parse(String(put[1]!.body))).toEqual({ goal: 2 });
});

it("marks a reached goal with an icon and text, and can change or remove it", async () => {
  server = { goal: 1, completedToday: 3, learningDate: "2026-11-21" };
  const user = userEvent.setup();
  renderCard();
  expect(await screen.findByText(t.reached)).toBeVisible();
  expect(screen.getByText(t.progress(3, 1))).toHaveTextContent("1/1");
  await user.click(screen.getByRole("button", { name: t.change }));
  expect(screen.getByRole("button", { name: t.option(1) })).toHaveAttribute("aria-pressed", "true");
  await user.click(screen.getByRole("button", { name: t.option(3) }));
  expect(await screen.findByText(t.reached)).toBeVisible(); // 3 done of 3
  await user.click(screen.getByRole("button", { name: t.change }));
  await user.click(screen.getByRole("button", { name: t.clear }));
  expect(await screen.findByRole("group", { name: t.choose })).toBeVisible();
});

it("keeps the old goal and shows an alert when saving fails", async () => {
  server = { goal: 2, completedToday: 0, learningDate: "2026-11-21" }; failPut = true;
  const user = userEvent.setup();
  renderCard();
  await user.click(await screen.findByRole("button", { name: t.change }));
  await user.click(screen.getByRole("button", { name: t.option(3) }));
  expect(await screen.findByRole("alert")).toHaveTextContent(t.saveError);
  expect(screen.getByRole("button", { name: t.option(2) })).toHaveAttribute("aria-pressed", "true");
});

it("shows a retry on load errors, hides for 401 and never calls the API for guests", async () => {
  vi.mocked(fetch).mockResolvedValueOnce(json({ status: 503 }, 503));
  const user = userEvent.setup();
  const view = renderCard();
  expect(await screen.findByRole("alert")).toHaveTextContent(t.error);
  await user.click(screen.getByRole("button", { name: t.retry }));
  expect(await screen.findByRole("group", { name: t.choose })).toBeVisible();
  view.unmount();
  vi.mocked(fetch).mockResolvedValueOnce(json({ status: 401 }, 401));
  const hidden = renderCard();
  await waitFor(() => expect(hidden.container).toBeEmptyDOMElement());
  hidden.unmount();
  vi.mocked(fetch).mockClear();
  const guest = renderCard(true);
  expect(guest.container).toBeEmptyDOMElement();
  expect(fetch).not.toHaveBeenCalled();
});
