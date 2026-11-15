import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { closeDatabasePoolForTests, runTransaction } from "@/server/db";
import { serverConfig } from "@/server/config";
import { developmentCors, operationalRoute } from "@/server/http";
import { asProblemResponse, parseRequest, ProblemError } from "@/server/problem";
import { currentRequestId, requestId, withRequestContext } from "@/server/request-context";
import { serverHandler } from "@/server/http";
import { fixedClock } from "@/server/clock";
import pino from "pino";

afterEach(async () => { await closeDatabasePoolForTests(); });

describe("server primitives", () => {
  it("emits one sanitized error with request correlation and no input values", async () => {
    const records: string[] = [];
    const logger = pino({base:undefined}, { write: (value: string) => records.push(value) });
    const handler=serverHandler("/api/v1/me/{id}",async()=>{throw new Error("secret-token private@example.test");},logger);
    const response=await handler(new Request("http://localhost/api/v1/me/private?token=secret",{headers:{Cookie:"session=secret"}}));
    expect(response.status).toBe(500);
    expect(response.headers.get("X-Request-ID")).toBeTruthy();
    const events=records.map(value=>JSON.parse(value));
    expect(events.map(item=>item.event)).toEqual(["request_failed","request_completed"]);
    expect(records.join("")).not.toMatch(/secret|private@example|Cookie|token=/);
    expect(events[0].request_id).toBe(response.headers.get("X-Request-ID"));
  });

  it("supplies an immutable injected instant", () => {
    const clock=fixedClock("2026-11-15T00:00:00Z");
    clock.now().setFullYear(2000);
    expect(clock.now().toISOString()).toBe("2026-11-15T00:00:00.000Z");
  });
  it("accepts one UUID request ID and isolates asynchronous request context", async () => {
    const id = "a0b1c2d3-e4f5-4a67-8b9c-d0e1f2a3b4c5";
    expect(requestId(new Headers([["X-Request-ID", id]])).toLowerCase()).toBe(id);
    expect(requestId(new Headers([["X-Request-ID", "not-safe"]]))).not.toBe("not-safe");
    await withRequestContext(new Headers([["X-Request-ID", id]]), async () => expect(currentRequestId()).toBe(id));
    expect(currentRequestId()).toBeUndefined();
  });

  it("maps invalid input and unexpected failures to private problem details", async () => {
    expect(() => parseRequest(z.object({ name: z.string().min(2) }).strict(), { name: "x", role: "ADMIN" })).toThrow(ProblemError);
    const invalid = asProblemResponse(new ProblemError({ type: "about:blank", title: "Invalid request", status: 400 }));
    expect(invalid.status).toBe(400);
    expect(invalid.headers.get("Cache-Control")).toBe("no-store");
    const unknown = asProblemResponse(new Error("private value"));
    expect(await unknown.json()).toEqual(expect.objectContaining({ status: 500, title: "Internal Server Error" }));
  });

  it("allows only exact configured development origins and hides operational paths", async () => {
    expect(developmentCors("http://localhost:3000", ["http://localhost:3000"]).get("Access-Control-Allow-Origin")).toBe("http://localhost:3000");
    expect(developmentCors("http://evil.test", ["http://localhost:3000"]).has("Access-Control-Allow-Origin")).toBe(false);
    expect(operationalRoute("GET", "/api/health")?.status).toBe(200);
    expect(operationalRoute("GET", "/actuator/env")?.status).toBe(404);
  });

  it("uses one checked-out client for transaction success and rollback", async () => {
    const client = { query: vi.fn().mockResolvedValue({}), release: vi.fn() };
    await expect(runTransaction(client, async active => { await active.query("SELECT 1"); return "ok"; })).resolves.toBe("ok");
    expect(client.query.mock.calls.map(call => call[0])).toEqual(["BEGIN", "SELECT 1", "COMMIT"]);
    expect(client.release).toHaveBeenCalledOnce();

    client.query.mockClear(); client.release.mockClear();
    await expect(runTransaction(client, async () => { throw new Error("fail"); })).rejects.toThrow("fail");
    expect(client.query.mock.calls.map(call => call[0])).toEqual(["BEGIN", "ROLLBACK"]);
    expect(client.release).toHaveBeenCalledOnce();
  });

  it("requires server-only PostgreSQL configuration", () => {
    expect(() => serverConfig({ NEXT_PUBLIC_DATABASE_URL: "postgresql://localhost/example" })).toThrow("Missing required server configuration");
    expect(() => serverConfig({ DATABASE_URL: "https://not-db.test" })).toThrow("PostgreSQL");
    expect(serverConfig({ DATABASE_URL: "postgresql://user:secret@localhost:5432/example", DATABASE_POOL_MAX: "2" }).databasePoolMax).toBe(2);
    expect(serverConfig({ NODE_ENV: "production", DATABASE_URL: "postgresql://localhost/example", APP_DEVELOPMENT_ORIGINS: "http://localhost:3000" }).developmentOrigins).toEqual([]);
  });

  it("destroys a connection when rollback fails and preserves the original error", async () => {
    const original=new Error("original");
    const client={query:vi.fn().mockResolvedValueOnce({}).mockRejectedValueOnce(new Error("rollback")),release:vi.fn()};
    await expect(runTransaction(client,async()=>{throw original;})).rejects.toBe(original);
    expect(client.release).toHaveBeenCalledExactlyOnceWith(true);
  });
});
