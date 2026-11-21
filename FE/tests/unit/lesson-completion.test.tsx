import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { GuestProvider } from "@/features/guest/guest-context";
import { resetLessonActivitySends, useLessonCompletion } from "@/components/use-lesson-completion";
import { resetFinishedLessons, useFinishedLessons } from "@/components/use-finished-lessons";
import { expectOnlyLessonCredit } from "./lesson-credit-calls";

// PROGRESS-005: finishing a lesson asks for the day's streak credit only when signed in; guests get a sign-in hint.
function Lesson({ done }: { done: boolean }) {
  const hint = useLessonCompletion("reading", "morning-at-the-cafe", done);
  const { isFinished } = useFinishedLessons();
  return <>{hint}<span>{isFinished("reading", "morning-at-the-cafe") ? "finished" : "open"}</span></>;
}

const ok = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
beforeEach(() => {
  localStorage.clear(); localStorage.setItem("tenglish-locale", "vi");
  resetFinishedLessons(); resetLessonActivitySends();
  vi.stubGlobal("fetch", vi.fn(async (url: string) => url.endsWith("/auth/csrf")
    ? ok({ token: "t", headerName: "X-XSRF-TOKEN" })
    : ok({ lessonKey: "reading:morning-at-the-cafe", learningDate: "2026-11-21", alreadyRecorded: false }, 201)));
});
afterEach(() => vi.unstubAllGlobals());

it("a signed-in finish marks the lesson and sends exactly one completion-only credit", async () => {
  const view = render(<LocaleProvider><Lesson done={false} /></LocaleProvider>);
  expect(fetch).not.toHaveBeenCalled();
  view.rerender(<LocaleProvider><Lesson done /></LocaleProvider>);
  expect(screen.getByText("finished")).toBeInTheDocument();
  await waitFor(() => expect(expectOnlyLessonCredit("reading:morning-at-the-cafe").filter(call => call.method === "POST")).toHaveLength(1));
  view.rerender(<LocaleProvider><Lesson done={false} /></LocaleProvider>);
  view.rerender(<LocaleProvider><Lesson done /></LocaleProvider>);
  await new Promise(resolve => setTimeout(resolve, 20));
  expect(expectOnlyLessonCredit().filter(call => call.method === "POST")).toHaveLength(1); // replay in the same page view: no second send
  expect(screen.queryByRole("link")).toBeNull();
});

it("a failed send stays silent, keeps the local mark and can retry on the next finish", async () => {
  vi.mocked(fetch).mockRejectedValue(new TypeError("offline"));
  const view = render(<LocaleProvider><Lesson done /></LocaleProvider>);
  expect(screen.getByText("finished")).toBeInTheDocument();
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
  expect(screen.queryByRole("alert")).toBeNull();
  view.rerender(<LocaleProvider><Lesson done={false} /></LocaleProvider>);
  view.rerender(<LocaleProvider><Lesson done /></LocaleProvider>);
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
});

it("guests record nothing on the server and see a localized sign-in link", async () => {
  render(<LocaleProvider><GuestProvider><Lesson done /></GuestProvider></LocaleProvider>);
  expect(screen.getByText("finished")).toBeInTheDocument();
  const link = await screen.findByRole("link", { name: "Đăng nhập để tính bài này vào chuỗi ngày học" });
  expect(link).toHaveAttribute("href", "/login");
  await new Promise(resolve => setTimeout(resolve, 20));
  expect(fetch).not.toHaveBeenCalled();
});

it("guests see no hint before finishing", () => {
  render(<LocaleProvider><GuestProvider><Lesson done={false} /></GuestProvider></LocaleProvider>);
  expect(screen.queryByRole("link")).toBeNull();
});
