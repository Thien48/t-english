# Frontend

Read the root [working agreements](../AGENTS.md) first.

- Baseline: Next.js 16.4.2, React 19.3.1, TypeScript 5.9.3, Tailwind 4.3.3. Verify `package.json` and the lockfile before version-dependent work; use npm and preserve the lockfile.
- Follow App Router conventions. Prefer Server Components for server rendering/data access and Client Components for browser state, media APIs, theme controls, and query hooks.
- Keep shared HTTP behavior in `src/lib/api-client.ts`, feature calls/types in `src/features/<domain>`, and EN/VI/ES messages in `src/i18n`. Keep strict types; do not use `any` to bypass validation.
- Preserve keyboard access, focus, labels, reduced motion, light/dark themes, supported locales, responsive layouts, and relevant loading/error/empty/unauthenticated states.
- For T-English UI changes, apply [tenglish-ui-rules](../.agents/skills/tenglish-ui-rules/SKILL.md) with the relevant existing design/accessibility/React skills. Its references define project layout patterns and real-screenshot QA; retain reviewed images outside temporary browser-test output. It does not expand feature authorization or require product screenshots for documentation-only work.
- Use `src/components/app-select.tsx` (`AppSelect`) for all single-choice dropdowns, including newly added features and navigation controls. Reuse its Radix behavior and shared theme styles. Native JSX `<select>` is rejected by ESLint. Use a nonempty disabled option for placeholder values. Verify keyboard selection and dismissal by Escape/outside click when changing a selector.
- The Next server owns authentication and sessions (Spring was retired by ARCH-007). Never forward session cookies to another service, never expose secrets or sensitive tokens to browser storage/configuration, disable shared caching for private data, and clear private query caches on logout/account changes. See [authentication](../docs/authentication.md) only for auth-related work.
- ARCH-002 adds server-only primitives in `src/server/` under accepted [ADR 0005](../docs/decisions/0005-nextjs-backend-consolidation.md). Keep the `server-only` import marker, parameterized SQL and transaction ownership. `src/proxy.ts` rewrites API/auth paths to the internal handler, which runs `initializeServer()` through `src/server/auth/context.ts` before serving. `APP_BACKEND` may be unset or `next`; any other value (including the retired `spring`) answers 503. Flyway migrations live in `db/migration` (forward-only, never edit an applied `V*` file; hashes in `harness/migration-manifest.json`). Server-rendered pages in the UI e2e suite read the profile through the loopback-only `src/server/e2e-fixture.ts` hook; never enable it outside tests. Server integration tests run only through the explicitly opted-in owned PostgreSQL runner in [verification](../docs/verification.md).
- Use focused lint/unit/typecheck/browser checks while editing. Before frontend feature handoff or merge, run the checks required by its acceptance criteria; a build does not replace UI tests.
- Browser tests own loopback ports 3100–3102 (3101 is the synthetic profile fixture; 3102 runs without it against an unreachable database) and a fixture-only `.next-e2e` build (`NEXT_DIST_DIR`), so they can run while `npm run dev` (port 3000, `.next`) is running. Do not run two browser-test runs at once, and stop dev before `npm ci`. Follow [test conventions](tests/README.md) and [verification](../docs/verification.md).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
