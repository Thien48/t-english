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
it("keeps different words and locales in independent cache entries", async () => {
  const request = vi.fn(async () => Response.json({ senses: [] }));
  vi.stubGlobal("fetch", request);
  const client = new QueryClient();
  const view = render(<QueryClientProvider client={client}><LocaleProvider><SwitchLocale /><DictionarySenses term="run" /><DictionarySenses term="walk" /></LocaleProvider></QueryClientProvider>);
  for (const details of view.container.querySelectorAll("details")) {
    details.open = true;
    fireEvent(details, new Event("toggle"));
  }
  await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
  await waitFor(() => expect(client.getQueryData(["dictionary", "senses", "run", "vi"])).toBeDefined());
  expect(client.getQueryData(["dictionary", "senses", "walk", "vi"])).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "English" }));
  await waitFor(() => expect(request).toHaveBeenCalledTimes(4));
  expect(client.getQueryData(["dictionary", "senses", "run", "vi"])).toBeDefined();
  await waitFor(() => expect(client.getQueryData(["dictionary", "senses", "run", "en"])).toBeDefined());
  view.unmount(); client.clear(); vi.unstubAllGlobals();
});
