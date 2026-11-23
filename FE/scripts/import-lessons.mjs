// CONTENT-004: offline four-skill lesson import into the lessons table (ADR 0006, plan docs/migrations/0018).
// Usage from FE/:  node scripts/import-lessons.mjs [--check | --dry-run | --apply]   (default --dry-run)
//   --check    validate the static catalogs only; no database
//   --dry-run  read the database (read-only transaction) and print what would change
//   --apply    publish new and changed lessons, archive removed ones, in one transaction
// Needs DATABASE_URL (a migrated PostgreSQL) except with --check. Never run by the web app or at startup.
// The TypeScript catalogs are loaded through Vite's module runner (an existing devDependency); no build is needed.
import { fileURLToPath } from "node:url";
import { runnerImport } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const { module } = await runnerImport("/src/server/content/import-lessons.ts", {
  root,
  configFile: false,
  logLevel: "error",
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("../src", import.meta.url)),
      // The marker only guards Next bundles; this process is a server-side command by definition.
      "server-only": fileURLToPath(new URL("../tests/server-only.ts", import.meta.url)),
    },
  },
});
process.exitCode = await module.main(process.argv.slice(2), process.env);
