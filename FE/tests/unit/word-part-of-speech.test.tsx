import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { WordPartOfSpeech } from "@/features/vocabulary/components/word-part-of-speech";
import { saveWordNote, type WordNote } from "@/features/vocabulary/word-notes-api";
const note: WordNote = { id:"legacy", term:"temperature", ipa:"", meaningEn:"a measure of heat", meaningVi:"nhiệt độ", meaningEs:"", example:"", sourceTitle:"", sourceUrl:"", licenseName:"", licenseUrl:"", translationSource:"", createdAt:"" };
it("saves supplied POS and never adds a provider request for known POS", async () => {
  const fetcher=vi.fn().mockResolvedValueOnce(Response.json({ headerName:"X-XSRF-TOKEN",token:"fixture" })).mockResolvedValueOnce(Response.json({ ...note,partOfSpeech:"noun" }));
  vi.stubGlobal("fetch",fetcher);
  await saveWordNote({ ...note,partOfSpeech:"noun" });
  expect(JSON.parse(fetcher.mock.calls[1][1].body).partOfSpeech).toBe("noun");
  fetcher.mockClear();
  render(<LocaleProvider><WordPartOfSpeech note={{ ...note,partOfSpeech:"noun" }} onEnriched={() => {}} /></LocaleProvider>);
  expect(screen.getByText("noun")).toBeVisible();expect(fetcher).not.toHaveBeenCalled();
});
it("automatically enriches with CSRF and persists the returned note", async () => {
  const changed=vi.fn();
  const fetcher=vi.fn().mockResolvedValueOnce(Response.json({headerName:"X-XSRF-TOKEN",token:"fixture"})).mockResolvedValueOnce(Response.json({...note,partOfSpeech:"noun"}));
  vi.stubGlobal("fetch",fetcher);
  render(<LocaleProvider><WordPartOfSpeech note={note} onEnriched={changed} /></LocaleProvider>);

  await waitFor(()=>expect(changed).toHaveBeenCalledWith(expect.objectContaining({partOfSpeech:"noun"})));
  expect(fetcher.mock.calls[1][0]).toBe("/api/v1/me/word-notes/legacy/part-of-speech");
  expect(fetcher.mock.calls[1][1]).toMatchObject({method:"POST",headers:expect.objectContaining({"X-XSRF-TOKEN":"fixture"})});
});
it("reports missing matches and provider failure without inventing POS", async () => {
  const user=userEvent.setup();const changed=vi.fn();
  vi.stubGlobal("fetch",vi.fn().mockResolvedValueOnce(Response.json({headerName:"X-XSRF-TOKEN",token:"fixture"})).mockResolvedValueOnce(Response.json(note)).mockRejectedValueOnce(new Error("offline")));
  render(<LocaleProvider><WordPartOfSpeech note={note} onEnriched={changed} /></LocaleProvider>);
  await waitFor(()=>expect(screen.getByRole("status")).toHaveTextContent("Chưa tìm được"));
  await user.click(screen.getByRole("button",{name:"Bổ sung loại từ"}));
  await waitFor(()=>expect(screen.getByRole("status")).toHaveTextContent("Không tải được"));
});
