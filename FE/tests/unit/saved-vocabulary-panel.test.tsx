import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { SavedVocabularyPanel } from "@/features/vocabulary/components/saved-vocabulary-panel";
import type { SavedVocabularyPage } from "@/features/vocabulary/types";

vi.mock("@/features/vocabulary/components/word-notebook", () => ({ WordNotebook: () => null }));

const item = { id: "saved-1", vocabularyId: "11111111-1111-1111-1111-111111111111", contentKey: "word.clear", version: 1, headword: "clear", definition: "easy to understand", examples: "a clear explanation", createdAt: "2026-10-24T01:00:00Z" };
const page = (items = [item]): SavedVocabularyPage => ({ items, page: 0, size: 50, hasMore: false });
function renderPanel() { localStorage.setItem("tenglish-locale", "en"); return render(<LocaleProvider><SavedVocabularyPanel /></LocaleProvider>); }

describe("saved vocabulary panel", () => {
  it("loads localized vocabulary and saves with CSRF without owner input", async () => {
    let putHeaders: Headers | undefined;
    vi.mocked(fetch).mockImplementation(async (input, init) => {
      const url = String(input);
      if (url === "/api/v1/auth/csrf") return Response.json({ token: "csrf", headerName: "X-XSRF-TOKEN" });
      if (init?.method === "PUT") { putHeaders = new Headers(init.headers); return new Response(null, { status: 201 }); }
      return Response.json(page());
    });
    const user = userEvent.setup(); renderPanel();
    expect(await screen.findByRole("heading", { name: "clear" })).toBeVisible();
    await user.type(screen.getByLabelText("Vocabulary ID"), item.vocabularyId);
    await user.click(screen.getByRole("button", { name: "Save word" }));
    expect(await screen.findByText("Vocabulary saved.")).toBeVisible();
    expect(putHeaders?.get("X-XSRF-TOKEN")).toBe("csrf");
  });

  it("optimistically removes and restores the item when the request fails", async () => {
    vi.mocked(fetch).mockImplementation(async (input, init) => {
      if (String(input) === "/api/v1/auth/csrf") return Response.json({ token: "csrf", headerName: "X-XSRF-TOKEN" });
      if (init?.method === "DELETE") return Response.json({ title: "Unavailable" }, { status: 503 });
      return Response.json(page());
    });
    const user = userEvent.setup(); renderPanel(); await screen.findByRole("heading", { name: "clear" });
    await user.click(screen.getByRole("button", { name: "Remove" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("previous list was restored");
    expect(screen.getByRole("heading", { name: "clear" })).toBeVisible();
  });

  it("shows empty, retry, and unauthenticated states", async () => {
    let calls = 0;
    vi.mocked(fetch).mockImplementation(async () => calls++ < 2 ? Response.json({}, { status: 503 }) : Response.json(page([])));
    const user = userEvent.setup(); renderPanel();
    expect(await screen.findByRole("alert")).toHaveTextContent("could not be loaded");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("You have no saved vocabulary yet.")).toBeVisible();
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(3));
  });

  it("does not expose saved words when unauthenticated", async () => {
    vi.mocked(fetch).mockResolvedValue(Response.json({ title: "Authentication required" }, { status: 401 }));
    renderPanel();
    expect(await screen.findByRole("alert")).toHaveTextContent("session has expired");
    expect(screen.queryByRole("heading", { name: "clear" })).not.toBeInTheDocument();
  });
});
