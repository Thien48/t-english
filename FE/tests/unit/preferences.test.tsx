import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Preferences } from "@/components/preferences";
import { LocaleProvider } from "@/i18n/locale-provider";

const theme = vi.hoisted(() => vi.fn());
vi.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme: "light", setTheme: theme }) }));

it("uses a styled keyboard-accessible language picker and persists selection", async () => {
  const user = userEvent.setup();
  const onLanguageOpen = vi.fn();
  render(<LocaleProvider><Preferences onLanguageOpen={onLanguageOpen} /><button>Outside</button></LocaleProvider>);
  const trigger = screen.getByRole("button", { name: "Ngôn ngữ Tiếng Việt VI" });
  trigger.focus(); await user.keyboard("{ArrowDown}");
  const list = screen.getByRole("listbox", { name: "Ngôn ngữ" });
  expect(onLanguageOpen).toHaveBeenCalledOnce();
  expect(within(list).getByRole("option", { name: "Tiếng Việt" })).toHaveFocus();
  await user.keyboard("{ArrowDown}{Enter}");
  expect(localStorage.getItem("tenglish-locale")).toBe("en");
  expect(document.documentElement).toHaveAttribute("lang", "en");
  const englishTrigger = screen.getByRole("button", { name: "Language English EN" });
  await user.click(englishTrigger); await user.keyboard("{End}");
  expect(screen.getByRole("option", { name: "Español" })).toHaveFocus();
  await user.keyboard("{Escape}"); expect(screen.queryByRole("listbox")).not.toBeInTheDocument(); expect(englishTrigger).toHaveFocus();
  await user.click(englishTrigger); await user.click(screen.getByRole("button", { name: "Outside" }));
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument(); expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
});
