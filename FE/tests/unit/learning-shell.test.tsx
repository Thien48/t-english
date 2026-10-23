import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "next-themes";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LearningShell } from "@/features/home/components/learning-shell";
import { LocaleProvider } from "@/i18n/locale-provider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ usePathname: () => "/home", useRouter: () => ({ replace, refresh: vi.fn() }) }));

const profile = { id: "11111111-1111-1111-1111-111111111111", email: "learner@example.test", displayName: "Thiên Lê", role: "ADMIN" as const };

describe("LearningShell", () => {
  beforeEach(() => replace.mockClear());
  it("shows learning navigation and account details on demand", async () => {
    const user = userEvent.setup();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<ThemeProvider attribute="class"><QueryClientProvider client={client}><LocaleProvider>
      <LearningShell profile={profile}><h1>Trang chủ</h1></LearningShell>
    </LocaleProvider></QueryClientProvider></ThemeProvider>);
    expect(screen.getByRole("link", { name: /IPA Lab/ })).toHaveAttribute("href", "/home/ipa");
    expect(screen.getByRole("link", { name: /Tiến độ/ })).toHaveAttribute("href", "/home/history");
    await user.click(screen.getByRole("button", { name: "Mở menu tài khoản" }));
    expect(screen.getByText("Thiên Lê")).toBeVisible();
    expect(screen.getByText("learner@example.test")).toBeVisible();
    expect(screen.getByRole("link", { name: /Hồ sơ/ })).toHaveAttribute("href", "/home/profile");
    expect(screen.getByRole("button", { name: "Đăng xuất" })).toBeVisible();
  });
});
