import { afterAll, beforeAll, expect, it } from "vitest";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { createHttpProvider, MAX_PROVIDER_BYTES } from "@/server/dictionary/provider";

// Loopback fixture only: the provider's production hosts are never contacted. No database needed.
let server: Server, other: Server, base = "", otherHits = 0;
const seen: Array<{ url: string; headers: Record<string, string | string[] | undefined> }> = [];
const listen = (s: Server) => new Promise<number>(resolve => s.listen(0, "127.0.0.1", () => resolve((s.address() as AddressInfo).port)));

beforeAll(async () => {
  other = createServer((_request, response) => { otherHits++; response.end("{}"); });
  const otherPort = await listen(other);
  server = createServer((request, response) => {
    seen.push({ url: request.url ?? "", headers: request.headers });
    const path = (request.url ?? "").split("?")[0];
    if (path.endsWith("/ok")) { response.writeHead(200, { "content-type": "application/json" }); response.end(JSON.stringify([{ word: "ok" }])); return; }
    if (path.endsWith("/missing")) { response.writeHead(404); response.end("no"); return; }
    if (path.endsWith("/redirect")) { response.writeHead(302, { location: `http://127.0.0.1:${otherPort}/` }); response.end(); return; }
    if (path.endsWith("/huge")) { response.writeHead(200); response.end("[" + "1,".repeat(MAX_PROVIDER_BYTES) + "1]"); return; }
    if (path.endsWith("/junk")) { response.writeHead(200); response.end("<html>not json"); return; }
    response.writeHead(500); response.end("secret provider detail");
  });
  base = `http://127.0.0.1:${await listen(server)}`;
});
afterAll(async () => { server.closeAllConnections(); other.closeAllConnections(); await Promise.all([new Promise(r => server.close(r)), new Promise(r => other.close(r))]); });

const provider = () => createHttpProvider(`${base}/entries/`, `${base}/get`);

it("parses 200 JSON, passes through other statuses, and sends no cookies or identity", async () => {
  expect(await provider().definition("ok")).toEqual({ status: 200, body: [{ word: "ok" }] });
  expect(await provider().definition("missing")).toEqual({ status: 404, body: null });
  const last = seen.at(-1)!;
  expect(last.headers.cookie).toBeUndefined();
  expect(last.headers.authorization).toBeUndefined();
  expect(last.headers["user-agent"]).toBe("T-English/1.0 Dictionary Lookup");
});

it("percent-encodes the term and builds the translation query", async () => {
  await provider().definition("a b/c?d");
  expect(seen.at(-1)!.url).toBe("/entries/a%20b%2Fc%3Fd");
  await provider().translate("hello world", "vi");
  expect(seen.at(-1)!.url).toBe("/get?q=hello%20world&langpair=en%7Cvi");
});

it("never follows redirects and maps oversize, malformed and failing responses to 503 without detail", async () => {
  expect(await provider().definition("redirect")).toEqual({ status: 302, body: null });
  expect(otherHits).toBe(0);
  for (const term of ["huge", "junk"]) expect(await provider().definition(term), term).toEqual({ status: 503, body: null });
  expect(await provider().definition("boom")).toEqual({ status: 500, body: null });
  const refused = await createHttpProvider("http://127.0.0.1:1/", "http://127.0.0.1:1/").definition("x");
  expect(refused).toEqual({ status: 503, body: null });
});

it("applies a bounded timeout to every request", async () => {
  let signal: AbortSignal | null | undefined;
  const fetcher = (async (_input: unknown, init?: RequestInit) => { signal = init?.signal; throw new DOMException("aborted", "TimeoutError"); }) as typeof fetch;
  expect(await createHttpProvider("http://x/", "http://x/", fetcher).definition("slow")).toEqual({ status: 503, body: null });
  expect(signal).toBeInstanceOf(AbortSignal);
});
