# Device and window classes

Decide layout from the **available window width** (and height for landscape phones), not from the device type. Phones in split view, tablets in slide-over, desktop windows and foldables all change class at runtime. Breakpoints below follow Material/Android window size classes (compact < 600, medium 600–839, expanded 840–1199, large 1200–1599, extra-large ≥ 1600 dp; compact height < 480) adapted to the switches this codebase already uses.

## Project breakpoints (use these, in `min-width` order)

| Token (name in comments) | Query | What changes in T-English |
| --- | --- | --- |
| compact (default) | — | Phone portrait. Single column, mobile header with menu button, bottom action bar for lesson steps. |
| `sm` 600 | `(min-width: 600px)` | Large phone landscape / small tablet portrait: two-column card grids, side-by-side buttons. |
| `nav` 761 | `(min-width: 761px)` | Sidebar navigation appears (`FE/src/app/globals.css`); below it the sidebar is an overlay menu. Keep this value; it is the shell switch. |
| `two-pane` 1024 | `(min-width: 1024px)` | Two panes for passage/transcript tasks; lesson lists become multi-column grids with a compact sticky filter bar. |
| `wide` 1440 | `(min-width: 1440px)` | Wider grids; cap reading line length (~60–75 characters) instead of stretching text. |
| landscape phone | `(max-height: 480px) and (orientation: landscape)` | Compact height: hide or merge sticky layers, no two-pane layout, keep the primary action visible. |

The FE currently has about 20 ad-hoc widths (480, 560, 600, 639, 640, 700, 720, 760, 900, 1000, 1100, …). New code uses the table above; when touching an old module, move its queries to the nearest project breakpoint unless that breaks a measured layout.

## What each class gets

| | Compact (< 600) | Medium (600–1023) | Expanded (≥ 1024) |
| --- | --- | --- | --- |
| Typical | Phone portrait | Tablet portrait, phone landscape, small laptop window | Tablet landscape, laptop, desktop |
| Navigation | Header + menu button (overlay sidebar); course switcher in header; no persistent sidebar | Persistent sidebar from 761 px; below that same as compact | Persistent sidebar; secondary filters in a sticky bar |
| Panes | One. Passage/Questions switch for reading and listening tasks | One, wider cards; two-column grids for lists | Two panes for task + content; list/detail where useful |
| Primary action | Bottom action bar in the thumb zone, ≥ 48 px tall, full width or half of a pair | Inline under the task or bottom bar; never at the far top | Inline next to the content it acts on; keyboard shortcut where repeated |
| Density | One idea per screen; collapse explanations into `<details>`; lists ~120 px per card at M | Medium; show secondary metadata | Higher; show previews, counts and progress side by side |
| Typography | Body ≥ 16 px inputs (prevents iOS zoom), secondary ≥ 14 px | Same tokens | Same tokens; limit measure to ~75 characters |
| Dialogs | Full-screen sheets; close button top-left or top-right in reach; focus trapped | Centered dialog, max width | Centered dialog or side panel |
| Tables | Card list or scrollable region with sticky first column | Scrollable region | Full table |

## Canonical patterns for this app

- **Path / dashboard screens** (TOEIC path, home): compact shows the current item and one Continue button first, everything else collapsed below; expanded can add a side column for overview or stats.
- **Library screens** (lists of lessons, word sets): compact = one column of compact cards with a full-card action; medium = 2 columns; expanded = 3+ columns with filters in a sticky bar.
- **Task screens** (quiz, dictation, reading): compact = stepped items, sticky lesson bar + bottom action bar (≤ 3 sticky layers, ≤ 30% of 375×667); expanded = two panes, no page scroll at 1440×900.
- **Detail / reference** (word list, guide): compact = stacked; expanded = two columns or a sticky table of contents.
