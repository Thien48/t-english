import { render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Providers } from "@/components/providers";
import { ThemeToggle } from "@/components/preferences";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

it("renders light and hides the toggle when dark mode is not switched on", async () => {
  vi.stubEnv("NEXT_PUBLIC_DARK_MODE", "");
  localStorage.setItem("theme", "dark");
  render(<Providers><ThemeToggle /><p>content</p></Providers>);
  await waitFor(() => expect(document.documentElement).toHaveClass("light"));
  expect(document.documentElement).not.toHaveClass("dark");
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
