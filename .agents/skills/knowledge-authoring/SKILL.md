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

Input: "Router đo confidence; confidence cao không bảo đảm phân loại đúng; chọn ngưỡng trên calibration riêng rồi kiểm trên test chưa dùng để điều chỉnh."
Output: "Router đo confidence.\nConfidence cao không bảo đảm phân loại đúng.\nDùng tập calibration riêng để chọn ngưỡng.\nKhóa ngưỡng rồi đánh giá trên tập test chưa dùng để điều chỉnh."

**Correct punctuation and capitalization after a split**

Input: "Lookup theo idempotency key, verify payload phù hợp; nếu đã tạo đúng thì cập nhật checkpoint, không tạo mới."
Output: "Lookup theo idempotency key, verify payload phù hợp.\nNếu đã tạo đúng thì cập nhật checkpoint, không tạo mới."

**Avoid dangling dependent bullets**

Input: "Fixture kiểm logic; vẫn cần eval tích hợp với model thật."
Output: "Fixture kiểm logic, vẫn cần eval tích hợp với model thật."

## Worked scenarios and questions (not just sentence formatting)

- First state the actor, goal, actual system/data state, event and constraints required to solve the problem. Label invented examples and measurements as hypothetical. A learner must not guess missing premises.
- Separate scenario from the request. The request names the decision or deliverable; it must not reveal the solution. Give a hint only after the learner chooses to open it.
- Answer the question through: risk in this specific scenario → ordered mechanism and rationale → concrete acceptance test → advanced concepts only when needed. Explain an unfamiliar technical term in its own sentence with a concrete application. Refer to the topic glossary outside the running question/answer, without inserting multiple interactive widgets into a sentence.
- Distinguish the minimum correct approach from optional production hardening. When alternatives depend on whether an operation is in the same database or outside it, state the condition before naming the technique.
- Few-shot: Input: "Checkpoint đã lưu ngày 12 nhưng chưa completed, server restart. Resume thế nào?" Output: a plan has 30 individual tasks; day 12 content is stored, but its durable state is processing; restart occurs before completed, day 13 has not begun. Ask how to resume without duplicates or invalid completion. Explain both duplicate-write and premature-skip risk; read checkpoint, look up stable business key, validate output, commit completion, then advance. Test crash at each boundary. Explain transaction as atomic same-DB write, and outbox/idempotency for a separate system as advanced conditional guidance.
- For every topic use the structured worked challenge (scenario, question, hint, risk, steps, check, advanced, transfer.question, transfer.answer). Never fill these fields with generic placeholders. Review the actual distinctions, not just field existence. If a question has multiple technically plausible answers depending on missing facts, state assumptions or explicitly ask the learner to compare them.

## Progressive disclosure and transfer check

- Use three independently expandable sections: A basic rationale and ordered solution, B acceptance tests and failure/concurrency cases, C optional production deep dive and glossary/sources. All closed on entry. Do not reveal B/C when opening A. Put a separate transfer question after these sections, with its answer independently concealed.
- Test understanding with a changed premise, concrete trace, comparison, calculation, or new failure. Do not simply repeat the original question or give the correct answer in the prompt. Answer briefly with the decisive mechanism and what to verify.
- Few-shot: "Bài tồn tại và đúng nội dung → completed." is incomplete. First declare completion conditions (e.g. metadata, mandatory subtask, durable status), then reuse the valid output and resume remaining work. Distinguish artifact status from workflow status. A DB transaction only guarantees atomicity of operations in its scope.
- Few-shot: "Check if absent, then insert" is racy. Name the unique business key and the conflicting concurrent insert. Recover by reading the committed winner and validating it (after rollback/savepoint if the DB aborted the transaction). Do not confuse deduplication of one row with exclusive task ownership or exactly-once external effects.
- Transfer example: two workers read processing and both find no day-12 record. Ask the learner how to guarantee one record and whether existing content without required metadata is sufficient to complete. Expected: unique key + conflict recovery; full completion conditions; conditional workflow advance. Include the concurrent case in the verification section. These checks describe the hypothetical design, not executed application tests.

## Theory: teach the relationship, not just the definitions

- Every topic follows a progressive sequence: (1) definition in plain language, distinguishing adjacent concepts; (2) two or three distinct reasons with causal explanations, not just claimed benefits; (3) an ordered mechanism specifying actor, input/action/output and branch conditions where relevant; (4) one concrete, internally consistent hypothetical example following the mechanism; (5) when to use and when not to use the concept, tied to realistic conditions; (6) limits and risks, plus one or two specific misconceptions paired with the accurate interpretation. End with direct links to the existing Hỏi sâu and Thử thách. Keep each block below roughly 100–150 words. Preserve detailed terms, diagrams and deeper material on demand. Use sourced inline tooltips on the first occurrence within each reading passage.
- Few-shot: "Evaluation is grading with criteria. Task is request. Trial is one run." is too terse. Instead, state that agent eval defines success before a run and grades observed evidence/outcome; task = input + success criteria, trial = one attempt, trace = observed execution, outcome = final environment state, grader = logic/rubric applied to evidence. Mechanism: define task, run trial, collect trace/output/outcome, grade and aggregate. Example: require 10 A2 questions, DB contains 8 with 2 at wrong level, tool says success: fail. Code checks count and schema, reviewer/rubric checks level and answer quality. Grade trajectory independently when constraints include tool permissions.
- Misconception few-shot: “Agent báo thành công, tool trả success nên trial pass.” is wrong. Pair it with “Grader kiểm outcome thực; nếu DB chỉ có 8/10 câu thì fail. Trace và outcome có thể chấm riêng.” Use a precise paired correction, never present the false claim as a standalone fact.
- Make examples countable or observable (e.g. exact records, measured time under a given assumption, rejected action, changed state). Label invented figures and data. Do not claim actual benchmarks or implementation results. Define terms with actor/inputs/outputs and limitations, not synonyms or unrelated examples.
- Navigation follows the learning journey: Hiểu kiến thức (scenario/theory/example), Áp dụng (operation/lab/best practice), Đào sâu (production/deep reading/comparison), Đánh giá và tổng kết (self-check/challenge/source review/sources). The selected section explains its role. Preserve bookmarks and all existing sections when groups or order change.

- Few-shot: weak: "Subagent làm một phần nhiệm vụ với context riêng. Delegation không tự mở rộng quyền." Better: define Subagent as a delegated Agent with bounded task, data and permissions. Explain why scoped context reduces parent load (not necessarily total tokens), why independent work can run in parallel, and how brief → worker evidence → parent verification works. Give when to use (independent, verifiable tasks), when to avoid (simple work or tight dependencies), and the security/coordination trade-off. No permission is automatically granted by delegation.

## Two levels of examples (concept vs application)

- Keep the theory illustration short (2–4 sentences), focused on a single relationship rather than a full trace.
- In the separately named "Ví dụ thực tế" panel, author a topic-specific case: scenario (actor, task, state, constraints) → input → ordered processing (who/what acts and what it checks) → expected output → reason why the design works → contrasting wrong case.
- If simulated observed output differs from the expected outcome, label them separately. Never imply a real run or production data.
- Few-shot: theory: "Agent báo đã tạo 10 câu, DB chỉ có 8. Grader kiểm outcome, không tin vào lời tự báo hoàn thành." Practical example: create 10 A2 Past Simple questions with a single correct answer each; collect trace, verify database count/schema and level/answer rubric; expected 10 valid, observed 8 including 2 off-level (hypothetical), mark fail; contrast grading the agent's success message alone.
- Preserve existing runnable exercises and production labs. If a topic has no separate lab, state that clearly instead of implying a graded challenge is a completed implementation. Link to the lab (when present) or the independent challenge.
- Validate every topic's six blocks, technical consistency, explicit safety/failure contrast and mobile reading layout. Keep the theory and case examples complementary, not text duplicates.

## Integrate theory and operation as one reading page

- Use one section named "Lý thuyết & vận hành" with semantic reading pages: page 1 definition + separate reasons + ordered mechanism + one full interactive Archify diagram; page 2 concept example + use/avoid + limits + misconceptions and links to self-check; page 3 terminology + deeper theory. Do not put all three on one scroll surface. Keep the former technical walkthrough, actual stages, branch/stop conditions, module diagram and trace accessible as expandable supplementary material on the same page. Never render a duplicate topic diagram or a separate Vận hành menu item.
- Explain every node with a substantive contract: **function** (what it does and which layer owns it), **input** (specific data, state or evidence), **output** (artifact, observable state or reason), **activation** (prerequisite, event, gate or branch). Preserve the graph's exact labels, identity and edges; don't fabricate AND/OR semantics, endpoints or permissions from a connection label. Use `node-contracts.json` keyed by asset ID and node ID.
- Few-shot — weak: "Controller: budget." Better: function: "Controller cập nhật evidence và counters, kiểm max iterations/no-progress." Input: "State, evidence, số lượt đã dùng, deadline và tiến độ." Output: "Cho phép lặp hoặc dừng với stop reason." Activation: "Kiểm tra sau observation hoặc khi evidence gate báo thiếu. Chỉ lặp khi còn budget và stop policy cho phép."
- Keep one semantic page visible at a time. Page Prev/Next stays strictly inside the selected menu section, disables at that section’s first/last page, and is omitted for single-page sections. Never auto-jump to an adjacent section. Keep Bài trước/Bài tiếp theo in a separate sticky topic navigation row visible throughout reading, plus a Mục lục bài control to return to the section menu. Show the local page count, preserve deep links, keyboard focus, reduced motion and mobile touch.
- Keep the short concept example and an independently collapsible walkthrough of the same practical case, linking to the full input, output, rationale and failure example. Do not author duplicate variants.
- Verify every diagram's node contract coverage and actual rendering. Test hover/click/tap, scrolling within long node explanations, dark/light and page versus lesson navigation.

## Semantic and Vietnamese-language gate

For learner-facing Vietnamese prose, read [vietnamese-technical-authoring](../vietnamese-technical-authoring/SKILL.md). Apply [semantic review](references/semantic-review.md) to changed content and record scoped review evidence. A clean known-pattern lint or a passing schema/UI suite is not a meaning/answer correctness judgment. Do not silently publish unresolved ambiguity or source conflicts.

## Publish gate (instruction + few-shot + validation)

1. Review all affected sections, including foundations, G1–G9, application modules, supplemental Anthropic, best practices, labs, glossary and deep-dive answers.
2. Verify each independent point is a separate semantic list item, sentence-initial capitalization is correct, punctuation is complete, and dependent connectives/pronouns are not orphaned. Keep question solutions closed by default.
3. Compare migrated source text and evidence to the previous revision. For formatting-only work the words, identifiers, code, sources, figures and claim scope must be unchanged (punctuation, line breaks and sentence-initial capitalization of ordinary prose may change).
4. Run the known-language-pattern scan and complete the scoped semantic-review rubric. Run `FE/tests/unit/ai-engineering-inline-technical.test.ts`, `ai-engineering-authoring.test.ts` and the handbook unit/E2E specs. Review desktop and phone renders including light/dark and tooltips.
5. For new/changed factual claims follow `FE/src/features/ai-engineering/source-review.md`. Formatting checks are not factual verification.

Do not claim live-model few-shot uplift unless comparable, independent evaluations have actually run.
