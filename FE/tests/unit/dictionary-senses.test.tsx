import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, it, vi } from "vitest";
import { DictionarySenses } from "@/features/vocabulary/components/dictionary-senses";
import { LocaleProvider, useLocale } from "@/i18n/locale-provider";

it("loads only the expanded word and reuses fresh data on reopening", async () => {
  const request = vi.fn(async (url: string) => { expect(url).toContain("/dictionary/senses"); return Response.json({ senses: [{ id: "operate", partOfSpeech: "verb", definition: "To operate", example: "It runs.", translation: "vận hành", translationSource: "MyMemory" }] }); });
  vi.stubGlobal("fetch", request);
  const client = new QueryClient();
  const view = render(<QueryClientProvider client={client}><LocaleProvider><DictionarySenses term="run" /><DictionarySenses term="walk" /></LocaleProvider></QueryClientProvider>);
  expect(request).not.toHaveBeenCalled();
  const details = view.container.querySelector("details")!;
  details.open = true;
  fireEvent(details, new Event("toggle"));
  await screen.findByText("To operate");
  expect(screen.getByText(/vận hành/)).toBeInTheDocument();
  expect(screen.getByText("MyMemory")).toBeInTheDocument();
  expect(request).toHaveBeenCalledTimes(1);
  expect(request.mock.calls[0][0]).toContain("term=run");
  details.open = false;
  fireEvent(details, new Event("toggle"));
  details.open = true;
  fireEvent(details, new Event("toggle"));
  await waitFor(() => expect(screen.getByText("To operate")).toBeInTheDocument());
  expect(request).toHaveBeenCalledTimes(1);
  view.unmount();
  client.clear();
  vi.unstubAllGlobals();
});


it("shows failure, retries explicitly, and renders an empty result", async () => {
  let fail = true;
  const request = vi.fn(async () => fail ? new Response(null, { status: 503 }) : Response.json({ senses: [] }));
  vi.stubGlobal("fetch", request);
  const client = new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } });
  const view = render(<QueryClientProvider client={client}><LocaleProvider><DictionarySenses term="run" /></LocaleProvider></QueryClientProvider>);
  const details = view.container.querySelector("details")!;
  details.open = true;
  fireEvent(details, new Event("toggle"));
  await screen.findByText("Không thể tải các nghĩa khác.");
  fail = false;
  fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
  await screen.findByText("Chưa có nghĩa bổ sung cho từ này.");
  view.unmount(); client.clear(); vi.unstubAllGlobals();
});

function SwitchLocale() {
  const { setLocale } = useLocale();
  return <button onClick={() => setLocale("en")}>English</button>;
}
function open(client = new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } }), popup = false) {
  const view = render(<QueryClientProvider client={client}><LocaleProvider><DictionarySenses term="run" initiallyExpanded={popup} /></LocaleProvider></QueryClientProvider>);
  if (!popup) {
    const details = view.container.querySelector("details")!;
    details.open = true;
    fireEvent(details, new Event("toggle"));
  }
  return { view, done: () => { view.unmount(); client.clear(); vi.unstubAllGlobals(); } };
}

it.each([
  [404, "Chưa có nghĩa bổ sung cho từ này.", null, 1],
  [401, "Phiên đăng nhập đã hết.", null, 1],
  [429, "Bạn tra cứu quá nhiều. Hãy đợi một phút rồi thử lại.", "Thử lại", 1],
  [503, "Không thể tải các nghĩa khác.", "Thử lại", 2],
])("handles status %i with its own message and retry policy", async (code, message, button, requests) => {
  const request = vi.fn(async () => new Response(null, { status: code }));
  vi.stubGlobal("fetch", request);
  const { done } = open();
  await screen.findByText(message);
  expect(screen.queryByRole("button")?.textContent ?? null).toBe(button);
  expect(request).toHaveBeenCalledTimes(requests);
  done();
});

it("offers to load missing translations, keeps the first three popup cards open and credits sources once", async () => {
  let complete = false;
  const sense = (id: number) => ({ id: `s${id}`, partOfSpeech: "noun", definition: `Sense ${id}`, example: "", translation: complete || id === 0 ? `nghĩa ${id}` : "",
    translationSource: complete || id === 0 ? "MyMemory" : "", sourceUrl: "https://dictionaryapi.dev/", licenseName: "", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0" });
  const request = vi.fn(async () => Response.json({ senses: [0, 1, 2, 3].map(sense) }));
  vi.stubGlobal("fetch", request);
  const { view, done } = open(undefined, true);
  const button = await screen.findByRole("button", { name: "Tải bản dịch còn thiếu" });
  expect([...view.container.querySelectorAll<HTMLDetailsElement>("[data-sense-card]")].map(card => card.open)).toEqual([true, true, true, false]);
  expect(screen.getAllByRole("link").map(link => link.textContent)).toEqual(["Dictionary API", "License", "MyMemory"]);
  complete = true;
  fireEvent.click(button);
  expect(screen.getAllByRole("status")[0]).toHaveFocus();
  await screen.findByText("nghĩa 3");
  expect(screen.queryByRole("button", { name: "Tải bản dịch còn thiếu" })).not.toBeInTheDocument();
  expect(request).toHaveBeenCalledTimes(2);
  done();
});

it("keeps different words apart and reuses a word across interface languages", async () => {
  const request = vi.fn(async () => Response.json({ senses: [] }));
  vi.stubGlobal("fetch", request);
  const client = new QueryClient();
  const view = render(<QueryClientProvider client={client}><LocaleProvider><SwitchLocale /><DictionarySenses term="run" /><DictionarySenses term="walk" /></LocaleProvider></QueryClientProvider>);
  for (const details of view.container.querySelectorAll("details")) {
    details.open = true;
    fireEvent(details, new Event("toggle"));
  }
  await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
  await waitFor(() => expect(client.getQueryData(["dictionary", "senses", "run"])).toBeDefined());
  expect(client.getQueryData(["dictionary", "senses", "walk"])).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "English" }));
  await waitFor(() => expect(screen.getAllByText("No additional meanings available.")).toHaveLength(2));
  expect(request).toHaveBeenCalledTimes(2);
  view.unmount(); client.clear(); vi.unstubAllGlobals();
});

it("does not offer to load a translation that is never made for a definition over 500 bytes", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ senses: [{ id: "long", partOfSpeech: "noun", definition: "x".repeat(501), example: "", translation: "" }] })));
  const { done } = open(undefined, true);
  await screen.findByText("Chưa tải được nghĩa tiếng Việt.");
  expect(screen.queryByRole("button", { name: "Tải bản dịch còn thiếu" })).not.toBeInTheDocument();
  done();
});
