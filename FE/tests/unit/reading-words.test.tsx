import { render, screen, within, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { ReadingPractice } from "@/features/reading/components/reading-practice";
import { readingLessons } from "@/features/reading/catalog";
import { authoredWord, readingParts } from "@/features/reading/word-entries";
import { validTerm, safeWordSource, type WordNote } from "@/features/vocabulary/word-notes-api";
import { WordNotebook } from "@/features/vocabulary/components/word-notebook";

let notes: WordNote[]; let requests: { url: string; init?: RequestInit }[]; let failSave: boolean;
beforeEach(() => {
  notes = []; requests = []; failSave = false; localStorage.clear();
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value() { this.open = true; } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value() { this.open = false; } });
  vi.stubGlobal("fetch", vi.fn(async (input, init) => {
    const url = String(input); requests.push({ url, init });
    if (url.includes("csrf")) return Response.json({ headerName: "X-XSRF-TOKEN", token: "fixture" });
    if (init?.method === "POST") {
      if (failSave) return new Response(null, { status: 503 });
      const note = { ...JSON.parse(String(init.body)), id: "note-1", createdAt: "2026-10-25T00:00:00Z" } as WordNote; notes = [note]; return Response.json(note, { status: 201 });
    }
    if (init?.method === "DELETE") { notes = []; return new Response(null, { status: 204 }); }
    if (url.startsWith("/api/v1/dictionary")) return new Response(null, { status: 503 });
    return Response.json({ items: notes, page: 0, size: 50, hasMore: false });
  }));
  vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), speak: vi.fn() });
  vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; constructor(public text: string) {} });
});
afterEach(() => vi.unstubAllGlobals());

it("has six complete lessons, covers their highlighted IPA entries and preserves exact text/boundaries", () => {
  expect(readingLessons).toHaveLength(6);
  expect(new Set(readingLessons.map(lesson => lesson.level))).toEqual(new Set(["A1", "A2", "B1"]));
  for (const lesson of readingLessons) {
    for (const item of lesson.vocabulary) {
      const word = authoredWord(item.word, lesson)!;
      expect(word.ipa).toMatch(/^\/.+\/$/); expect(word.meaningVi).not.toBe(""); expect(word.meaningEs).not.toBe(""); expect(word.example).not.toBe("");
    }
    for (const paragraph of lesson.paragraphs) expect(readingParts(paragraph, lesson.vocabulary.map(word => word.word)).map(part => part.text).join("")).toBe(paragraph);
  }
  expect(readingParts("shelf shelves Shelf.", ["shelf"]).filter(part => part.word).map(part => part.text)).toEqual(["shelf", "Shelf"]);
  for (const term of ["", "http://localhost", "one two three four five six", "a".repeat(81), "<script>"]) expect(validTerm(term)).toBe(false);
  expect(validTerm("look for")).toBe(true);
  expect(safeWordSource("javascript:alert(1)")).toBeUndefined(); expect(safeWordSource("https://dictionaryapi.dev.evil.test/")).toBeUndefined();
});

it("opens authored word without external lookup, plays once, saves with CSRF, restores after reopen and removes", async () => {
  const user = userEvent.setup(); render(<LocaleProvider><ReadingPractice /></LocaleProvider>);
  await user.click(screen.getByRole("button", { name: /Bắt đầu đọc: A morning/ }));
  const trigger = screen.getByRole("button", { name: "usually" }); await user.click(trigger);
  const dialog = screen.getByRole("dialog", { name: "usually" });
  expect(within(dialog).getByRole("button", { name: "Đóng tra từ" })).toHaveFocus();
  expect(within(dialog).getByText("/ˈjuːʒuəli/")).toBeVisible(); expect(within(dialog).getByText("thường")).toBeVisible();
  expect(requests.some(request => request.url.startsWith("/api/v1/dictionary"))).toBe(false);
  await user.click(within(dialog).getByRole("button", { name: "Nghe phát âm" }));
  expect(speechSynthesis.speak).toHaveBeenCalledTimes(1); expect(within(dialog).getByRole("button", { name: "Đang phát…" })).toBeDisabled();
  const save = within(dialog).getByRole("button", { name: "Lưu vào từ vựng của tôi" }); await waitFor(() => expect(save).toBeEnabled()); await user.click(save);
  expect(await within(dialog).findByText("Đã lưu theo tài khoản")).toBeVisible();
  const post = requests.find(request => request.init?.method === "POST")!;
  expect(new Headers(post.init?.headers).get("X-XSRF-TOKEN")).toBe("fixture"); expect(JSON.parse(String(post.init?.body))).not.toHaveProperty("userId"); expect(JSON.parse(String(post.init?.body))).not.toHaveProperty("partial");
  await user.click(within(dialog).getByRole("button", { name: "Đóng tra từ" })); expect(trigger).toHaveFocus();
  await user.click(trigger); await user.click(await screen.findByRole("button", { name: "Bỏ lưu từ này" }));
  expect(notes).toEqual([]);
});

it("keeps save failures honest and lets a bounded passage selection or manual lookup use the error fallback", async () => {
  const user = userEvent.setup(); render(<LocaleProvider><ReadingPractice /></LocaleProvider>);
  await user.click(screen.getByRole("button", { name: /Bắt đầu đọc: A morning/ }));
  const passage = document.querySelector("[data-reading-passage]")!;
  const text = passage.querySelector("p")!.firstChild!;
  act(() => { const range = document.createRange(); range.setStart(text, 0); range.setEnd(text, 5); window.getSelection()?.removeAllRanges(); window.getSelection()?.addRange(range); document.dispatchEvent(new Event("selectionchange")); });
  expect(screen.getByRole("button", { name: "Tra từ “every”" })).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Tra từ “every”" }));
  expect(await screen.findByText(/Dịch vụ tra trực tuyến đang không khả dụng/)).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Đóng tra từ" }));
  await user.click(screen.getByRole("button", { name: "usually" }));
  failSave = true;
  const save = await screen.findByRole("button", { name: "Lưu vào từ vựng của tôi" }); await waitFor(() => expect(save).toBeEnabled()); await user.click(save);
  expect(await screen.findByText(/Chưa xác nhận được thay đổi/)).toBeVisible(); expect(notes).toHaveLength(0);
  expect(screen.queryByText("Đã lưu theo tài khoản")).not.toBeInTheDocument();
});

it("reviews account notes with IPA/speech and removes only after server confirmation", async () => {
  notes = [{ ...authoredWord("usually", readingLessons[0])!, id: "note-1", createdAt: "2026-10-25T00:00:00Z" }];
  const user = userEvent.setup(); render(<LocaleProvider><WordNotebook /></LocaleProvider>);
  expect(await screen.findByRole("heading", { name: "usually" })).toBeVisible(); expect(screen.getByText("/ˈjuːʒuəli/")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Bỏ lưu từ này" }));
  await waitFor(() => expect(screen.queryByRole("heading", { name: "usually" })).not.toBeInTheDocument());
  expect(requests.filter(request => request.init?.method === "DELETE")).toHaveLength(1);
});

it("labels a saved fallback meaning in its actual language when a translation is missing", async () => {
  const word = authoredWord("usually", readingLessons[0])!;
  notes = [{ ...word, meaningEn: "", meaningEs: "", id: "note-1", createdAt: "2026-10-25T00:00:00Z" }];
  localStorage.setItem("tenglish-locale", "en");
  render(<LocaleProvider><WordNotebook /></LocaleProvider>);
  expect(await screen.findByText("thường")).toHaveAttribute("lang", "vi");
  expect(screen.getByText("Meaning in another language (translation unavailable)")).toBeVisible();
});
