import { selectOption } from "../select-option";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Preferences } from "@/components/preferences";
import { LocaleProvider } from "@/i18n/locale-provider";
import { TextSizeProvider } from "@/components/text-size-provider";

const theme = vi.hoisted(() => vi.fn());
vi.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme: "light", setTheme: theme }) }));

it("uses a styled keyboard-accessible language picker and persists selection", async () => {
  const user = userEvent.setup();
  const onLanguageOpen = vi.fn();
  localStorage.clear();
  render(<LocaleProvider><TextSizeProvider><Preferences onLanguageOpen={onLanguageOpen} /><button>Outside</button></TextSizeProvider></LocaleProvider>);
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
  expect(screen.getByRole("option", { name: "日本語" })).toHaveFocus();
  await user.keyboard("{Escape}"); expect(screen.queryByRole("listbox")).not.toBeInTheDocument(); expect(englishTrigger).toHaveFocus();
  await user.click(englishTrigger); await user.click(screen.getByRole("button", { name: "Outside" }));
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument(); expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
});

it("applies and persists Japanese and the selected text size", async () => {
  const user = userEvent.setup();
  localStorage.clear();
  render(<LocaleProvider><TextSizeProvider><Preferences /></TextSizeProvider></LocaleProvider>);

  await user.click(screen.getByRole("button", { name: "Ngôn ngữ Tiếng Việt VI" }));
  await user.click(screen.getByRole("option", { name: "日本語" }));
  expect(document.documentElement).toHaveAttribute("lang", "ja");
  expect(localStorage.getItem("tenglish-locale")).toBe("ja");
  expect(screen.getByRole("group", { name: "文字サイズ" })).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "大" }));
  expect(document.documentElement).toHaveAttribute("data-text-size", "L");
  expect(localStorage.getItem("tenglish-text-size")).toBe("L");
});

it("groups language and text size in the mobile settings panel", async () => {
  const user = userEvent.setup(); localStorage.clear();
  render(<LocaleProvider><TextSizeProvider><Preferences /></TextSizeProvider></LocaleProvider>);
  await user.click(screen.getByRole("button", { name: "Cài đặt hiển thị" }));
  const panel = screen.getByRole("group", { name: "Cài đặt hiển thị" });
  await selectOption(user, within(panel).getByRole("combobox", { name: "Ngôn ngữ" }), "ja");
  await selectOption(user, within(panel).getAllByRole("combobox")[1], "L");
  expect(document.documentElement).toHaveAttribute("lang", "ja");
  expect(document.documentElement).toHaveAttribute("data-text-size", "L");
  expect(within(panel).getAllByRole("combobox")[1]).toHaveTextContent("L — 大");
});
