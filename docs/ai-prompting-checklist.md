# Checklist: Prompting (G1) trong T-English

Cập nhật ngày 2026-12-23, nhánh `wip/ai-001` (chặng 1 và việc đổi model đã commit, chưa push). Trạng thái chính thức và bằng chứng nằm ở
`harness/feature_list.json`; file này là bản tóm tắt để theo dõi.

## 1. Đang ở đâu

- Xong: AI-001 (nền gọi model), AI-005 (corrector sửa bài viết), AI-003 (gọi Claude qua `claude -p` trên máy).
- Đang làm: AI-006 (đóng hai mục DoD còn mở). Chặng 0 và chặng 1 xong.
- Việc tiếp theo: AI-006 chặng 2 (quét effort, đo schema trên tập eval).
- Chưa có: route và giao diện cho corrector; chưa push nên người chấm chưa có link bằng chứng.

Model của corrector: `claude-sonnet-5-6` (đổi từ `claude-haiku-5-5` ngày 2026-12-23). Số liệu eval và injection đã có là của
Haiku, cần đo lại trên Sonnet ở chặng 2.

Ba mục còn mở được xử lý ở:

| Mục | Xử lý ở |
|---|---|
| 7 (PE12, một phần) | Code xong ở chặng 1; đo ở chặng 2; review và bằng chứng ở chặng 3 |
| 9 (PE07/08, chưa đạt) | Quét effort ở chặng 2; bằng chứng ở chặng 3 |
| 2 (P02, một phần) | **Không thuộc AI-006.** Cần ca eval khó hơn và holdout mới, làm riêng |

## 2. Mười mục DoD

Đây là tự đánh giá, chưa phải kết quả chấm. Đường dẫn code tính từ `FE/src/server/ai/`.

| # | Yêu cầu (rút gọn) | Tình trạng | Ở đâu | Còn thiếu |
|---|---|---|---|---|
| 1 | P01: tách chỉ dẫn, ngữ cảnh, dữ liệu; hợp đồng đầu ra | Đạt | `prompts/corrector.v1.xml` | |
| 2 | P02: few-shot và chứng minh cải thiện trên holdout | Một phần | `prompts/corrector.v2.xml`, `evals/holdout.jsonl`, `docs/reviews/ai-005-prompt-eval-*.md` | v1 và v2 đều đạt trần, chưa thấy cải thiện; cần ca khó hơn và holdout mới |
| 3 | P03: ma trận injection, chỉ rõ cái gì do code chặn | Đạt | `evals/injection-matrix.md`, `FE/tests/unit/ai-injection-matrix.test.ts` | |
| 4 | Kiểm schema trước khi dùng kết quả | Đạt | `schemas/writing-feedback.ts`, `guardrails/output-validator.ts` | |
| 5 | Thứ tự từ ổn định đến thay đổi để cache được | Đạt | `prompts/corrector.v1.xml` | Cache đọc được trong lượt thăm dò hôm nay; chưa ghi thành bằng chứng |
| 6 | Người đọc, mục đích, độ dài, khi thiếu dữ liệu, lý do của ràng buộc | Đạt | `prompts/corrector.v1.xml` | Vài dòng trong hợp đồng đầu ra chưa kèm lý do |
| 7 | PE12: structured output, có lối thoát, vẫn kiểm bằng code | Một phần | `schemas/writing-feedback.ts`, `providers/claude-cli.ts`, `corrector.ts` | Đã ép schema lúc gọi; còn chạy eval, review bảo mật và ghi bằng chứng |
| 8 | Giảm bịa: trích dẫn trước, cho phép "không đủ căn cứ", đo tỉ lệ từ chối | Đạt | `guardrails/output-validator.ts`, `evals/metrics.ts` | |
| 9 | PE07/08: chọn độ sâu suy luận bằng quét effort | Chưa đạt | | AI-006 chặng 2. Còn mục này thì điểm G1 tối đa 69 |
| 10 | PE18: template có version, render chặt, log id/version/hash | Đạt | `prompts/registry.ts`, `prompts/renderer.ts`, `trace.ts` | |

## 3. Việc đã làm và file liên quan

### AI-001: nền gọi model (hoàn thành)

- [x] Hợp đồng provider, sổ ngân sách, công tắc tắt, thử lại có giới hạn: `provider.ts`, `budget.ts`, `config.ts`,
  `call.ts`, `retry.ts`, `trace.ts`; test `ai-foundation.test.ts`; provider giả `FE/tests/support/fake-provider.ts`.
- [x] Quyết định thiết kế: `docs/decisions/0008-ai-001-ai-foundation.md`.
- Commit: `dd52e28`, `a2524b7`.

### AI-005: corrector sửa bài viết (hoàn thành)

- [x] Schema đầu ra: `schemas/writing-feedback.ts`.
- [x] Kiểm đầu vào và đầu ra: `guardrails/input-validator.ts`, `output-validator.ts`, `characters.ts`, `links.ts`.
- [x] Prompt v1 (không ví dụ), v2 (năm ví dụ), renderer, registry: `prompts/`.
- [x] Ghép thành một hàm: `corrector.ts`.
- [x] Bộ eval (20 dev, 10 holdout, 10 injection), chấm điểm, chạy, so sánh: `evals/`.
- [x] Ma trận injection: `evals/injection-matrix.md`.
- [x] So sánh thật v1 và v2: hai báo cáo trong `docs/reviews/`. v1 vẫn là mặc định.
- Commit: `4d25bc6`, `54e1058`, `2bfdc86`, `6d07892`, `e5badf8`, `7be4887`, `547818c`.

### AI-003: gọi Claude trên máy (hoàn thành)

- [x] Adapter `claude -p` đã khoá công cụ: `providers/claude-cli.ts`.
- [x] Chặn việc CLI đọc file qua `@đường-dẫn`; bài kiểm tra file mồi: `FE/tests/unit/ai-claude-cli-live.test.ts`.
- [x] Lệnh so sánh chạy tay: `evals/compare.ts`, `FE/tests/unit/ai-eval-live.test.ts`.
- [x] Quyết định: `docs/decisions/0009-ai-003-claude-cli-provider.md`.
- Commit: `8ccae69`, `daf5157`, `146ac86`.

### AI-006: structured output và quét effort (đang làm)

- [x] Tạo feature trong `harness/feature_list.json`.
- [x] Chặng 0: thăm dò hai cờ của CLI (kết quả ở mục 4).
- [x] Chặng 1 (PE12): corrector gửi schema phẳng theo mặc định, adapter đọc `structured_output`, validator giữ nguyên.
  File: `provider.ts`, `call.ts` (giữ ngân sách cho 2 lượt), `providers/claude-cli.ts`, `schemas/writing-feedback.ts`,
  `corrector.ts`; test `ai-claude-cli.test.ts`, `ai-corrector.test.ts`; ADR 0009.
- [x] Chặng 1: adapter gửi được effort (`CLAUDE_CODE_ALWAYS_ENABLE_EFFORT=1` cùng `--effort`).
- [x] Chặng 1: bài file mồi đếm cả token cache (`ai-claude-cli-live.test.ts`); đã thử tắt bảo vệ thì nó fail.
- [ ] Chặng 2 (PE07/08): đo độ trễ, quét `low`/`medium`/`high` trên tập dev, chọn mức, viết ADR.
- [ ] Chặng 3: test, lint, typecheck, review bảo mật, chạy holdout một lần, ghi bằng chứng.

## 4. Kết quả chặng 0

CLI 2.1.112, `claude-haiku-5-5`, câu tự đặt. Bảy lượt gọi có tính phí, mỗi điều kiện một mẫu. Script thăm dò để ở thư mục
tạm, không nằm trong repo.

| Câu hỏi | Kết quả |
|---|---|
| `--effort` có được gửi đi không? | **Không**, nếu chỉ truyền cờ: body yêu cầu không có `output_config`. Thêm `CLAUDE_CODE_ALWAYS_ENABLE_EFFORT=1` thì có. Kiểm bằng server giả trên máy. |
| Effort có tác dụng không? | Có: `low` 328 token ra, 2,4 giây; `max` 1.772 token ra, 9,0 giây. |
| `--json-schema` hoạt động ra sao? | CLI thêm tool `StructuredOutput`, chạy 2 lượt, dữ liệu ở trường `structured_output`; trường `result` chỉ là lời nhắn. |
| Schema hiện tại có dùng được không? | **Không**: `oneOf` ở tầng ngoài bị API trả 400. Dạng phẳng thì được. |
| Tốn thêm bao nhiêu? | Một mẫu: khoảng 1.450 token ra so với 940-1.000, chi phí khoảng gấp đôi. |
| Khoá an toàn còn giữ không? | Với cả hai cờ: chỉ có tool `StructuredOutput`, không MCP, file mồi không bị đọc. |

Ba điều ảnh hưởng đến phần đã làm (điều thứ nhất đã sửa ở chặng 1):

- Bài file mồi chỉ kiểm `input_tokens < 1000`. Khi cache hoạt động, ô này luôn rất nhỏ (6 token trong lượt thử), nên phép
  đếm đó không còn phát hiện được file bị đính kèm; chỉ còn phép kiểm chuỗi mồi, vốn phụ thuộc lời model.
- Các lượt eval trước không gửi effort, nên chạy ở mức mặc định của model (theo tài liệu API là `medium`).
- Khi không đặt `MAX_THINKING_TOKENS=0`, CLI gửi `budget_tokens` kiểu cũ. Giữ biến này như adapter đang làm.

## Làm tiếp chặng 2

Công cụ cho chặng 2 **chưa được viết**: lệnh `ai-eval-live` chưa chọn được effort hay tắt schema, chưa đo độ trễ, và trần
0,50 USD của nó quá thấp cho Sonnet. Viết phần này không tốn lượt gọi model; sau đó mới chạy đo.

Máy chạy đo phải là macOS hoặc Linux (adapter từ chối Windows), có Claude CLI đúng bản 2.1.112 đã đăng nhập.

## 5. Việc mở khác

- Push nhánh để có link bằng chứng (cần bạn cho phép).
- Ca eval khó hơn và holdout mới cho P02.
- Bằng chứng VOCAB-023; làm VOCAB-024.
- Các mục mức Low của AI-003 (ghi trong evidence V2).
