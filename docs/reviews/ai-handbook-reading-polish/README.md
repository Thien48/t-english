# Reading polish — 2026-12-30

User reported G4/2 Hỏi sâu: "Lookup ... phù hợp" lacked terminal punctuation, while the next bullet began "nếu" in lowercase. Root cause: the prior semicolon migration added explicit newline boundaries but did not finish or capitalize the newly independent sentences.

- Audited 2,125 authored prose strings across 13 data files, covering 57 topics / 11 modules and supplements. Corrected 1,184 strings and joined 12 dependent clauses (e.g. vẫn, hoặc, nó) with their parent rather than creating fragments.
- Shared reading-style normalizer validates punctuation and sentence-start casing; preserves exact code/API literals and URLs, and handles legacy diagram/glossary prose in the renderer without changing Archify source/geometry.
- Added two few-shot pairs and a source-level authoring gate. Compared the parsed JSON with 1dd3d10: no word-order changes, no case-sensitive identifier/path changes, no modified input/output/code or source links.
- 1,159 unit tests / 149 files; 30 targeted handbook unit tests; typecheck and lint pass. 24 selected desktop/mobile E2E pass, including all 57 topics' Hỏi sâu and best practices on desktop; mobile smoke across the 11 modules; exact G4/2 recovery regression; tooltips and no horizontal overflow. Reviewed [desktop](recovery-desktop.png) and [mobile](recovery-mobile.png) renders.
- Formatting-only update. No new technical claims or source freshness dates changed. Physical device not tested.
