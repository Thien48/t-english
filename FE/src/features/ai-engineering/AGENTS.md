# AI Engineering guide: content freshness

Read [source-review.md](source-review.md) before editing any version-sensitive technical claim in this feature. Use current published primary documentation and its changelog, not an old revision or draft without labeling it. Update the lesson, examples, question ladder, diagrams, source links and audit metadata consistently if a spec changes.

A factual source review is a separate publish gate from TypeScript/unit/UI tests. If the official source is unavailable or a claim has not been checked, mark it unverified; do not claim the content reflects the latest spec. Preserve legacy examples only with their exact version and migration note. Do not update source-audit.json's audit date unless the source was actually checked.

## Knowledge authoring
- Load [knowledge-authoring](../../../../.agents/skills/knowledge-authoring/SKILL.md) before creating/revising content; use its few-shot pairs and validation gate. Authored newline boundaries are independent list items, not optional whitespace. Do not combine independent ideas with semicolons.

## Consistent reading and visualization
- Follow root/FE AGENTS, tenglish-ui-rules (including shared Reading/Japanese learning patterns), UI/UX Pro Max, educational-ux, horizontal-rollout and scoped Impeccable context before UI work. Reuse the existing design tokens and product requirements; do not create a competing design system.
- Use TechnicalParagraphs for authored prose and TechnicalText for inline text so distinct concepts separate into readable rows, machine identifiers are bold/code-styled and sourced terms have hover/click/tap explanations. Preserve technical literals, source claims and meaning; prose punctuation can be adjusted for clear bullets; no fabricated glossary definitions.
- For every topic flow, keep a native Archify source, matching light/dark exports and exact hotspot metadata. Model verified relationships and explicit gates, not automatic all-to-all edges. Run the Archify quality gates in a fresh evidence path for revised artifacts, inspect the actual render, preserve readable text alternatives and test node interaction on phone and desktop. Key metadata by module/topic (topic codes may repeat).

- In Hỏi sâu and self-check, keep every answer/explanation closed on first entry; reveal only the selected answer when the learner chooses it. Do not auto-open question 1. Test new-topic navigation and independent answer reveal.

- Maintain `node-contracts.json` for every node in each exported Archify asset. Each contract explicitly teaches input, output and activation in addition to the node's role. Keep metadata/relationships unchanged unless a verified flow revision requires a change. No fake contract inferred just from an edge's text. `ai-engineering-node-contracts.test.ts` checks full coverage including summary graphs and the stop-policy model.
