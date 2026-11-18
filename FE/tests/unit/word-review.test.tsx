import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { WordReview } from "@/features/vocabulary/components/word-review";
import { WordNotebook } from "@/features/vocabulary/components/word-notebook";
import type { WordNote } from "@/features/vocabulary/word-notes-api";
import { wordReviewCopy } from "@/i18n/word-review";
const notes: WordNote[] = ["usually", "shelf"].map((term, i) => ({ term, partOfSpeech: "noun", id: `note-${i}`, ipa: "/test/", meaningEn: `English ${term}`, meaningVi: `Nghĩa ${term}`, meaningEs: `Español ${term}`, example: `Example ${term}`, sourceTitle: "", sourceUrl: "", licenseName: "", licenseUrl: "", translationSource: "authored", createdAt: "2026-10-25T00:00:00Z" }));
beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value() { this.open = true; } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value() { this.open = false; } });
  vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), speak: vi.fn() });
  vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; constructor(public text: string) {} });
});
it("reveals only on demand, repeats forgotten words, counts unique remembered cards and restarts", async () => {
  const user = userEvent.setup(); render(<LocaleProvider><WordReview notes={notes} onClose={() => {}} /></LocaleProvider>);
  const dialog = screen.getByRole("dialog");
  expect(screen.getByRole("button", { name: "Đóng ôn từ" })).toHaveFocus();
  expect(screen.queryByText("Nghĩa usually")).not.toBeInTheDocument(); expect(screen.queryByRole("button", { name: "Đã nhớ" })).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Xem nghĩa" })); await user.click(screen.getByRole("button", { name: "Cần ôn lại" }));
  expect(within(dialog).getByRole("heading", { name: "shelf" })).toBeVisible(); expect(screen.getByRole("progressbar")).toHaveValue(0);
  expect(screen.getByRole("button", { name: "Xem nghĩa" })).toHaveFocus();
  await user.click(screen.getByRole("button", { name: "Xem nghĩa" })); await user.dblClick(screen.getByRole("button", { name: "Đã nhớ" }));
  expect(screen.getByRole("heading", { name: "usually" })).toBeVisible(); expect(screen.getByRole("progressbar")).toHaveValue(1);
  await user.click(screen.getByRole("button", { name: "Xem nghĩa" })); await user.click(screen.getByRole("button", { name: "Đã nhớ" }));
  expect(screen.getByRole("heading", { name: "Đã ôn hết lượt này!" })).toHaveFocus(); expect(screen.getByRole("progressbar")).toHaveValue(2);
  await user.click(screen.getByRole("button", { name: "Ôn lại từ đầu" })); expect(screen.getByRole("progressbar")).toHaveValue(0);
  expect(screen.getByRole("heading", { name: "usually" })).toBeVisible(); expect(screen.queryByText("Nghĩa usually")).not.toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled(); expect(localStorage.length).toBe(0);
});
it("handles a single repeated card and empty rounds without false completion", async () => {
  const user = userEvent.setup(); const view = render(<LocaleProvider><WordReview notes={[notes[0]]} onClose={() => {}} /></LocaleProvider>);
  for (let i = 0; i < 3; i++) { await user.click(screen.getByRole("button", { name: "Xem nghĩa" })); await user.click(screen.getByRole("button", { name: "Cần ôn lại" })); }
  expect(screen.getByRole("progressbar")).toHaveValue(0); expect(screen.queryByRole("button", { name: "Ôn lại từ đầu" })).not.toBeInTheDocument();
  view.unmount(); render(<LocaleProvider><WordReview notes={[]} onClose={() => {}} /></LocaleProvider>);
  expect(screen.getByText("Chưa có từ để ôn.")).toBeVisible(); expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
});
it.each(["en", "es"] as const)("uses %s labels, safely falls back to saved meaning and handles missing IPA", async locale => {
  localStorage.setItem("tenglish-locale", locale); const user = userEvent.setup(); const t = wordReviewCopy[locale];
  render(<LocaleProvider><WordReview notes={[{ ...notes[0], ipa: "", meaningEn: "", meaningEs: "" }]} onClose={() => {}} /></LocaleProvider>);
  await user.click(await screen.findByRole("button", { name: t.reveal }));
  expect(screen.getByText("Nghĩa usually")).toHaveAttribute("lang", "vi"); expect(screen.getByText(t.fallback)).toBeVisible();
  expect(screen.queryByText("/test/")).not.toBeInTheDocument();
});
it("bounds duplicate playback and stops audio when moving or unmounting; missing speech remains usable", async () => {
  const user = userEvent.setup(); const view = render(<LocaleProvider><WordReview notes={notes} onClose={() => {}} /></LocaleProvider>);
  await user.click(screen.getByRole("button", { name: "Nghe phát âm" })); expect(speechSynthesis.speak).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "Đang phát…" })).toBeDisabled();
  expect(screen.queryByRole("button", { name: "Dừng phát" })).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Xem nghĩa" })); await user.click(screen.getByRole("button", { name: "Đã nhớ" })); expect(speechSynthesis.cancel).toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Nghe phát âm" })); const cancel = speechSynthesis.cancel; view.unmount(); expect(cancel).toHaveBeenCalledTimes(2);
  vi.stubGlobal("SpeechSynthesisUtterance", undefined); vi.stubGlobal("speechSynthesis", undefined);
  render(<LocaleProvider><WordReview notes={notes} onClose={() => {}} /></LocaleProvider>);
  await user.click(screen.getByRole("button", { name: "Nghe phát âm" })); expect(screen.getByRole("alert")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Xem nghĩa" })); expect(screen.getByText("Nghĩa usually")).toBeVisible();
});
it("reviews only loaded notebook words, resets on close and keeps load failures/empty states unavailable", async () => {
  let mode = "ready"; const user = userEvent.setup(); vi.stubGlobal("fetch", vi.fn(async () => mode === "error" ? new Response(null, { status: 503 }) : Response.json({ items: mode === "empty" ? [] : notes, page: 0, size: 50, hasMore: true })));
  const view = render(<LocaleProvider><QueryClientProvider client={new QueryClient()}><WordNotebook /></QueryClientProvider></LocaleProvider>);
  const trigger = await screen.findByRole("button", { name: "Ôn bằng flashcard · 2" }); await user.click(trigger);
  await user.click(screen.getByRole("button", { name: "Xem nghĩa" }));
  await user.click(screen.getByRole("button", { name: "Đóng ôn từ" })); expect(trigger).toHaveFocus();
  await user.click(trigger); expect(screen.queryByText("Nghĩa usually", { selector: "dialog p" })).not.toBeInTheDocument();
  // The notebook list loads once; the separate VOCAB-008 due-summary request is not a list reload.
  const listCalls = vi.mocked(fetch).mock.calls.filter(([url]) => !String(url).includes("/review"));
  expect(listCalls).toHaveLength(1); view.unmount();
  mode = "error"; const failure = render(<LocaleProvider><QueryClientProvider client={new QueryClient()}><WordNotebook /></QueryClientProvider></LocaleProvider>); expect((await screen.findAllByRole("alert")).length).toBeGreaterThan(0); expect(screen.queryByRole("button", { name: /Ôn bằng/ })).not.toBeInTheDocument(); failure.unmount();
  mode = "empty"; render(<LocaleProvider><QueryClientProvider client={new QueryClient()}><WordNotebook /></QueryClientProvider></LocaleProvider>); await waitFor(() => expect(screen.getByText(/Bạn chưa lưu từ khi đọc/)).toBeVisible()); expect(screen.queryByRole("button", { name: /Ôn bằng/ })).not.toBeInTheDocument();
});
