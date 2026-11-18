import { test, expect } from "./fixtures";

const guestRoutes = [
  "/guest", "/guest/english", "/guest/ipa", "/guest/reading", "/guest/listening",
  "/guest/speaking", "/guest/teleprompter", "/guest/japanese", "/guest/vocabulary", "/guest/writing",
];
const learnerRoutes = [
  "/home", "/home/english", "/home/ipa", "/home/reading", "/home/listening",
  "/home/speaking", "/home/teleprompter", "/home/vocabulary", "/home/japanese",
  "/home/history", "/home/profile", "/home/songs", "/home/writing",
];
const publicRoutes = ["/", "/login"];
const administratorRoutes = ["/admin", "/admin/accounts"];

for (const width of [375, 768, 1440]) for (const theme of ["light", "dark"] as const) for (const size of ["S", "M", "L"] as const) {
  test(`UI-008 route matrix ${width}px ${theme} ${size}`, async ({ page, context }, info) => {
    test.skip(info.project.name !== "desktop", "Explicit responsive and text-size matrix");
    await page.setViewportSize({ width, height: width === 768 ? 1024 : 900 });
    await page.addInitScript(({ theme, size }) => {
      localStorage.setItem("theme", theme);
      localStorage.setItem("tenglish-locale", "vi");
      localStorage.setItem("tenglish-text-size", size);
    }, { theme, size });

    const open = async (path: string) => {
      await page.goto(path);
      await expect(page.locator("main").first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} overflows at ${size}`).toBe(true);
      await expect(page.locator("html")).toHaveAttribute("data-text-size", size);
    };

    for (const route of publicRoutes) await open(route);
    for (const route of guestRoutes) await open(route);

    await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
    for (const route of learnerRoutes) await open(route);

    await context.clearCookies();
    await context.addCookies([{ name: "e2e_admin", value: "1", url: "http://127.0.0.1:3100" }]);
    for (const route of administratorRoutes) await open(route);
  });
}
