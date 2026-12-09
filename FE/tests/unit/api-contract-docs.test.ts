import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// docs/api-contracts.md is hand-written; this keeps it in step with the routes the Next backend actually dispatches.
// Routes are read from the dispatcher sources (string literals, anchored regex literals, startsWith prefixes) rather
// than by calling handlers, so the test needs no database or session.
const read = (path: string) => readFileSync(resolve(__dirname, "../..", path), "utf8");
const sources = ["src/server/auth/dispatch.ts", "src/server/owner/routes.ts", "src/server/http.ts"].map(read).join("\n");
const docs = read("../docs/api-contracts.md");

const ROUTE = /^\/(?:api|actuator|oauth2|login|logout)\b/;
const unescape = (source: string) => source.replace(/\\\//g, "/");

const exact = new Set([...sources.matchAll(/"(\/[^"\s]*)"/g)].map(m => m[1]).filter(p => ROUTE.test(p) && !p.endsWith("/")));
const prefixes = [...sources.matchAll(/startsWith\("(\/api\/v1\/[^"]+\/)"\)/g)].map(m => m[1]);
const patterns = [...sources.matchAll(/\/(\^\\\/api\\\/v1\\\/[^\n]*?\$)\/\.(?:exec|test)\(/g)].map(m => new RegExp(m[1]));

/** The fixed leading part of each served route, as it should appear in the documentation. */
const servedBases = [
  ...exact,
  ...prefixes.map(p => p.replace(/\/$/, "")),
  ...patterns.map(p => unescape(p.source).match(/^\^(\/[\w/-]+)/)![1]),
].filter(p => !["/api/health", "/api/internal", "/actuator"].includes(p));

/** Concrete paths from the route tables: `| \`GET /path?query\`` and `| \`GET\`/\`PUT /path\``, placeholders filled. */
const documented = [...docs.matchAll(/^\| `(?:[A-Z]+`\/`)?[A-Z]+ (\/[^`?\s]+)/gm)].map(m => m[1].replace(/\{[^}]+\}/g, "x1"));
const proposedStart = docs.indexOf("## Proposed routes, not implemented");
const proposedEnd = docs.indexOf("\n## ", proposedStart + 1);
const proposed = new Set([...docs.slice(proposedStart, proposedEnd).matchAll(/^\| `[A-Z]+ (\/[^`?\s]+)/gm)].map(m => m[1].replace(/\{[^}]+\}/g, "x1")));

const served = (path: string) => exact.has(path) || prefixes.some(p => path.startsWith(p)) || patterns.some(p => p.test(path));

describe("API contract documentation", () => {
  it("finds the dispatcher routes it checks", () => {
    expect(patterns.length).toBeGreaterThan(5);
    expect(servedBases).toContain("/api/v1/me/word-notes");
    expect(documented.length).toBeGreaterThan(20);
  });

  it("documents every route the Next backend serves", () => {
    const undocumented = [...new Set(servedBases)].filter(base => !docs.includes(base));
    expect(undocumented, "add these routes to docs/api-contracts.md").toEqual([]);
  });

  it("serves every implemented route the documentation lists", () => {
    const unserved = documented.filter(path => !proposed.has(path) && !served(path));
    expect(unserved, "docs/api-contracts.md lists routes the dispatcher does not serve").toEqual([]);
  });
});
