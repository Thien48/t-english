import { test, expect } from "./fixtures";
import { guestSectionMetadata } from "@/features/seo/public-routes";
import { seoCopy } from "@/i18n/seo";

test("robots.txt blocks private paths and points to the sitemap", async ({ request }) => {
  const response = await request.get("/robots.txt", { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toMatch(/User-Agent: \*/i);
  for (const path of ["/home", "/admin", "/api"]) expect(body).toContain(`Disallow: ${path}`);
  expect(body).toMatch(/^Sitemap: https?:\/\/[^/\s]+\/sitemap\.xml$/m);
});

test("sitemap.xml lists only public guest pages", async ({ request }) => {
  const response = await request.get("/sitemap.xml", { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("xml");
  const locations = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]).pathname);
  expect(locations).toEqual(expect.arrayContaining(["/guest", "/guest/english", "/guest/japanese", "/guest/ipa", "/guest/listening"]));
  for (const path of locations) expect(path).toMatch(/^\/guest(\/[a-z-]+)?$/);
  expect(locations).not.toContain("/guest/vocabulary");
});

test("guest pages render localized titles and descriptions; the sign-in gate is noindex", async ({ page }) => {
  await page.goto("/guest");
  await expect(page).toHaveTitle(`${seoCopy.vi.guestTitle} · Tiny Steps`);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", seoCopy.vi.guestDescription);

  const listening = guestSectionMetadata("listening");
  await page.goto("/guest/listening");
  await expect(page).toHaveTitle(`${String(listening.title)} · Tiny Steps`);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", String(listening.description));
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/guest\/listening$/);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);

  await page.goto("/guest/vocabulary");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
