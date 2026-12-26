import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { FloatingDictionary } from "@/features/vocabulary/components/floating-dictionary";
import { openQuickDictionary, QuickDictionaryButton } from "@/features/vocabulary/components/quick-dictionary-button";
import { analyzeEnding } from "@/features/vocabulary/inflection-pronunciation";

let pathname = "/home";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

const entry = { term: "story", searchedTerm: "stories", resolvedTerm: "story", ipa: "/ˈstɔː.ri/", meaningEn: "an account of events", meaningVi: "câu chuyện", meaningEs: "", example: "She told a complete story.", exampleTranslation: "Cô ấy kể một câu chuyện hoàn chỉnh.", sourceTitle: "Dictionary API", sourceUrl: "https://dictionaryapi.dev/", licenseName: "", licenseUrl: "", translationSource: "MyMemory", partial: false };
let requests: { url: string; init?: RequestInit }[];
beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value: function (this: HTMLDialogElement) { this.setAttribute("open", ""); } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value: function (this: HTMLDialogElement) { this.removeAttribute("open"); } });
  requests = []; pathname = "/home"; localStorage.clear();
  vi.stubGlobal("fetch", vi.fn(async (input, init) => {
    const url = String(input); requests.push({ url, init });
    if (url.includes("/dictionary")) return Response.json(entry);
    if (url.includes("/word-notes") && !init?.method) return Response.json({ items: [], page: 0, size: 1, hasMore: false });
    if (url.includes("/csrf")) return Response.json({ headerName: "X-XSRF-TOKEN", token: "fixture" });
    if (init?.method === "POST") return Response.json({ ...entry, id: "note-1", createdAt: "2026-10-31T00:00:00Z" }, { status: 201 });
    return new Response(null, { status: 503 });
  }));
  vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), speak: vi.fn() });
  vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; constructor(public text: string) {} });
});
afterEach(() => { cleanup(); Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal"); Reflect.deleteProperty(HTMLDialogElement.prototype, "close"); vi.unstubAllGlobals(); });

it("expands, explains a resolved plural, reveals the sentence meaning and saves with CSRF", async () => {
  const user = userEvent.setup(); render(<LocaleProvider><QuickDictionaryButton /><FloatingDictionary /></LocaleProvider>);
  await user.click(screen.getByRole("button", { name: "Mở tra từ nhanh" }));
  await user.click(screen.getByRole("button", { name: "Tra từ" }));
  const input = screen.getByRole("textbox", { name: "Từ tiếng Anh" }); expect(input).toHaveFocus();
  await user.type(input, "stories"); await user.click(screen.getByRole("button", { name: "Tra từ" }));
  expect(await screen.findByRole("heading", { name: "story" })).toBeVisible();
  expect(screen.getByText(/Bạn đã tìm “stories”/)).toBeVisible(); expect(screen.getByText(entry.exampleTranslation)).not.toBeVisible();
  await user.click(screen.getByText("Xem nghĩa câu")); expect(screen.getByText(entry.exampleTranslation)).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Nghe từ" })); expect(speechSynthesis.speak).toHaveBeenCalledTimes(1);
  await user.click(screen.getByRole("button", { name: "Lưu từ" })); await waitFor(() => expect(screen.getByRole("button", { name: "Đã lưu" })).toBeDisabled());
  const post = requests.find(request => request.init?.method === "POST")!; expect(new Headers(post.init?.headers).get("X-XSRF-TOKEN")).toBe("fixture"); expect(JSON.parse(String(post.init?.body))).not.toHaveProperty("userId");
  await user.click(screen.getByRole("button", { name: "Đóng công cụ tra nhanh" })); expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  // UI-011: the header button reopens the panel and gets focus back on close.
  expect(screen.getByRole("button", { name: "Mở tra từ nhanh" })).toHaveFocus();
});

it("rejects phrases locally and reports provider rate limits", async () => {
  const user = userEvent.setup(); render(<LocaleProvider><QuickDictionaryButton /><FloatingDictionary /></LocaleProvider>); await user.click(screen.getByRole("button", { name: "Mở tra từ nhanh" })); await user.click(screen.getByRole("button", { name: "Tra từ" }));
  const input = screen.getByRole("textbox", { name: "Từ tiếng Anh" }); await user.type(input, "two words"); await user.click(screen.getByRole("button", { name: "Tra từ" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Nhập một từ tiếng Anh"); expect(requests).toHaveLength(0);
  await user.clear(input); await user.type(input, "busy"); vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 429 })); await user.click(screen.getByRole("button", { name: "Tra từ" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Bạn tra từ quá nhanh");
});

it("lets guests look up words without checking or saving personal vocabulary", async () => {
  pathname = "/guest/ipa";
  const user = userEvent.setup(); render(<LocaleProvider><QuickDictionaryButton /><FloatingDictionary /></LocaleProvider>);
  await user.click(screen.getByRole("button", { name: "Mở tra từ nhanh" })); await user.click(screen.getByRole("button", { name: "Tra từ" }));
  await user.type(screen.getByRole("textbox", { name: "Từ tiếng Anh" }), "stories"); await user.click(screen.getByRole("button", { name: "Tra từ" }));
  expect(await screen.findByRole("heading", { name: "story" })).toBeVisible(); expect(screen.queryByRole("button", { name: "Lưu từ" })).not.toBeInTheDocument();
  expect(requests.filter(request => request.url.includes("/word-notes"))).toEqual([]);
});

it("classifies regular ending sounds, shows the caveat and exposes speech for each form", async () => {
  expect(analyzeEnding("walk")).toEqual({ base: "walk", sForm: "walks", sSound: "/s/", edForm: "walked", edSound: "/t/" });
  expect(analyzeEnding("watch")).toMatchObject({ sForm: "watches", sSound: "/ɪz/", edForm: "watched", edSound: "/t/" });
  expect(analyzeEnding("love")).toMatchObject({ sForm: "loves", sSound: "/z/", edForm: "loved", edSound: "/d/" });
  expect(analyzeEnding("want")).toMatchObject({ edForm: "wanted", edSound: "/ɪd/" }); expect(analyzeEnding("two words")).toBeUndefined();
  const user = userEvent.setup(); render(<LocaleProvider><QuickDictionaryButton /><FloatingDictionary /></LocaleProvider>); await user.click(screen.getByRole("button", { name: "Mở tra từ nhanh" })); await user.click(screen.getByRole("button", { name: "Đọc s/es/ed" }));
  const input = screen.getByRole("textbox", { name: "Nhập động từ hoặc danh từ gốc" }); expect(input).toHaveFocus(); await user.type(input, "walk"); await user.click(screen.getByRole("button", { name: "Xem cách đọc đuôi" }));
  expect(screen.getByText("walks")).toBeVisible(); expect(screen.getByText("/s/")).toBeVisible(); expect(screen.getByText("walked")).toBeVisible(); expect(screen.getByText("/t/")).toBeVisible(); expect(screen.getByText(/gợi ý học dựa trên chính tả/)).toBeVisible();
  expect(screen.getByRole("button", { name: "Nghe: walk" })).toBeVisible(); expect(screen.getByRole("button", { name: "Nghe: walks" })).toBeVisible(); expect(screen.getByRole("button", { name: "Nghe: walked" })).toBeVisible(); await user.click(screen.getByRole("button", { name: "Nghe: walks" })); expect(speechSynthesis.speak).toHaveBeenCalledTimes(1);
});

// VOCAB-016-AC3: any form of an irregular verb shows its three forms, locally, also when the online lookup fails.
it("shows the irregular verb forms for a past form even when the online lookup fails, and links to the table", async () => {
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => { requests.push({ url: String(input) }); return new Response(null, { status: 503 }); }));
  const user = userEvent.setup(); render(<LocaleProvider><QuickDictionaryButton /><FloatingDictionary /></LocaleProvider>);
  await user.click(screen.getByRole("button", { name: "Mở tra từ nhanh" })); await user.click(screen.getByRole("button", { name: "Tra từ" }));
  await user.type(screen.getByRole("textbox", { name: "Từ tiếng Anh" }), "went"); await user.click(screen.getByRole("button", { name: "Tra từ" }));
  const box = await screen.findByRole("region", { name: "Động từ bất quy tắc" });
  expect(box).toHaveTextContent("go · went · gone"); expect(box).toHaveTextContent("(đi)");
  expect(screen.getByRole("link", { name: "Mở bảng động từ bất quy tắc" })).toHaveAttribute("href", "/home/irregular-verbs");
  expect(await screen.findByRole("alert")).toBeVisible();
  expect(requests.every(request => !request.url.includes("irregular"))).toBe(true);
});

it("shows no irregular verb box for a regular verb and links guests to the guest table", async () => {
  pathname = "/guest/reading";
  const user = userEvent.setup(); render(<LocaleProvider><QuickDictionaryButton /><FloatingDictionary /></LocaleProvider>);
  await user.click(screen.getByRole("button", { name: "Mở tra từ nhanh" })); await user.click(screen.getByRole("button", { name: "Tra từ" }));
  const input = screen.getByRole("textbox", { name: "Từ tiếng Anh" });
  await user.type(input, "stories"); await user.click(screen.getByRole("button", { name: "Tra từ" }));
  await screen.findByRole("heading", { name: "story" });
  expect(screen.queryByRole("region", { name: "Động từ bất quy tắc" })).not.toBeInTheDocument();
  await user.clear(input); await user.type(input, "Bought"); await user.click(screen.getByRole("button", { name: "Tra từ" }));
  expect(await screen.findByRole("link", { name: "Mở bảng động từ bất quy tắc" })).toHaveAttribute("href", "/guest/irregular-verbs");
});

it("opens on a given word, looks it up at once and returns focus to the element that asked", async () => {
  const user = userEvent.setup(); render(<LocaleProvider><button type="button">từ sai</button><FloatingDictionary /></LocaleProvider>);
  const trigger = screen.getByRole("button", { name: "từ sai" });
  act(() => { openQuickDictionary(trigger, "stories"); });
  expect(await screen.findByRole("heading", { name: "story" })).toBeVisible();
  expect(screen.getByRole("textbox", { name: "Từ tiếng Anh" })).toHaveValue("stories");
  await user.keyboard("{Escape}");
  screen.getByRole("dialog").dispatchEvent(new Event("cancel", { cancelable: true }));
  await waitFor(() => expect(trigger).toHaveFocus());
});
