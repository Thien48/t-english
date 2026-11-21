import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "next-themes";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LearningShell } from "@/features/home/components/learning-shell";
import { LocaleProvider } from "@/i18n/locale-provider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TextSizeProvider } from "@/components/text-size-provider";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ usePathname: () => "/home/english", useRouter: () => ({ replace, refresh: vi.fn() }) }));

const profile = { id: "11111111-1111-1111-1111-111111111111", email: "learner@example.test", displayName: "Thiên Lê", role: "ADMIN" as const };

describe("LearningShell", () => {
  beforeEach(() => replace.mockClear());
  it("shows learning navigation and account details on demand", async () => {
    const user = userEvent.setup();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<ThemeProvider attribute="class"><QueryClientProvider client={client}><LocaleProvider><TextSizeProvider>
      <LearningShell profile={profile}><h1>Trang chủ</h1></LearningShell>
    </TextSizeProvider></LocaleProvider></QueryClientProvider></ThemeProvider>);
    expect(screen.getByRole("link", { name: /Phát âm IPA/ })).toHaveAttribute("href", "/home/ipa");
    // UI-011: English navigation is grouped and localized.
    for (const group of ["Lộ trình", "Kỹ năng", "Từ vựng", "Công cụ"]) expect(screen.getByText(group, { selector: ".learning-nav-group" })).toBeVisible();
    expect(screen.getByRole("link", { name: /Tiến độ/ })).toHaveAttribute("href", "/home/history");
    await user.click(screen.getByRole("button", { name: "Mở menu tài khoản" }));
    expect(screen.getByText("Thiên Lê")).toBeVisible();
    expect(screen.getByText("learner@example.test")).toBeVisible();
    expect(screen.getByRole("link", { name: /Hồ sơ/ })).toHaveAttribute("href", "/home/profile");
    expect(screen.getByRole("button", { name: "Đăng xuất" })).toBeVisible();
  });

  it("keeps account and navigation menus mutually exclusive", async () => {
    const user = userEvent.setup();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { container } = render(<ThemeProvider attribute="class"><QueryClientProvider client={client}><LocaleProvider><TextSizeProvider>
      <LearningShell profile={profile}><h1>Trang chủ</h1></LearningShell>
    </TextSizeProvider></LocaleProvider></QueryClientProvider></ThemeProvider>);
    const profileTrigger = screen.getByRole("button", { name: "Mở menu tài khoản" });
    const navigationTrigger = screen.getByRole("button", { name: "Mở điều hướng học tập" });
    const sidebar = container.querySelector(".learning-sidebar")!;

    await user.click(profileTrigger); expect(screen.getByText("learner@example.test")).toBeVisible();
    await user.click(navigationTrigger); expect(screen.queryByText("learner@example.test")).not.toBeInTheDocument(); expect(sidebar).toHaveClass("open");
    await user.click(profileTrigger); expect(sidebar).not.toHaveClass("open"); expect(screen.getByText("learner@example.test")).toBeVisible();
    await user.keyboard("{Escape}"); expect(screen.queryByText("learner@example.test")).not.toBeInTheDocument(); expect(profileTrigger).toHaveFocus();
    await user.click(profileTrigger); await user.click(screen.getByRole("heading", { name: "Trang chủ" })); expect(screen.queryByText("learner@example.test")).not.toBeInTheDocument();
  });

  it("shows immediate feedback for an internal page navigation", async () => {
    const user = userEvent.setup();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<ThemeProvider attribute="class"><QueryClientProvider client={client}><LocaleProvider><TextSizeProvider>
      <LearningShell profile={profile}><h1>Trang chủ</h1></LearningShell>
    </TextSizeProvider></LocaleProvider></QueryClientProvider></ThemeProvider>);
    const history = screen.getByRole("link", { name: /Tiến độ/ });
    history.addEventListener("click", event => event.preventDefault());
    await user.click(history);
    expect(screen.getByRole("status", { name: "Đang chuyển trang" })).toBeVisible();
  });
});
