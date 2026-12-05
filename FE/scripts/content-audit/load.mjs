// CONTENT-008: loads scripts/content-audit/collect.ts through Vite's module runner (same setup as import-lessons.mjs).
import { fileURLToPath } from "node:url";
import { runnerImport } from "vite";

export async function loadUnits() {
  const root = fileURLToPath(new URL("../..", import.meta.url));
  const { module } = await runnerImport("/scripts/content-audit/collect.ts", {
    root,
    configFile: false,
    logLevel: "error",
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("../../src", import.meta.url)),
        "server-only": fileURLToPath(new URL("../../tests/server-only.ts", import.meta.url)),
      },
    },
  });
  return module.collectUnits();
}
