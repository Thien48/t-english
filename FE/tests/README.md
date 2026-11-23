# Frontend test conventions

Run from `FE/` with a Node version allowed by `package.json`:

```powershell
npm.cmd ci --no-audit --no-fund
npx.cmd --no-install playwright install chromium
npm.cmd run lint
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd run test:e2e
```

Use `npm`/`npx` on Linux/macOS; Linux CI installs browser system libraries with `playwright install --with-deps chromium`. For iteration use `npm.cmd run test:watch` or `npm.cmd run test:e2e:ui`. Both runners discover only their own test directories. Lint covers source and tests; TypeScript checks both. The root `node harness/verify.mjs --frontend` runs the five checks after installation.

## Unit and component boundaries

- Place Vitest tests in `unit/*.test.ts(x)` and synthetic DTOs in `fixtures/`. Exercise observable behavior with Testing Library roles, accessible names, user events, and async assertions. Avoid snapshots of markup or mocks of the behavior being tested.
- `setup.ts` resets storage, document language/theme, mocks, and rendered trees for each test. Fetch rejects locally unless a test supplies its response. API origin is the reserved `http://api.test`; ordinary unit tests do not make network requests. This is a fetch boundary, not a general network sandbox; do not add live SDK calls, XMLHttpRequest, or Node HTTP clients to these tests.
- Create a fresh QueryClient per component test, disable retries, and clean it up through unmount/zero garbage-collection time. API-client tests cover success, HTTP rejection, transport failure, and cancellation; dashboard tests cover loading, filtering/selection, empty state, and error/retry.
- Use the real locale/theme providers when checking preference behavior. Storage denial and unsupported stored locale values are explicit negative cases. Keep locale/theme storage synthetic; never put session tokens into test localStorage.
- Render synchronous client components in jsdom. Exercise async Server Components, hydration, routing, and server/client integration in Playwright against the built app; jsdom does not prove Next server behavior.
- Two existing hydration effects intentionally restore browser-only locale/mount state after SSR. Their `react-hooks/set-state-in-effect` exceptions are local and documented; do not disable the rule globally.

## Browser fixtures and layout coverage

Import `test` and `expect` from `e2e/fixtures.ts`. Every test gets a fresh browser context and an automatic catalog fixture with success, empty, and unavailable modes. The fixture serves only the known GET catalog endpoint and filters its synthetic records by category. Unexpected external origins or API/auth requests are aborted and fail teardown. Service workers are blocked so they cannot bypass routing. Keep request diagnostics free of credentials and sensitive query strings.

The server helper restricts inherited shell environment to OS necessities and fixed test settings, builds with a loopback API origin, then starts Next's standalone output on port 3100. Next still loads local environment files normally; do not add production credentials or server-side live integrations to the test path. Current rendering performs no server-side API/provider calls. When server-side fetching or OIDC is introduced, add an isolated local server/provider double and explicit test configuration before those flows enter this suite: browser interception cannot intercept server-to-server traffic.

`reuseExistingServer: false` prevents accidentally testing another app. The helper builds into a separate `.next-e2e` directory (`NEXT_DIST_DIR`, read by `next.config.ts`) and ports 3100/3101 (the UI instance and its synthetic profile fixture, read through the loopback-only hook in `src/server/e2e-fixture.ts`) plus 3102 (an instance without the hook and with an unreachable database, for fail-closed routing checks), so it can run while `npm run dev` uses `.next` on port 3000. Do not start two browser-test runs at once, and stop dev before reinstalling dependencies. Normal `npm run build` output is unaffected. No database, backend, external identity provider, or real credentials are needed for this suite.

Each browser scenario runs at desktop 1440×900, tablet 768×1024, and mobile 390×844. The suite covers keyboard filter activation, selected sound instructions, horizontal overflow, VI/EN/ES controls, persisted locale/theme after reload, empty/error/retry, and light/dark axe WCAG A semantics. Prefer role/text queries scoped to the relevant region. Next's route announcer is also an alert: scope error assertions to the app's message. Reduced motion and a deterministic light system theme are configured; switching dark uses the actual control.

Failure screenshots/traces and the HTML report live in ignored `test-results/` and `playwright-report/`. Inspect with `npx.cmd --no-install playwright show-report` or `show-trace <trace.zip>`. CI uploads these directories only on failure, with seven-day retention. Review artifacts for sensitive data before sharing if future fixtures expand beyond synthetic data.

## Authentication mocking conventions

Authentication is not implemented yet. Current 401/403 client tests verify generic HTTP handling only; they do not prove session enforcement. Add anonymous, authenticated A/B, expired, and forbidden session fixtures at the API boundary when auth UI exists. Never mark an auth feature complete solely because a mocked UI displays the expected state.

Use seeded Next sessions on the disposable PostgreSQL runner for owner-scoped authorization tests and a local OIDC provider double for real redirects, state, nonce, signature/issuer/audience/expiry, PKCE, and replay verification. Stub external responses, never the validators under test. CSRF rejection, session rotation/logout, and A-versus-B resource access require backend integration evidence with positive controls. See the [authentication/isolation matrix](../../docs/verification.md). Ordinary tests must remain independent of live Google, production accounts, databases, and secrets.

## Manual walkthrough and explicit gaps

Use the same synthetic catalog and loopback server for representative visual checks. A review may use an ad-hoc Playwright script plus screenshot inspection; record it as agent-guided browser interaction, not a human assistive-technology test.

1. At 1440×900, use Tab to inspect focus on navigation and preferences. Choose English, activate the theme with the keyboard, and filter consonants using Enter. Check that selected details update and focus remains visible.
2. At 768×1024, inspect collapsed navigation labels and accessible names, content spacing, and the preferences. Switch Spanish and dark mode; reload and confirm both persist.
3. At 390×844, inspect Vietnamese and English layouts in light/dark. Scroll through the chart and details; check that text is readable and nothing creates horizontal overflow. Capture screenshots and inspect them rather than relying only on DOM dimensions.
4. Record the exact viewport, locale/theme, actions, observed results, and any skipped checks in feature evidence/progress. Browser automation is not proof of physical touch usability, full AA contrast, screen-reader announcements, 200% zoom behavior, or other browser engines. Those broader checks remain explicitly skipped in FOUNDATION-001 and must be performed for features that require them.
