import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "next-themes";
import { describe, expect, it, vi } from "vitest";
import { LearningDashboard } from "@/features/ipa/components/learning-dashboard";
import { LocaleProvider } from "@/i18n/locale-provider";
import { sounds } from "../fixtures/ipa";
import { TextSizeProvider } from "@/components/text-size-provider";

function renderDashboard() {
  localStorage.setItem("tenglish-locale", "en");
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return render(<QueryClientProvider client={client}>
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <LocaleProvider><TextSizeProvider><LearningDashboard /></TextSizeProvider></LocaleProvider>
    </ThemeProvider>
  </QueryClientProvider>);
}

describe("IPA learning dashboard", () => {
  it("shows loading until the catalog request finishes", async () => {
    let finish!: (value: Response) => void;
    vi.mocked(fetch).mockReturnValue(new Promise<Response>(resolve => { finish = resolve; }));
    renderDashboard();
    expect(screen.getByRole("status")).toHaveTextContent("Loading sounds");
    finish(Response.json(sounds));
    expect(await screen.findByRole("button", { name: /\/iː\// })).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("filters the API catalog and selects the remaining sound", async () => {
    vi.mocked(fetch).mockImplementation(async url => {
      const category = new URL(String(url)).searchParams.get("category");
      return Response.json(sounds.filter(sound => !category || sound.category === category));
    });
    const user = userEvent.setup();
    renderDashboard();
    await screen.findByRole("button", { name: /\/iː\// });
    const filters = screen.getByRole("group", { name: "IPA Lab" });
    await user.click(within(filters).getByRole("button", { name: "Consonants" }));
    const consonant = await screen.findByRole("button", { name: /\/θ\// });
    expect(consonant).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("button", { name: /\/iː\// })).not.toBeInTheDocument();
    expect(screen.getByText(sounds[1].instructions.en)).toBeVisible();
  });

  it("offers a working retry after a failed request", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({}, { status: 503 })).mockResolvedValue(Response.json(sounds));
    const user = userEvent.setup();
    renderDashboard();
    expect(await screen.findByRole("alert")).toHaveTextContent("IPA Lab is not connected yet.");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
    expect(await screen.findByRole("button", { name: /\/iː\// })).toBeVisible();
  });

  it("shows an empty state when the catalog has no sounds", async () => {
    vi.mocked(fetch).mockResolvedValue(Response.json([]));
    renderDashboard();
    expect(await screen.findByText("No sounds in this category yet.")).toBeVisible();
  });
});
