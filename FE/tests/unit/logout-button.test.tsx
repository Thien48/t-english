import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ThemeProvider } from "next-themes";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { LocaleProvider } from "@/i18n/locale-provider";

const replace = vi.fn();
const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace, refresh }) }));

describe("LogoutButton", () => {
  beforeEach(() => { replace.mockReset(); refresh.mockReset(); });

  it("uses a fresh CSRF token and clears private query data after logout", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(["private-profile"], { email: "private@example.test" });
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response(JSON.stringify({ token: "fresh-token", headerName: "X-XSRF-TOKEN",
        parameterName: "_csrf" }), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));

    render(<ThemeProvider attribute="class"><QueryClientProvider client={client}><LocaleProvider>
      <LogoutButton />
    </LocaleProvider></QueryClientProvider></ThemeProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Đăng xuất" }));

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/login"));
    expect(fetch).toHaveBeenNthCalledWith(1, "/api/v1/auth/csrf",
      { credentials: "same-origin", cache: "no-store" });
    expect(fetch).toHaveBeenNthCalledWith(2, "/logout", {
      method: "POST", credentials: "same-origin", headers: { "X-XSRF-TOKEN": "fresh-token" },
    });
    expect(client.getQueryCache().getAll()).toHaveLength(0);
    expect(refresh).toHaveBeenCalled();
  });
});
