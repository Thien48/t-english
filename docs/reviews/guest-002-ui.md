# GUEST-002 mobile header review — 2026-10-26

Scope: mobile guest header disclosure, opt-in visible labels in existing Preferences, and localized guest settings names. No backend/auth/storage/dependency change. Desktop guest controls and account profile/header structure retained.

At≤760px guest standalone preferences/sign-in wrapper is hidden and a compact settings trigger is shown beside the existing lesson-navigation button. Dropdown is fixed within the viewport, scroll-bounded, with≥44px interactive targets and native language selection. Visible theme label uses the existing toggle. At>760px direct guest controls return. No artificial menu roles around form widgets. Disclosure/region use expanded/controls/name attributes; opening focuses login, Escape restores trigger, outside pointer closes without stealing focus; effect listeners clean up. Desktop resize closes state, and opening preferences closes lesson sidebar.

Login stays same-origin `/login` with prefetch=false. Preferences reuse existing locale/theme providers and create no private API calls; no identity/guest persistence policy changes.

PASS132 frontend units (two new keyboard/focus/preference tests), lint/typecheck/build. Browser initial24/27: three test-fixture issues (reload init script reset stored language/theme; role selector hid region before resize state closed) corrected. Final12/12 menu/header/boundary cases pass; all15 existing guest regressions passed in initial run. Light/dark mobile screenshots inspected; scoped A/AA,320px fit,760/761 boundary, locales/theme persistence, keyboard/outside/login and unchanged account header checked. Physical touch/native select ergonomics, real screen reader and WebKit remain untested. No unresolved confirmed scoped UI issue.
