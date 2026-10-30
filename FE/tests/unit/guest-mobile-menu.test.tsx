import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { GuestMobileMenu } from "@/features/guest/guest-mobile-menu";
import { guestCopy } from "@/i18n/guest";
import { messages } from "@/i18n/messages";
const theme = vi.hoisted(() => vi.fn());
vi.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme: "light", setTheme: theme }) }));
it("opens by keyboard with sign-in focus, native language and visible theme labels", async () => {
  const user = userEvent.setup(), opened = vi.fn(); render(<LocaleProvider><GuestMobileMenu onOpen={opened} /></LocaleProvider>);
  const trigger = screen.getByRole("button", { name: guestCopy.vi.settings }); trigger.focus(); await user.keyboard("{Enter}"); expect(opened).toHaveBeenCalledTimes(1);
  const panel = screen.getByRole("region", { name: guestCopy.vi.settings }); const login = within(panel).getByRole("link", { name: guestCopy.vi.login }); expect(login).toHaveFocus(); expect(login).toHaveAttribute("href", "/login");
  await user.tab(); const language = within(panel).getByRole("button", { name: "Ngôn ngữ Tiếng Việt VI" }); expect(language).toHaveFocus(); await user.click(language); await user.click(within(panel).getByRole("option", { name: "English" }));
  const english = screen.getByRole("region", { name: guestCopy.en.settings }); await user.click(within(english).getByRole("button", { name: messages.en.theme })); expect(theme).toHaveBeenCalledWith("dark"); expect(localStorage.getItem("tenglish-locale")).toBe("en"); expect(fetch).not.toHaveBeenCalled();
});
it("closes on Escape with trigger focus and outside click without stealing focus", async () => {
  const user = userEvent.setup(); render(<LocaleProvider><GuestMobileMenu onOpen={() => {}} /><button>Outside</button></LocaleProvider>);
  const trigger = screen.getByRole("button", { name: guestCopy.vi.settings }); await user.click(trigger); await user.keyboard("{Escape}"); expect(screen.queryByRole("region")).not.toBeInTheDocument(); expect(trigger).toHaveFocus();
  await user.click(trigger); await user.click(screen.getByRole("button", { name: "Outside" })); expect(screen.queryByRole("region")).not.toBeInTheDocument(); expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
});
