import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { guestHomeMetadata, guestSectionMetadata, publicGuestSections, siteOrigin } from "@/features/seo/public-routes";
import { locales } from "@/i18n/messages";

describe("siteOrigin", () => {
  it("uses APP_PUBLIC_ORIGIN and falls back to localhost for missing or invalid values", () => {
    expect(siteOrigin({ APP_PUBLIC_ORIGIN: "https://learn.example/" })).toBe("https://learn.example");
    expect(siteOrigin({})).toBe("http://localhost:3000");
    expect(siteOrigin({ APP_PUBLIC_ORIGIN: "not a url" })).toBe("http://localhost:3000");
    expect(siteOrigin({ APP_PUBLIC_ORIGIN: "javascript:alert(1)" })).toBe("http://localhost:3000");
  });
});

describe("guest metadata", () => {
  it("gives every public guest section a localized title, description and canonical URL", () => {
    for (const locale of locales) {
      for (const slug of publicGuestSections) {
        const metadata = guestSectionMetadata(slug, locale);
        expect(typeof metadata.title === "string" && metadata.title.length > 0, `${locale}/${slug} title`).toBe(true);
        expect(typeof metadata.description === "string" && metadata.description.length > 0, `${locale}/${slug} description`).toBe(true);
        expect(metadata.alternates?.canonical).toBe(`/guest/${slug}`);
        expect(metadata.robots).toBeUndefined();
      }
    }
  });

  it("defaults to the Vietnamese server-rendered interface and differs per locale", () => {
    expect(guestSectionMetadata("listening")).toMatchObject({ title: "Luyện nghe" });
    expect(guestSectionMetadata("listening", "en")).toMatchObject({ title: "Listening" });
    expect(guestSectionMetadata("english", "es")).toMatchObject({ title: "Inglés" });
    expect(guestHomeMetadata("en")).toMatchObject({ title: "Learn without an account", alternates: { canonical: "/guest" } });
  });

  it("keeps the sign-in gate and unknown sections out of search results", () => {
    expect(publicGuestSections).not.toContain("vocabulary");
    expect(guestSectionMetadata("vocabulary").robots).toEqual({ index: false, follow: true });
    expect(guestSectionMetadata("no-such-section")).toEqual({ robots: { index: false, follow: true } });
  });

  it("lists only sections the guest page actually renders", () => {
    const page = readFileSync(join(process.cwd(), "src/app/guest/[section]/page.tsx"), "utf8");
    for (const slug of publicGuestSections) expect(page, slug).toContain(`"${slug}"`);
  });
});

describe("sitemap and robots", () => {
  it("lists only absolute public learning URLs", () => {
    vi.stubEnv("APP_PUBLIC_ORIGIN", "https://learn.example");
    try {
      const urls = sitemap().map(entry => entry.url);
      expect(urls[0]).toBe("https://learn.example/guest");
      expect(urls).toEqual(expect.arrayContaining(["https://learn.example/guest/english", "https://learn.example/guest/japanese", "https://learn.example/guest/ipa", "https://learn.example/ai-engineering"]));
      expect(new Set(urls).size).toBe(urls.length);
      for (const url of urls) expect(url).toMatch(/^https:\/\/learn\.example\/(guest(\/[a-z-]+)?|ai-engineering)$/);
      expect(urls.some(url => /\/(home|admin|api|login)\b/.test(url) || url.endsWith("/guest/vocabulary"))).toBe(false);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("disallows signed-in, admin and API paths and points to the sitemap", () => {
    vi.stubEnv("APP_PUBLIC_ORIGIN", "https://learn.example");
    try {
      const result = robots();
      const rule = Array.isArray(result.rules) ? result.rules[0] : result.rules;
      expect(rule.userAgent).toBe("*");
      expect(rule.disallow).toEqual(expect.arrayContaining(["/home", "/admin", "/api"]));
      expect(rule.disallow).not.toContain("/guest");
      expect(result.sitemap).toBe("https://learn.example/sitemap.xml");
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
