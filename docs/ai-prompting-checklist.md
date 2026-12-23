# Checklist: Prompting (G1) trong T-English

Cập nhật ngày 2026-12-23, nhánh `wip/ai-001` (chặng 1, việc đổi model và công cụ đo đã commit và push). Trạng thái chính thức và bằng chứng nằm ở
`harness/feature_list.json`; file này là bản tóm tắt để theo dõi.

## 1. Đang ở đâu

- Xong: AI-001 (nền gọi model), AI-005 (corrector sửa bài viết), AI-003 (gọi Claude qua `claude -p` trên máy).
- Đã xong: AI-006 (đóng hai mục DoD còn mở). Cả ba chặng xong ngày 2026-12-23.
- Việc tiếp theo: ca eval khó hơn và holdout mới cho P02 (mục 5).
- Chưa có: route và giao diện cho corrector; nhánh đã push, nhưng bằng chứng của AI-006 chưa có.

Model của corrector: `claude-sonnet-5-6` (đổi từ `claude-haiku-5-5` ngày 2026-12-23). Số liệu eval và injection đã có là của
Haiku. Số đo trên Sonnet ở chặng 2: `docs/decisions/0010-ai-006-effort-and-schema.md` (effort `low`, giữ schema).

Ba mục còn mở được xử lý ở:

| Mục                   | Xử lý ở                                                               |
| --------------------- | --------------------------------------------------------------------- |
| 7 (PE12, một phần)    | Code xong ở chặng 1; đo ở chặng 2; review và bằng chứng ở chặng 3     |
| 9 (PE07/08, chưa đạt) | Quét effort ở chặng 2; bằng chứng ở chặng 3                           |
| 2 (P02, một phần)     | **Không thuộc AI-006.** Cần ca eval khó hơn và holdout mới, làm riêng |

## 2. Mười mục DoD

Đây là tự đánh giá, chưa phải kết quả chấm. Đường dẫn code tính từ `FE/src/server/ai/`.

| #   | Yêu cầu (rút gọn)                                                       | Tình trạng | Ở đâu                                                                                     | Còn thiếu                                                                 |
| --- | ----------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 1   | P01: tách chỉ dẫn, ngữ cảnh, dữ liệu; hợp đồng đầu ra                   | Đạt        | `prompts/corrector.v1.xml`                                                                |                                                                           |
| 2   | P02: few-shot và chứng minh cải thiện trên holdout                      | Một phần   | `prompts/corrector.v2.xml`, `evals/holdout.jsonl`, `docs/reviews/ai-005-prompt-eval-*.md` | v1 và v2 đều đạt trần, chưa thấy cải thiện; cần ca khó hơn và holdout mới |
| 3   | P03: ma trận injection, chỉ rõ cái gì do code chặn                      | Đạt        | `evals/injection-matrix.md`, `FE/tests/unit/ai-injection-matrix.test.ts`                  |                                                                           |
| 4   | Kiểm schema trước khi dùng kết quả                                      | Đạt        | `schemas/writing-feedback.ts`, `guardrails/output-validator.ts`                           |                                                                           |
| 5   | Thứ tự từ ổn định đến thay đổi để cache được                            | Đạt        | `prompts/corrector.v1.xml`                                                                | Cache đọc được trong lượt thăm dò hôm nay; chưa ghi thành bằng chứng      |
| 6   | Người đọc, mục đích, độ dài, khi thiếu dữ liệu, lý do của ràng buộc     | Đạt        | `prompts/corrector.v1.xml`                                                                | Vài dòng trong hợp đồng đầu ra chưa kèm lý do                             |
| 7   | PE12: structured output, có lối thoát, vẫn kiểm bằng code               | Một phần   | `schemas/writing-feedback.ts`, `providers/claude-cli.ts`, `corrector.ts`                  | Đã ép schema lúc gọi; còn chạy eval, review bảo mật và ghi bằng chứng     |
| 8   | Giảm bịa: trích dẫn trước, cho phép "không đủ căn cứ", đo tỉ lệ từ chối | Đạt        | `guardrails/output-validator.ts`, `evals/metrics.ts`                                      |                                                                           |
| 9   | PE07/08: chọn độ sâu suy luận bằng quét effort                          | Chưa đạt   |                                                                                           | AI-006 chặng 2. Còn mục này thì điểm G1 tối đa 69                         |
| 10  | PE18: template có version, render chặt, log id/version/hash             | Đạt        | `prompts/registry.ts`, `prompts/renderer.ts`, `trace.ts`                                  |                                                                           |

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
- [x] Chặng 2: công cụ đo (độ trễ, token ra, chọn effort và có/không schema): `evals/compare.ts`, `runner.ts`, `metrics.ts`,
      `FE/tests/unit/ai-eval-live.test.ts`.
- [x] Chặng 2 (PE07/08): quét `low`/`medium`/`high` trên tập dev, chọn `low`, chạy holdout một lần, ADR 0010.
- [x] Chặng 3: test, lint, typecheck, review bảo mật, ghi bằng chứng.

## 4. Kết quả chặng 0

CLI 2.1.112, `claude-haiku-5-5`, câu tự đặt. Bảy lượt gọi có tính phí, mỗi điều kiện một mẫu. Script thăm dò để ở thư mục
tạm, không nằm trong repo.

| Câu hỏi                             | Kết quả                                                                                                                                               |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--effort` có được gửi đi không?    | **Không**, nếu chỉ truyền cờ: body yêu cầu không có `output_config`. Thêm `CLAUDE_CODE_ALWAYS_ENABLE_EFFORT=1` thì có. Kiểm bằng server giả trên máy. |
| Effort có tác dụng không?           | Có: `low` 328 token ra, 2,4 giây; `max` 1.772 token ra, 9,0 giây.                                                                                     |
| `--json-schema` hoạt động ra sao?   | CLI thêm tool `StructuredOutput`, chạy 2 lượt, dữ liệu ở trường `structured_output`; trường `result` chỉ là lời nhắn.                                 |
| Schema hiện tại có dùng được không? | **Không**: `oneOf` ở tầng ngoài bị API trả 400. Dạng phẳng thì được.                                                                                  |
| Tốn thêm bao nhiêu?                 | Một mẫu: khoảng 1.450 token ra so với 940-1.000, chi phí khoảng gấp đôi.                                                                              |
| Khoá an toàn còn giữ không?         | Với cả hai cờ: chỉ có tool `StructuredOutput`, không MCP, file mồi không bị đọc.                                                                      |

Ba điều ảnh hưởng đến phần đã làm (điều thứ nhất đã sửa ở chặng 1):

- Bài file mồi chỉ kiểm `input_tokens < 1000`. Khi cache hoạt động, ô này luôn rất nhỏ (6 token trong lượt thử), nên phép
  đếm đó không còn phát hiện được file bị đính kèm; chỉ còn phép kiểm chuỗi mồi, vốn phụ thuộc lời model.
- Các lượt eval trước không gửi effort, nên chạy ở mức mặc định của model (theo tài liệu API là `medium`).
- Khi không đặt `MAX_THINKING_TOKENS=0`, CLI gửi `budget_tokens` kiểu cũ. Giữ biến này như adapter đang làm.

## Chạy chặng 2

**Đã chạy ngày 2026-12-23** trong container Linux trên máy Windows. Các lệnh dưới đây để chạy lại khi cần.

Chuẩn bị (máy macOS hoặc Linux; adapter từ chối Windows):

```bash
git fetch origin && git switch wip/ai-001 && git pull
cd FE && npm ci
claude --version   # phải là 2.1.112; khác thì: npm i -g @anthropic-ai/claude-code@2.1.112
claude             # đăng nhập nếu chưa, rồi thoát
```

Chạy lần lượt, trong thư mục `FE/`:

```bash
# 1. Kiểm tra an toàn: 3 lượt gọi thật. Phải pass 4/4 thì mới chạy tiếp.
AI_LIVE_CANARY=1 npm test -- tests/unit/ai-claude-cli-live.test.ts

# 2. Xem kế hoạch, không gọi model.
AI_LIVE_EVAL=plan AI_EVAL_VARIANTS=low,medium,high,medium:plain npm test -- tests/unit/ai-eval-live.test.ts --silent=false

# 3. Quét trên tập dev: tối đa 112 lượt gọi Sonnet.
AI_LIVE_EVAL=1 AI_EVAL_VARIANTS=low,medium,high,medium:plain npm test -- tests/unit/ai-eval-live.test.ts --silent=false

# 4. Sau khi chọn mức (ví dụ medium): holdout một lần, tối đa 38 lượt.
AI_LIVE_EVAL=1 AI_EVAL_SPLIT=holdout AI_EVAL_VARIANTS=medium npm test -- tests/unit/ai-eval-live.test.ts --silent=false
```

Báo cáo nằm ở `docs/reviews/ai-006-effort-sweep-*.md`, được ghi lại sau mỗi cấu hình. Đầu file có bảng so sánh.

Đọc kết quả:

- `unscored` lớn hơn 0 nghĩa là có lượt không nhận được câu trả lời: không so sánh cấu hình đó.
- `invalid reasons` có `unexpected_stop` nghĩa là câu trả lời bị cắt ở trần token. Chạy lại mức đó với
  `AI_EVAL_MAX_OUTPUT=8192` để tách chuyện chất lượng khỏi chuyện hết token.
- Trần chi phí danh nghĩa mặc định là 5 USD (`AI_EVAL_CAP_USD`, tối đa 10). Tiền thật là hạn mức gói Claude của bạn.

Sau đó: viết ADR 0010 (mức đã chọn và lý do, vì sao không dùng thẻ `<thinking>`), review bảo mật, ghi bằng chứng.

## 5. Việc mở khác

- Ca eval khó hơn và holdout mới cho P02.
- Bằng chứng VOCAB-023; làm VOCAB-024.
- Các mục mức Low của AI-003 (ghi trong evidence V2).
