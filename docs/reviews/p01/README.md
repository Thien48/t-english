# P01: Instruction & context design trong Mock Project (T-English)

Mock Project: công cụ sửa lỗi bài viết tiếng Anh cho người học. Chạy trên máy cá nhân, dữ liệu trong bài này là dữ liệu giả.

## Prompt v1 nộp bài

File: [corrector.v3.xml](../../../FE/src/server/ai/prompts/corrector.v3.xml). Đây là prompt corrector đầu tiên của dự án cộng thêm lý do cho
các dòng output contract. Trong repo nó mang số version 3 vì version đã dùng thì bị khoá bằng hash. App vẫn mặc định v1, vì v3
chưa được so trên bộ eval.

| Đề bài yêu cầu | Ở đâu |
| --- | --- |
| Tách system prompt, chỉ dẫn, dữ liệu bằng thẻ XML | `<system>`: `<role>`, `<purpose>`, `<rules>`, `<output_contract>`; `<user>`: `<learner_profile>`, `<learner_text>`, `<task>` |
| Output contract (JSON schema) | `<output_contract>` và [writing-feedback.ts](../../../FE/src/server/ai/schemas/writing-feedback.ts); schema cũng được gửi khi gọi model |
| Lý do của từng ràng buộc | Các câu "Reason: …" và "because …" |
| Cho phép "unknown" khi thiếu dữ liệu | `{"status":"cannot_assess","reason":…}`; khi không rõ trình độ thì `level` là `unknown` |

Dữ liệu được escape `& < >` trước khi đưa vào thẻ ([renderer.ts](../../../FE/src/server/ai/prompts/renderer.ts)), nên bài viết không tự đóng thẻ được.

## 5 output mẫu và validator

- [samples.json](samples.json): 5 input giả và câu trả lời nguyên văn của `claude-sonnet-5-6` qua `claude -p` 2.1.112.
- [validator.log](validator.log): 5/5 hợp lệ và đúng trạng thái mong đợi (3 `ok`, 1 `no_errors`, 1 `cannot_assess`).
- Validator: [output-validator.ts](../../../FE/src/server/ai/guardrails/output-validator.ts), kiểm schema, quote phải có trong bài, không link hay thẻ.

Chạy lại, trong thư mục `FE/`:

```bash
npm ci
npm test -- tests/unit/ai-p01-samples.test.ts                        # kiểm lại output đã ghi, không gọi model
AI_P01_SAMPLES=1 npm test -- tests/unit/ai-p01-samples.test.ts       # 5 lượt gọi thật, ghi đè hai file trên
```

Giới hạn: mỗi input chạy một lần; 5 mẫu không đo được tỉ lệ đúng. Số đo trên bộ eval nằm trong `docs/decisions/0010`.
