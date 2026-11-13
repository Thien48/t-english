# JPN-001 course entry revision — 2026-11-13

User requested a first-entry choice between English and Japanese and a header course switch. This review covers navigation/layout only; existing ten-Kanji content approval and full catalog import remain pending.

## Behavior and boundaries

- `/` resolves the existing optional session, routing accounts to `/home` and visitors to `/guest`. Both now show a two-card chooser. Login remains available through the guest header; protected `/home/*` still uses the unchanged server session guard.
- English dashboard is now `/home/english`, guest English links are `/guest/english`. All previous individual English activity URLs remain available. Japanese keeps `/home/japanese` and `/guest/japanese`.
- The header selector navigates directly between English and Japanese. Route state determines active course, so reload and browser history remain consistent without storing a user/course preference. Locale and text-size settings are independent.
- Japanese menus contain Kanji only; English menus omit Japanese. English dictionary is unmounted on chooser/Japanese pages, including its pending UI/speech lifecycle. Existing account/private data APIs are unchanged; guest navigation tests assert no private client calls.
- Header wraps the course control onto a separate row on mobile/tablet. A failed initial large-text tablet regression identified overflowing header controls; wrapping corrected it. Navigation state clears on route commit including Back/Forward.
- Guest notice stays on activity pages; it is omitted from the chooser to put the course choices first. Native select retains browser keyboard/touch behavior and localized label.

## Verification scope

Full units (177), lint/typecheck, affected browser matrix and normal build are recorded with exact commands and current fingerprint in the Harness navigation requirement. Browser fixtures cover guest/account, all four UI locales, three viewports, light/dark, chooser, direct routes, switching, reload/history, private route rejection, account/guest menu coordination and scoped axe checks. Desktop dark chooser and mobile light chooser/dark Japanese screenshots were inspected.

These browser fixtures are not fresh backend/OIDC verification. No backend, database, migration, provider or dependency-version change. Physical touch devices, screen readers and non-Chromium engines have not been tested. No confirmed new trust-boundary defect found in this source review.
