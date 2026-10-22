import { describe, expect, it, vi } from "vitest";
import { apiGet } from "@/lib/api-client";
import { sounds } from "../fixtures/ipa";

describe("public API client", () => {
  it("returns the catalog response from the configured fixture origin", async () => {
    vi.mocked(fetch).mockResolvedValue(Response.json(sounds));
    await expect(apiGet("/api/v1/ipa/sounds")).resolves.toEqual(sounds);
    expect(fetch).toHaveBeenCalledWith("http://api.test/api/v1/ipa/sounds", expect.objectContaining({ headers: { Accept: "application/json" } }));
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
