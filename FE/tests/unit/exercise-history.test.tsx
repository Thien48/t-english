import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ExerciseHistory } from "@/features/progress/components/exercise-history";
import { LocaleProvider } from "@/i18n/locale-provider";

function renderHistory(locale = "en") {
  localStorage.setItem("tenglish-locale", locale);
  return render(<LocaleProvider><ExerciseHistory /></LocaleProvider>);
}

describe("exercise history", () => {
  it("renders results and stable pagination", async () => {
    vi.mocked(fetch).mockImplementation(async input => {
      const page = String(input).includes("page=1") ? 1 : 0;
      return Response.json({ items: [{ id: `attempt-${page}`, exerciseId: "exercise-1", contentKey: "short-i",
        exerciseVersion: 1, prompt: page ? "Second page" : "Choose the sound", score: 100,
        gradingStatus: "GRADED", submittedAt: "2026-10-23T12:00:00Z" }], page, size: 10, hasMore: page === 0 });
    });
    const user = userEvent.setup();
    renderHistory();
    expect(await screen.findByRole("heading", { name: "Choose the sound" })).toBeVisible();
    expect(screen.getByText("Score: 100%")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(await screen.findByRole("heading", { name: "Second page" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });

  it("renders localized empty, error, retry, and authentication states", async () => {
    vi.mocked(fetch).mockResolvedValue(Response.json({ title: "down" }, { status: 503 }));
    const user = userEvent.setup();
    renderHistory("es");
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo cargar");
    vi.mocked(fetch).mockResolvedValue(Response.json({ items: [], page: 0, size: 10, hasMore: false }));
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Aún no tienes intentos de ejercicios.")).toBeVisible();
  });

  it("does not expose history when unauthenticated", async () => {
    vi.mocked(fetch).mockResolvedValue(Response.json({}, { status: 401 }));
    renderHistory();
    expect(await screen.findByRole("alert")).toHaveTextContent("session has expired");
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
  });
});
