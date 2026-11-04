import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "next-themes";
import { describe, expect, it } from "vitest";
import { LoginPanel } from "@/features/auth/components/login-panel";
import { LocaleProvider } from "@/i18n/locale-provider";
import { TextSizeProvider } from "@/components/text-size-provider";

function renderPanel(error?: string) {
  render(<ThemeProvider attribute="class"><LocaleProvider><TextSizeProvider><LoginPanel error={error} /></TextSizeProvider></LocaleProvider></ThemeProvider>);
}

describe("LoginPanel", () => {
  it("offers Google sign-in using the backend initiation route", () => {
    renderPanel();
    expect(screen.getByRole("link", { name: "Tiếp tục với Google" })).toHaveAttribute("href", "/oauth2/authorization/google");
  });

  it("announces unauthorized accounts without leaking provider details", () => {
    renderPanel("unauthorized");
    expect(screen.getByRole("alert")).toHaveTextContent("chưa được cấp quyền quản trị");
  });

  it("shows safe cancellation and persistence errors", () => {
    const { rerender } = render(<ThemeProvider attribute="class"><LocaleProvider><TextSizeProvider>
      <LoginPanel error="canceled" />
    </TextSizeProvider></LocaleProvider></ThemeProvider>);
    expect(screen.getByRole("alert")).toHaveTextContent("hủy đăng nhập Google");
    rerender(<ThemeProvider attribute="class"><LocaleProvider><TextSizeProvider>
      <LoginPanel error="persistence" />
    </TextSizeProvider></LocaleProvider></ThemeProvider>);
    expect(screen.getByRole("alert")).toHaveTextContent("phiên đăng nhập an toàn");
  });

  it("offers the login action in Vietnamese, English, and Spanish", async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.click(screen.getByRole("button", { name: "Ngôn ngữ Tiếng Việt VI" }));
    await user.click(screen.getByRole("option", { name: "English" }));
    expect(screen.getByRole("link", { name: "Continue with Google" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Language English EN" }));
    await user.click(screen.getByRole("option", { name: "Español" }));
    expect(screen.getByRole("link", { name: "Continuar con Google" })).toBeVisible();
  });
});
