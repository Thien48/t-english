import { render, screen } from "@testing-library/react";
import { ThemeProvider } from "next-themes";
import { describe, expect, it } from "vitest";
import { LoginPanel } from "@/features/auth/components/login-panel";
import { LocaleProvider } from "@/i18n/locale-provider";

function renderPanel(error?: string) {
  render(<ThemeProvider attribute="class"><LocaleProvider><LoginPanel error={error} /></LocaleProvider></ThemeProvider>);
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
});
