import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "next-themes";
import { describe, expect, it, vi } from "vitest";
import { Preferences } from "@/components/preferences";
import { LocaleProvider } from "@/i18n/locale-provider";

function renderPreferences() {
  return render(<ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
    <LocaleProvider><Preferences /></LocaleProvider>
  </ThemeProvider>);
}

describe("learner preferences", () => {
  it("restores a saved supported locale and updates the document language", async () => {
    localStorage.setItem("tenglish-locale", "es");
    renderPreferences();
    expect(await screen.findByRole("combobox", { name: "Idioma" })).toHaveValue("es");
    expect(document.documentElement).toHaveAttribute("lang", "es");
  });

  it("uses Vietnamese when stored locale data is unsupported", () => {
    localStorage.setItem("tenglish-locale", "untrusted-locale");
    renderPreferences();
    expect(screen.getByRole("combobox", { name: "Ngôn ngữ" })).toHaveValue("vi");
  });

  it("persists locale changes and operates the theme control by keyboard", async () => {
    const user = userEvent.setup();
    renderPreferences();
    await user.selectOptions(screen.getByRole("combobox"), "en");
    expect(screen.getByRole("combobox", { name: "Language" })).toHaveValue("en");
    expect(localStorage.getItem("tenglish-locale")).toBe("en");
    expect(document.documentElement.lang).toBe("en");
    const toggle = screen.getByRole("button", { name: "Toggle light/dark theme" });
    toggle.focus();
    await user.keyboard("{Enter}");
    await waitFor(() => expect(document.documentElement).toHaveClass("dark"));
    expect(localStorage.getItem("theme")).toBe("dark");
  });

  it("keeps locale controls usable when browser storage is denied", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Storage denied"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Storage denied"); });
    const user = userEvent.setup();
    renderPreferences();
    await user.selectOptions(screen.getByRole("combobox"), "es");
    expect(screen.getByRole("combobox", { name: "Idioma" })).toHaveValue("es");
    expect(document.documentElement.lang).toBe("es");
  });
});
