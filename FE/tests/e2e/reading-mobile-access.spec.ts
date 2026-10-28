import { test, expect } from "./fixtures";
import { readingWordCopy } from "@/i18n/reading-words";

for (const locale of ["vi", "en", "es"] as const) {
  test(`mobile reading highlights and admin personal vocabulary access in ${locale}`, async ({ page, context }) => {
    await context.addCookies([{ name: "e2e_admin", value: "1", url: "http://127.0.0.1:3100" }]);
    await page.addInitScript(value => localStorage.setItem("tenglish-locale", value), locale);
    let saveRequests = 0;
    await context.route("**/api/v1/me/word-notes**", async route => {
      if (route.request().method() === "POST") {
        saveRequests++;
        const body = route.request().postDataJSON();
        await route.fulfill({ status: 201, json: { ...body, id: "00000000-0000-0000-0000-000000000911", createdAt: "2026-10-28T00:00:00Z" }, headers: { "Cache-Control": "no-store" } });
      } else {
        await route.fulfill({ status: 200, json: { items: [], page: 0, size: 50, hasMore: false }, headers: { "Cache-Control": "no-store" } });
      }
    });

    await page.goto("/home/reading");
    await page.getByRole("button", { name: /A morning at the café/ }).click();
    const passage = page.locator("[data-reading-passage]");
    const word = passage.getByRole("button", { name: "usually", exact: true });
    await word.focus();
    await expect(word).toBeFocused();
    const geometry = await word.evaluate(element => ({
      display: getComputedStyle(element).display,
      wordWidth: element.getBoundingClientRect().width,
      passageWidth: element.closest<HTMLElement>("[data-reading-passage]")!.clientWidth,
    }));
    expect(["inline", "inline-block"]).toContain(geometry.display);
    expect(geometry.wordWidth).toBeLessThan(geometry.passageWidth / 2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    await word.press("Enter");
    const dialog = page.getByRole("dialog", { name: "usually", exact: true });
    const save = dialog.getByRole("button", { name: readingWordCopy[locale].save, exact: true });
    await expect(save).toBeEnabled();
    await save.click();
    await expect(dialog.getByText(readingWordCopy[locale].saved, { exact: true })).toBeVisible();
    expect(saveRequests).toBe(1);
  });

  test(`expired vocabulary session stays distinct in ${locale}`, async ({ page, context }) => {
    await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
    await page.addInitScript(value => localStorage.setItem("tenglish-locale", value), locale);
    await context.route("**/api/v1/me/word-notes**", route => route.fulfill({
      status: 401,
      json: { title: "Unauthorized" },
      headers: { "Cache-Control": "no-store" },
    }));

    await page.goto("/home/reading");
    await page.getByRole("button", { name: /A morning at the café/ }).click();
    await page.getByRole("button", { name: "usually", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "usually", exact: true });
    await expect(dialog.getByRole("alert")).toContainText(readingWordCopy[locale].expired);
    await expect(dialog.getByRole("link", { name: readingWordCopy[locale].login, exact: true })).toBeVisible();
    await expect(dialog.getByRole("button", { name: readingWordCopy[locale].save, exact: true })).toBeDisabled();
  });
}
