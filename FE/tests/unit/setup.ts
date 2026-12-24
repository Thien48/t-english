import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

// Server suites opt into `@vitest-environment node`, where there is no DOM to reset.
const hasDom = typeof document !== "undefined";

beforeEach(() => {
  if (hasDom) {
    localStorage.clear();
    document.documentElement.lang = "vi";
    document.documentElement.removeAttribute("class");
  }
  // Unconfigured requests fail locally; tests must supply their own responses.
  vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("Unmocked fetch in unit test"))));
  vi.stubGlobal("matchMedia", vi.fn((query: string) => ({
    matches: false, media: query, onchange: null,
    addListener: vi.fn(), removeListener: vi.fn(),
    addEventListener: vi.fn(), removeEventListener: vi.fn(), dispatchEvent: vi.fn(),
  })));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

// Browser APIs required by Radix Select are absent in jsdom.
if (hasDom) {
  for (const method of ["scrollIntoView", "setPointerCapture", "releasePointerCapture"] as const) {
    if (!HTMLElement.prototype[method]) Object.defineProperty(HTMLElement.prototype, method, { configurable: true, value() {} });
  }
  if (!HTMLElement.prototype.hasPointerCapture) Object.defineProperty(HTMLElement.prototype, "hasPointerCapture", { configurable: true, value: () => false });
}
