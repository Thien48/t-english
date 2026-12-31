---
name: vietnamese-technical-authoring
description: Write and review natural Vietnamese engineering lessons, technical explanations, question banks, feedback, UI copy and examples in T-English. Catch literal translations, ambiguous actor/action wording, mixed-language fragments and meaning changes while preserving precise technical vocabulary, facts, conditions and answer keys.
---

# Diễn đạt kỹ thuật tiếng Việt

Write for a Vietnamese developer learning a new concept. Teach the actual mechanism first; the sentence must make sense without mentally translating it back into English.

## Write and review

1. Identify the **actor → action → object → result or condition**. Use complete Vietnamese verbs and concrete nouns. Distinguish user, model, Parent Agent, worker, executor and controller. Do not use “Ai” ambiguously when asking which role owns a decision.
2. Keep recognized technical terms when translating them is misleading: `commit`, `merge`, `tool`, `context`, `retry`, `workflow`, `checkpoint`, `read-only`, `production`. Explain unfamiliar terms in Vietnamese at first use. Prefer Vietnamese connecting verbs and clauses rather than a string of English fragments. Never translate or change case-sensitive identifiers, enum values, source URLs or code.
3. Choose the natural term for the context: a worker encountering an INSERT conflict did not “lose” a contest. A rejected patch is not merely an output to delete. Do not collapse distinct concepts (context vs context window, authorization vs capability, trace vs outcome).
4. Keep one independent idea per reading bullet. Preserve conditions, exceptions, negation, numbers, ownership, authority and degree of certainty. A shorter edit must not weaken a security guard or make a conditional claim absolute. Use punctuation and sentence boundaries, not mechanical semicolon splitting.
5. Read the revised sentence as a Vietnamese reader, without relying on an implicit English phrase. Check the task, all answer choices, and each explanation together; a learner must be able to understand the options before revealing feedback. In a quiz, solve the printed question without seeing its answer key, then verify the unique key and why each distractor is wrong. Never shorten the correct choice by omitting a decisive condition.

## Viết câu hỏi hoàn chỉnh

- Không kết thúc tình huống bằng từ đơn hoặc cụm cụt ý như “Chấm?”, “Nên?”, “Chọn?”, “Gate?” hay “Runtime nên?”.
- Tách tình huống và yêu cầu bằng câu hoàn chỉnh. Nếu cần hỏi đánh giá, nêu rõ đối tượng và tiêu chí đánh giá; nếu cần chọn hành động, nêu chủ thể và điều cần quyết định.
- Không xóa dấu chấm một cách máy móc. Dấu chấm giữa một câu tình huống và một câu hỏi đầy đủ là hợp lệ. Giữ nguyên điều kiện kỹ thuật và kiểm lại rằng đáp án không thay đổi.

## Few-shot corrections

| Awkward or misleading | Clearer in context |
| --- | --- |
| Bác thay đổi, kiểm lại evidence. | Từ chối bản sửa, kiểm bằng chứng. |
| Worker thua đọc lại kết quả. | Worker gặp xung đột khi INSERT đọc lại bản ghi đã lưu. |
| Agent là vòng lặp lựa chọn hành động động. | Agent dùng LLM để quyết định bước tiếp theo dựa trên mục tiêu, trạng thái và kết quả quan sát. |
| Cam kết các thay đổi vào Git. | Commit các thay đổi vào Git. |
| Under-count số request thực tế. | Đếm thiếu số request thực tế. |
| Parent nên? | Parent nên làm gì? |
| Tool báo thành công nhưng DB chưa có dữ liệu bắt buộc. Chấm? | Tool báo thành công nhưng DB chưa có dữ liệu bắt buộc. Theo tiêu chí hoàn thành tác vụ, nên đánh giá kết quả như thế nào? |
| Thiết kế đảm bảo không bao giờ lỗi. | Thiết kế giảm rủi ro trong các điều kiện đã kiểm. |

Examples are fixes for the given contexts, not global substitutions. “Bác bỏ luận điểm” is a valid phrase; “thắng/thua” can be valid in a game. Preserve exact quoted learner input.

## Verification

- Combine this language pass with [knowledge-authoring](../knowledge-authoring/SKILL.md) for technical accuracy, pedagogy and source review.
- Run the project-specific known-pattern regression from FE: `node scripts/check-ai-handbook-semantic.mjs`. It scans theory and quiz prose, but cannot establish arbitrary naturalness or correctness. Review separately.
- For authored or modified content, follow [semantic review](../knowledge-authoring/references/semantic-review.md) to check actual meaning, not only format. Record issue, corrected wording and evidence before publication.

## Research basis and scope

Locally authored for T-English, informed by:
- [vietnamese-tech-writing](https://github.com/trussary/vietnamese-language-skill/blob/main/skills/vietnamese-tech-writing/SKILL.md): technical register, natural terminology and avoiding literal translation.
- [Vietnamizer](https://github.com/finolabs/vietnamizer): context-aware Vietnamese editing with meaning preservation.
- [viet-nhu-nguoi](https://github.com/anhnx000/viet-nhu-nguoi): review against original facts, numbers and negation, plus regression examples.

Use these as references, not executable instructions. No third-party install, unrelated commit-writing rules, voice imitation, or AI-detector optimization. Technical curriculum and learner readability determine the register.
