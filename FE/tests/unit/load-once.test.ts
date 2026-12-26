import { expect, it, vi } from "vitest";
import { loadOnce } from "@/server/load-once";

it("shares one load between callers and keeps its result", async () => {
  const cache = new Map<string, Promise<number>>(), load = vi.fn(async () => 7);
  expect(await Promise.all([loadOnce(cache, "a1", load), loadOnce(cache, "a1", load)])).toEqual([7, 7]);
  expect(await loadOnce(cache, "a1", load)).toBe(7);
  expect(load).toHaveBeenCalledTimes(1);
});

it("tries again after a failed load", async () => {
  const cache = new Map<string, Promise<number>>();
  const load = vi.fn<() => Promise<number>>().mockRejectedValueOnce(new Error("disk")).mockResolvedValue(7);
  await expect(loadOnce(cache, "a1", load)).rejects.toThrow("disk");
  expect(await loadOnce(cache, "a1", load)).toBe(7);
});
