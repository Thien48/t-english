---
name: knowledge-authoring
description: Write or revise technical knowledge lessons in T-English (especially the AI Engineering handbook). Use when adding concepts, mechanisms, examples, best practices, troubleshooting, diagrams' explanatory prose or question explanations; preserve sources and keep distinct ideas in separate reading bullets.
---

# Knowledge authoring

## Instructions

- Define the audience, goal and source scope first. Explain **what**, **how**, **example**, **failure mode**, **validation** and **source** in that order when applicable.
- One independent knowledge point per bullet. Separate contrasting definitions, responsibilities, causes/effects, advantages/limits and independent actions.
- After splitting, edit each reading bullet as a full prose sentence or complete action: capitalize its first natural-language word and end with a period (or an appropriate question/exclamation mark or colon introducing a list). Keep literal lowercase API identifiers unchanged.
- Keep a dependent sentence, example, qualifier or condition with its parent idea. Do not atomize a coherent explanation just because it has multiple sentences.
- In handbook JSON prose, encode authored separate ideas with a newline (`\n` in JSON). The shared `TechnicalParagraphs`/ `ReadingRows` renderer renders semantic list items. Do not encode HTML, Markdown hyphens or a literal semicolon as a layout instruction.
- Preserve exact casing of API identifiers and model values, qualifications, numbers, sources, version/date, question intent, examples and input/output/code. Do not split literals, URLs, quoted strings, parentheses, structured JSON, pseudocode or source titles. Use normal prose rather than inventing claims.
- A few-shot example establishes the style, not permission to rewrite facts. Review the actual output against the original and sources before publishing.

## Few-shot examples (before → after)

The target outputs below are JSON strings (one escaped newline per independent item). They are authored prose, not new facts to insert automatically.

**Two distinct concepts**

Input: "Agent chọn hành động; Harness kiểm quyền và ngân sách."
Output: "Agent chọn hành động.\nHarness kiểm quyền và ngân sách."

**Benefit vs limit**

Input: "Context compaction giảm token; summary có thể mất dữ kiện."
Output: "Lợi ích: Context compaction giảm token.\nHạn chế: Summary có thể mất dữ kiện."

**Exact identifiers and separate conditions**

Input: "max_tokens là giới hạn output; model_context_window_exceeded là giới hạn ngữ cảnh."
Output: "max_tokens là giới hạn output.\nmodel_context_window_exceeded là giới hạn ngữ cảnh."

**Independent implementation actions**

Input: "Kiểm schema; kiểm authorization; ghi trace."
Output: "Kiểm schema.\nKiểm authorization.\nGhi trace."

**Keep dependent explanation together**

Input: "Idempotency key định danh một thao tác. Nó giúp tránh ghi trùng khi retry."
Output: "Idempotency key định danh một thao tác. Nó giúp tránh ghi trùng khi retry."

**Preserve quoted syntax**

Input: "Ví dụ code: `const a = 1; const b = 2;`. Không đổi dấu câu trong ví dụ."
Output: "Ví dụ code: `const a = 1; const b = 2;`. Không đổi dấu câu trong ví dụ."

**Independent reasoning in answers, not just theory**

Input: "Router đo confidence; confidence cao không bảo đảm phân loại đúng; dùng holdout để hiệu chỉnh."
Output: "Router đo confidence.\nConfidence cao không bảo đảm phân loại đúng.\nDùng holdout để hiệu chỉnh."

**Correct punctuation and capitalization after a split**

Input: "Lookup theo idempotency key, verify payload phù hợp; nếu đã tạo đúng thì cập nhật checkpoint, không tạo mới."
Output: "Lookup theo idempotency key, verify payload phù hợp.\nNếu đã tạo đúng thì cập nhật checkpoint, không tạo mới."

**Avoid dangling dependent bullets**

Input: "Fixture kiểm logic; vẫn cần eval tích hợp với model thật."
Output: "Fixture kiểm logic, vẫn cần eval tích hợp với model thật."

## Publish gate (instruction + few-shot + validation)

1. Review all affected sections, including foundations, G1–G9, application modules, supplemental Anthropic, best practices, labs, glossary and deep-dive answers.
2. Verify each independent point is a separate semantic list item, sentence-initial capitalization is correct, punctuation is complete, and dependent connectives/pronouns are not orphaned. Keep question solutions closed by default.
3. Compare migrated source text and evidence to the previous revision. For formatting-only work the words, identifiers, code, sources, figures and claim scope must be unchanged (punctuation, line breaks and sentence-initial capitalization of ordinary prose may change).
4. Run `FE/tests/unit/ai-engineering-inline-technical.test.ts`, `ai-engineering-authoring.test.ts` and the handbook unit/E2E specs. Review desktop and phone renders including light/dark and tooltips.
5. For new/changed factual claims follow `FE/src/features/ai-engineering/source-review.md`. Formatting checks are not factual verification.

Do not claim live-model few-shot uplift unless comparable, independent evaluations have actually run.
