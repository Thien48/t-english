# Theory: concepts, mechanism and learning journey (2026-12-30)

## Scope and decisions

Thiên reviewed the old Agent Evaluation theory as 6.5/10: it was a definition list with insufficient relationships, mechanisms and a continuous practical example. The new shared theory component adds four short blocks on every one of 57 topics across 11 modules:
1. Nature: what it means and why needed.
2. Terms: explain the components (previous sourced definitions retained, reported Agent Eval definitions expanded).
3. Mechanism: 172 authored ordered steps connecting those components.
4. Example: 57 concrete hypothetical examples cross-linked to those mechanisms, not live measurements. Every core block is at most 150 whitespace-separated words (max 139 for this revision). Existing deeper theory, Archify diagrams, real-source glossary, challenges and source URLs are preserved.

G4 A03 explicitly distinguishes task + success criteria, trial, observable trace, final environment outcome, grader and aggregate eval; example of ten A2 questions where eight exist and two are wrong level fails even if the tool reports success. Code graders handle structural/count checks, rubric/reviewers semantic difficulty, trajectory checks apply separately when relevant. Reviewed the primary reference https://www.anthropic.com/research/demystifying-evals-for-ai-agents on 2026-12-30. No broad new version/source audit; the new introductory examples explain existing reviewed concepts.

## Navigation

Five ordered groups: Hiểu kiến thức, Áp dụng, Chuyên sâu, Đánh giá, Tham khảo. Keep all optional parts (Stop policy, capitalization, MCP revision, comparison, Anthropic, labs and source review), preserve canonical paths and hash bookmarks, one visible panel, previous/next, history, focus and motion. No new dependency. UI/UX Pro Max and education UX guidance applied. Knowledge-authoring skill now requires four linked blocks, one observable example and compact copy.

## Verification

- 1,164 unit tests (151 files) pass; lint and typecheck pass.
- All 60 handbook desktop/mobile E2E instances checked: 54 passed initially, 2 intentional mobile skips (desktop-only large-text landscape diagram and original-lab inventory), 4 failures from two stale selectors counting nested prose bullets in the Anthropic audit/flow. Reproduced on production baseline 66e429a (audit broad 180 vs 73 top-level, flow broad 10 vs 5 top-level); product renderer unchanged. Scoped selectors to direct intended list items, reran all 4 affected desktop/mobile cases: 4 passed. Final coverage 58 passing, 2 planned skips, no unresolved failure.
- All 57 theory lessons traversed desktop, representative mobile topics across 11 modules including G4/3. Existing glossary/tooltips, Archify, transfer questions, legacy deep links, focus/history/pagination, and responsive assertions checked. Reviewed screenshots of desktop/mobile navigation and evaluation theory light/dark. Impeccable detector returned no findings.
- No model benchmark or actual implementation/evaluation proof claimed; examples are hypotheses. WIP checkout not changed.
