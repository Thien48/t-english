import { selectOption } from "../select-option";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { GuestMobileMenu } from "@/features/guest/guest-mobile-menu";
import { guestCopy } from "@/i18n/guest";
import { TextSizeProvider } from "@/components/text-size-provider";
it("opens by keyboard with sign-in focus and native language and text-size selects", async () => {
  const user = userEvent.setup(), opened = vi.fn(); render(<LocaleProvider><TextSizeProvider><GuestMobileMenu onOpen={opened} /></TextSizeProvider></LocaleProvider>);
  const trigger = screen.getByRole("button", { name: guestCopy.vi.settings }); trigger.focus(); await user.keyboard("{Enter}"); expect(opened).toHaveBeenCalledTimes(1);
  const panel = screen.getByRole("region", { name: guestCopy.vi.settings }); const login = within(panel).getByRole("link", { name: guestCopy.vi.login }); expect(login).toHaveFocus(); expect(login).toHaveAttribute("href", "/login");
  const language = within(panel).getByRole("combobox", { name: "Ngôn ngữ" }); const size = within(panel).getByRole("combobox", { name: "Kích thước chữ" });
  await selectOption(user, language, "en"); await selectOption(user, size, "L");
  expect(document.documentElement).toHaveAttribute("lang", "en"); expect(document.documentElement).toHaveAttribute("data-text-size", "L");
  expect(localStorage.getItem("tenglish-locale")).toBe("en"); expect(localStorage.getItem("tenglish-text-size")).toBe("L"); expect(fetch).not.toHaveBeenCalled();
});
it("closes on Escape with trigger focus and outside click without stealing focus", async () => {
  const user = userEvent.setup(); render(<LocaleProvider><TextSizeProvider><GuestMobileMenu onOpen={() => {}} /><button>Outside</button></TextSizeProvider></LocaleProvider>);
  const trigger = screen.getByRole("button", { name: guestCopy.vi.settings }); await user.click(trigger); await user.keyboard("{Escape}"); expect(screen.queryByRole("region")).not.toBeInTheDocument(); expect(trigger).toHaveFocus();
  await user.click(trigger); await user.click(screen.getByRole("button", { name: "Outside" })); expect(screen.queryByRole("region")).not.toBeInTheDocument(); expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
});
