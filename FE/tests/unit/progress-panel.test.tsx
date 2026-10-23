import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProgressPanel } from "@/features/progress/components/progress-panel";
import { LocaleProvider } from "@/i18n/locale-provider";
import type { ProgressItem, ProgressPage } from "@/features/progress/types";

const unfinished: ProgressItem = {
  id: "progress-1",
  lessonId: "lesson-1",
  contentKey: "lesson.short-i",
  title: "Short i",
  status: "in_progress",
  percentage: 45,
  resumePosition: { schemaVersion: 1, stepKey: "practice.sound-2", itemIndex: 1 },
  version: 3,
  lastAccessedAt: "2026-10-23T12:00:00Z",
  completedAt: null,
};

function page(items: ProgressItem[]): ProgressPage {
  return { items, page: 0, size: 50, hasMore: false };
}

function renderPanel() {
  localStorage.setItem("tenglish-locale", "en");
  return render(<LocaleProvider><ProgressPanel /></LocaleProvider>);
}

describe("lesson progress panel", () => {
  it("shows loading and restores a saved checkpoint through the keyboard-accessible control", async () => {
    let finish!: (response: Response) => void;
    vi.mocked(fetch).mockReturnValue(new Promise<Response>(resolve => { finish = resolve; }));
    const user = userEvent.setup();
    renderPanel();

    expect(screen.getByRole("status")).toHaveTextContent("Loading progress");
    finish(Response.json(page([unfinished])));
    expect(await screen.findByRole("heading", { name: "Short i" })).toBeVisible();
    const resume = screen.getByRole("button", { name: "Resume lesson" });
    resume.focus();
    expect(resume).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("status")).toHaveTextContent("Ready to continue from practice.sound-2 · 2");
  });

  it("renders the empty state", async () => {
    vi.mocked(fetch).mockResolvedValue(Response.json(page([])));
    renderPanel();
    expect(await screen.findByText("You have no saved lesson progress yet.")).toBeVisible();
  });

  it("renders an unauthenticated state without exposing progress data", async () => {
    vi.mocked(fetch).mockResolvedValue(Response.json({ title: "Authentication required" }, { status: 401 }));
    renderPanel();
    expect(await screen.findByRole("alert")).toHaveTextContent("Your session has expired");
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
    expect(screen.queryByText("Short i")).not.toBeInTheDocument();
  });

  it("retries a failed list request", async () => {
    vi.mocked(fetch).mockResolvedValue(Response.json({ title: "Unavailable" }, { status: 503 }));
    const user = userEvent.setup();
    renderPanel();
    expect(await screen.findByRole("alert")).toHaveTextContent("Progress could not be loaded");
    vi.mocked(fetch).mockResolvedValue(Response.json(page([unfinished])));
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: "Short i" })).toBeVisible();
  });

  it("uses CSRF and expected version to mark completion without owner data", async () => {
    const completed: ProgressItem = {
      ...unfinished,
      status: "completed",
      percentage: 100,
      resumePosition: null,
      version: 4,
      completedAt: "2026-10-23T12:01:00Z",
    };
    let putBody: unknown;
    let csrfHeader: string | undefined;
    vi.mocked(fetch).mockImplementation(async (input, init) => {
      const url = String(input);
      if (url === "/api/v1/auth/csrf") return Response.json({ token: "test-csrf", headerName: "X-XSRF-TOKEN" });
      if (url.startsWith("/api/v1/me/progress/") && init?.method === "PUT") {
        putBody = JSON.parse(String(init.body)) as unknown;
        csrfHeader = new Headers(init.headers).get("X-XSRF-TOKEN") ?? undefined;
        return Response.json(completed, { headers: { "Cache-Control": "no-store" } });
      }
      return Response.json(page([unfinished]));
    });
    const user = userEvent.setup();
    renderPanel();
    await screen.findByRole("heading", { name: "Short i" });
    await user.click(screen.getByRole("button", { name: "Mark complete" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Progress saved.");
    expect(screen.getByText("Completed")).toBeVisible();
    expect(csrfHeader).toBe("test-csrf");
    expect(putBody).toEqual({ expectedVersion: 3, percentage: 100, resumePosition: null });
  });

  it("refetches after a stale-version conflict", async () => {
    let reads = 0;
    const current = { ...unfinished, percentage: 60, version: 4 };
    vi.mocked(fetch).mockImplementation(async (input, init) => {
      const url = String(input);
      if (url === "/api/v1/auth/csrf") return Response.json({ token: "test-csrf", headerName: "X-XSRF-TOKEN" });
      if (init?.method === "PUT") return Response.json({ currentVersion: 4 }, { status: 409 });
      reads += 1;
      return Response.json(page([reads > 1 ? current : unfinished]));
    });
    const user = userEvent.setup();
    renderPanel();
    await screen.findByRole("heading", { name: "Short i" });
    await user.click(screen.getByRole("button", { name: "Mark complete" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Progress changed on another device");
    await waitFor(() => expect(screen.getByText("60%")).toBeVisible());
    expect(reads).toBeGreaterThanOrEqual(2);
  });
});
