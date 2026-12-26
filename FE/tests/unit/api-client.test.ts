import { afterEach, describe, expect, it, vi } from "vitest";
import { apiGet, apiWrite, ApiError, API_TIMEOUT_MS } from "@/lib/api-client";
import { sounds } from "../fixtures/ipa";

describe("public API client", () => {
  it("returns the catalog response through the same-origin API path", async () => {
    vi.mocked(fetch).mockResolvedValue(Response.json(sounds));
    await expect(apiGet("/api/v1/ipa/sounds")).resolves.toEqual(sounds);
    expect(fetch).toHaveBeenCalledWith("/api/v1/ipa/sounds", expect.objectContaining({ headers: { Accept: "application/json" } }));
  });

  it.each([401, 403, 500])("rejects HTTP %i without exposing a private error body", async status => {
    vi.mocked(fetch).mockResolvedValue(Response.json({ detail: "private fixture data" }, { status }));
    await expect(apiGet("/api/v1/ipa/sounds")).rejects.toThrow(`API request failed: ${status}`);
  });

  it("propagates network failure for the caller's error/retry state", async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError("Network unavailable"));
    await expect(apiGet("/api/v1/ipa/sounds")).rejects.toThrow("Network unavailable");
  });

  it("preserves caller cancellation when a request becomes obsolete", async () => {
    const controller = new AbortController();
    controller.abort();
    vi.mocked(fetch).mockImplementation(async (_url, options) => {
      options?.signal?.throwIfAborted();
      return Response.json(sounds);
    });
    await expect(apiGet("/api/v1/ipa/sounds", controller.signal)).rejects.toMatchObject({ name: "AbortError" });
  });
});

afterEach(() => vi.restoreAllMocks());

describe("shared writes and errors", () => {
  const csrf = () => Response.json({ headerName: "X-XSRF-TOKEN", token: "fresh-token" });

  it("preserves JSON method/payload, credentials, cache and blocks redirects", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(csrf()).mockResolvedValueOnce(Response.json({ saved: true }));
    await expect(apiWrite("PATCH", "/api/v1/me", { timezone: null })).resolves.toEqual({ saved: true });
    expect(fetch).toHaveBeenNthCalledWith(2, "/api/v1/me", expect.objectContaining({
      method: "PATCH", body: '{"timezone":null}', credentials: "same-origin", cache: "no-store", redirect: "error",
      headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": "fresh-token" },
    }));
  });

  it("waits longer only when a caller asks for it", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout");
    vi.mocked(fetch).mockImplementation(async url => String(url).includes("csrf") ? csrf() : Response.json({}));
    await apiWrite("POST", "/api/v1/slow", {}, { timeoutMs: 130_000 });
    await apiWrite("POST", "/api/v1/me/word-notes", {});
    expect(timeout.mock.calls).toEqual([[130_000], [15_000]]);
  });

  it("reads a fresh CSRF token for each write and handles 204 without parsing", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(csrf()).mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(Response.json({ headerName: "X-XSRF-TOKEN", token: "rotated" }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    await apiWrite("DELETE", "/api/v1/me/word-notes/1");
    await apiWrite("PUT", "/api/v1/me/ipa-completions/i-long", { completed: true });
    expect(fetch).toHaveBeenCalledTimes(4);
    expect(fetch).toHaveBeenNthCalledWith(4, expect.anything(), expect.objectContaining({ headers: expect.objectContaining({ "X-XSRF-TOKEN": "rotated" }) }));
    expect(vi.mocked(fetch).mock.calls[1][1]?.body).toBeUndefined();
  });

  it.each([401, 403])("does not send a write after CSRF HTTP %i", async status => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status }));
    await expect(apiWrite("POST", "/api/v1/me/word-notes", {})).rejects.toMatchObject({ status });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each([401, 403, 409, 429, 500])("preserves typed HTTP %i/problem detail without retry", async status => {
    const problem = { title: "Rejected", detail: "fixture detail", currentVersion: 2 };
    vi.mocked(fetch).mockResolvedValueOnce(csrf()).mockResolvedValueOnce(Response.json(problem, { status, headers: { "Content-Type": "application/problem+json" } }));
    const error = await apiWrite("POST", "/api/v1/me/word-notes", {}).catch(error => error);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status, problem });
    expect(error.message).not.toContain("fixture detail");
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("keeps status for malformed problem JSON and HTML errors", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response("{", { status: 503, headers: { "Content-Type": "application/problem+json" } }));
    await expect(apiGet("/api/v1/me")).rejects.toMatchObject({ status: 503, problem: undefined });
    vi.mocked(fetch).mockResolvedValueOnce(new Response("<script>unsafe</script>", { status: 401 }));
    await expect(apiGet("/api/v1/me")).rejects.toMatchObject({ status: 401, problem: undefined });
  });

  it.each(["https://external.test/api/x", "//external.test/api/x", "/api/../../logout", "/api/%2e%2e/logout", "/api/\\external", "/api/x#fragment"])("rejects unsafe path %s before CSRF", async path => {
    await expect(apiWrite("POST", path)).rejects.toThrow("same-origin");
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([{ headerName: "Authorization", token: "secret" }, { headerName: "X-XSRF-TOKEN", token: "" }, { headerName: "X-XSRF-TOKEN", token: "a\r\nb" }, null])("rejects invalid CSRF before mutation", async value => {
    vi.mocked(fetch).mockResolvedValueOnce(Response.json(value));
    await expect(apiWrite("DELETE", "/api/v1/me")).rejects.toThrow("Invalid CSRF");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each(["bootstrap", "mutation"])("uses one total timeout across %s", async phase => {
    const clock = new AbortController();
    const timer = vi.spyOn(AbortSignal, "timeout").mockReturnValue(clock.signal);
    vi.mocked(fetch).mockImplementation(async (path, init) => {
      if (phase === "mutation" && String(path).endsWith("csrf")) return csrf();
      return new Promise<Response>((_resolve, reject) => {
        init!.signal!.addEventListener("abort", () => reject(init!.signal!.reason), { once: true });
      });
    });
    const pending = apiWrite("POST", "/api/v1/me/word-notes", {});
    const rejected = expect(pending).rejects.toMatchObject({ name: "TimeoutError" });
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(phase === "mutation" ? 2 : 1));
    clock.abort(new DOMException("Timed out", "TimeoutError"));
    await rejected;
    expect(timer).toHaveBeenCalledExactlyOnceWith(API_TIMEOUT_MS);
    const calls = vi.mocked(fetch).mock.calls;
    if (phase === "mutation") expect(calls[0][1]?.signal).toBe(calls[1][1]?.signal);
  });

  it("caller abort after CSRF prevents the write", async () => {
    const controller = new AbortController();
    vi.mocked(fetch).mockImplementationOnce(async () => { controller.abort(); return csrf(); });
    await expect(apiWrite("PUT", "/api/v1/me/progress/1", {}, { signal: controller.signal })).rejects.toMatchObject({ name: "AbortError" });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
