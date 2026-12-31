# AI Engineering handbook: Archify diagrams

Conceptual teaching diagrams, not a claim about features already implemented in T-English. Generated with [Archify](https://github.com/tt-a1i/archify), revision `ab678e7194050b6ee8bdf7d834b04c43b83b4ffb` (3.4.0). SVG exports use the Archify viewer's own light/dark export. Its embedded font CSS preserves font license notices. All eleven diagram source candidates are in `archify-specs.json`; assets are in `public/ai-engineering/diagrams/`. The app does not load the Archify HTML, scripts or any external rendering service at runtime.

The lesson presentation follows UI/UX Pro Max's mobile-first hierarchy, progressive disclosure, keyboard navigation, visible focus and touch targets; uses the existing T-English semantic design tokens, typography and theme instead of a competing generated palette.

UI/UX Pro Max targeted UX + Next.js search (2026-12-28): comparison controls use native button/aria-pressed, visible focus, ≥44px touch targets, 8px spacing, responsive flow, reduced motion and a small leaf Client Component.

UI/UX Pro Max targeted navigation review (2026-12-28): focused part menu uses active state, hash/deep links, native keyboard navigation, 48px mobile touch targets, 8px spacing, dark mode, reduced motion and local part pagination. Keep overall topic navigation secondary to the current learning step.

UI/UX Pro Max animation review: short, interruptible opacity/transform reveal for selected lesson and comparison, transform-only position indicator, tactile control feedback. No continuous motion, no deferred state and prefers-reduced-motion disables nonessential effects.

## Agent topic diagrams (G4, 2026-12-28)
Eight native Archify workflow candidates in `agent-archify-specs.json` preserve distinct topic behavior and explicit connecting edges. A01 uses horizontal lanes to show model/tool/evidence/loop/blocked/incomplete; A02 models a recovery pass rather than repeating the full A01 loop. All eight candidates passed Archify 3.4.0 showcase finalize (validate, deliver, strict check, browser-check); 16 light/dark SVGs are statically exported using the native export CLI. Metadata in `agent-topic-diagrams.json` records the actual SVG viewBox and a text alternative. These are conceptual learning diagrams, not proof of implemented production behavior. Primary diagram is the clickable vector viewer; the previous stage-by-stage explanation is available as a collapsed semantic list, and the module overview is optional.

## A08 trace / regression repair (2026-12-31)
Two linked native workflows: A08 records and closes the original run; A08-regression consumes its baseline trace ID in the offline reproduction and before/after grader flow. Both passed Archify 3.4.0 showcase finalize (validate, deliver, check, browser-check) and native light/dark exports. Each has exported SVG-derived hotspots and separately authored input/output/activation contracts. Failure and insufficient evidence are distinct, and loops depend on available budget/permission. This is a teaching model, not a live model benchmark.
