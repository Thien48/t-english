import { test as base, expect } from "@playwright/test";
import { sounds } from "../fixtures/ipa";

type CatalogFixture = {
  mode: "success" | "empty" | "unavailable";
  requests: string[];
};

export const test = base.extend<{ catalog: CatalogFixture }>({
  catalog: [async ({ context, baseURL }, provide) => {
    const catalog: CatalogFixture = { mode: "success", requests: [] };
    const unexpected: string[] = [];
    // All data requests are handled here. Unrecognized APIs and external origins fail closed.
    await context.route("**/*", async route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== baseURL) {
        unexpected.push(`${request.method()} ${url.origin}${url.pathname}`);
        await route.abort("blockedbyclient");
      } else if (url.pathname === "/api/v1/ipa/sounds" && request.method() === "GET") {
        catalog.requests.push(url.pathname + url.search);
        const category = url.searchParams.get("category");
        await route.fulfill({
          status: catalog.mode === "unavailable" ? 503 : 200,
          json: catalog.mode === "success" ? sounds.filter(sound => !category || sound.category === category) : [],
        });
      } else if (/^\/(?:api|oauth2)(?:\/|$)/.test(url.pathname) || /^\/login\/oauth2(?:\/|$)/.test(url.pathname) || url.pathname === "/logout") {
        unexpected.push(`${request.method()} ${url.pathname}`);
        await route.abort("blockedbyclient");
      } else {
        await route.continue();
      }
    });
    await provide(catalog);
    expect(unexpected, "Unexpected external or unmocked API traffic").toEqual([]);
  }, { auto: true }],
});

export { expect };
