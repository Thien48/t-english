# Spec và checklist: Tool Calling, MCP (G3) trong T-English

Cập nhật ngày 2026-12-24. Trạng thái chính thức và bằng chứng nằm ở `harness/feature_list.json`; file này là spec và bản tóm tắt
để theo dõi. **Sau mỗi feature hoàn thành, cập nhật mục 1, 2 và 3.** Nguồn DoD: trang DoD checklist, module G3 (7 mục bắt buộc).

## 1. Đang ở đâu

- Xong: spec; AI-009 (ba tool và MCP server) và AI-011 (đo chọn tool, 36/36), ngày 2026-12-24.
- Còn lại: **một lần chạy thật của AI-010** (vòng lặp tool). Code và test đã xong, feature đang `blocked` vì máy này không có API key.
- Lệnh chạy (gọi API có tính tiền, trần 0,20 USD): `cd FE && AI_LIVE_TOOL_LOOP=1 ANTHROPIC_API_KEY=... npm test -- tests/unit/ai-tool-loop-live.test.ts`.
- AI-010 và AI-011 đã commit trên `wip/ai-010`, chưa push. Review bảo mật của AI-009 là tự review, chưa có người hoặc agent độc lập.

## 2. Bảy mục DoD

| # | Mã | Yêu cầu (rút gọn) | Feature | Tình trạng | Bằng chứng (link) |
| --- | --- | --- | --- | --- | --- |
| 1 | T01 | Tool schema: tên, mô tả, input có kiểu, lỗi sửa được | AI-009 | Đạt (tự đánh giá) | [tool](../FE/src/server/ai/tools/study-tools.ts), [test](../FE/tests/unit/ai-study-tools.test.ts) |
| 2 | T02 | Cấu hình MCP server; giải thích host/client/server, transport, primitives | AI-009 | Đạt (tự đánh giá) | [.mcp.json](../.mcp.json), [server](../FE/scripts/study-mcp.mjs), [ADR 0011](decisions/0011-ai-009-study-mcp-server.md) |
| 3 | T03 | Threat model connector; demo từ chối lệnh trái phép | AI-009 | Đạt (tự đánh giá) | [threat model và lệnh bị từ chối](decisions/0011-ai-009-study-mcp-server.md) |
| 4 | | Đo độ chính xác chọn tool trên tập có nhãn | AI-011 | Đạt (tự đánh giá) | [báo cáo 36/36](reviews/ai-011-tool-selection.md), [bộ câu](../FE/src/server/ai/evals/tool-selection.jsonl) |
| 5 | AG 03 | `tool_result` đúng id, gộp kết quả song song, lỗi dùng `is_error` | AI-010 | Đạt trên provider giả, chờ chạy thật | [vòng lặp](../FE/src/server/ai/tool-loop.ts), [test](../FE/tests/unit/ai-tool-loop.test.ts) |
| 6 | AG 04, PE 11 | Một tool cho một ý định, phân trang, idempotency key khi ghi, chỉ tool cần thiết | AI-009 | Đạt (tự đánh giá) | [tool](../FE/src/server/ai/tools/study-tools.ts), [test](../FE/tests/unit/ai-study-tools.test.ts) |
| 7 | PE 11 | `tool_choice` auto hoặc none, kèm strict tool use | AI-010 | Đạt trên provider giả, chờ chạy thật | [vòng lặp](../FE/src/server/ai/tool-loop.ts), [test](../FE/tests/unit/ai-tool-loop.test.ts) |

## 3. Việc theo từng feature

### AI-009: ba tool và MCP server (mục 1, 2, 3, 6)

- [x] Ba tool trong `FE/src/server/ai/tools/`, không import database, `server-only` hay alias, để Node chạy trực tiếp được.
- [x] MCP server stdio và `.mcp.json`; chạy thử trong Claude Code.
- [x] Quyền ghi tắt mặc định; test từ chối `save_word`.
- [x] Threat model và giải thích MCP (ADR 0011).
- [x] Test, lint, typecheck, review bảo mật, bằng chứng; cập nhật checklist này.

### AI-010: vòng lặp tool (mục 5, 7)

- [x] Thêm `tools` và khối `tool_use`/`tool_result` vào hợp đồng provider; không làm đổi corrector.
- [x] Vòng lặp có giới hạn lượt và ngân sách; test bằng provider giả.
- [ ] Chạy thật một lần bằng API key (adapter `providers/anthropic-api.ts` đã có; `claude -p` không chạy được vòng lặp này).
- [x] Test, lint, typecheck, bằng chứng; cập nhật checklist này.

### AI-011: đo độ chính xác chọn tool (mục 4)

- [x] Ít nhất 30 câu có nhãn, gồm câu không cần tool và câu dễ nhầm giữa hai tool.
- [x] Chạy qua `claude -p` chỉ với MCP server này; báo tỉ lệ đúng và bảng nhầm lẫn trong `docs/reviews/`.
- [x] Bằng chứng; cập nhật checklist này.

## 4. Spec

### Ba tool

| Tool | Input | Kết quả | Dữ liệu |
| --- | --- | --- | --- |
| `find_word` | `query` (1-80 ký tự), `cefr?`, `cursor?`, `limit?` (mặc định 5, tối đa 10) | Từ, IPA, loại từ, nghĩa, ví dụ, `next_cursor` | `FE/src/features/word-sets/data/*.json` |
| `get_ipa_sound` | `symbol` (ví dụ `/iː/`) | Ký hiệu, từ mẫu, cách phát âm | `FE/src/features/ipa/lab-catalog.ts` |
| `save_word` | `word`, `idempotency_key` | `saved` hoặc `already_saved` | File JSON demo, đã gitignore |

- Mô tả tool nói rõ khi nào dùng và khi nào không. Input lạ bị từ chối (`additionalProperties: false`), kiểm bằng `zod`.
- Lỗi nói rõ cái gì sai và sửa thế nào, ví dụ: `Unknown symbol "/x/". Call get_ipa_sound with one of: /iː/, /ɪ/, ...`. Không trả stack trace hay đường dẫn.
- Cùng key và cùng từ trả lại kết quả cũ. Cùng key nhưng khác từ là lỗi.
- `save_word` chỉ nhận từ có trong dữ liệu, giới hạn số từ trong file, đường dẫn file không lấy từ input.

### MCP server

- `FE/scripts/study-mcp.mjs`, transport stdio, chỉ có primitive `tools`. Trang giải thích vẫn nói cả `resources`, `prompts` và Streamable HTTP.
- Không mạng, không database, không đọc secret. Log ra stderr, không ghi nội dung input.
- Mặc định chỉ đọc. Ghi cần `STUDY_MCP_ALLOW_WRITE=1` do người chạy đặt; model không tự bật được. Server kiểm lại khi gọi, không chỉ ẩn tool.

### Threat model phải trả lời

Ai gọi được server; lệnh ghi trái phép; input độc hại (quá dài, path traversal); prompt injection nằm trong kết quả tool; lộ dữ liệu
qua lỗi và log; rủi ro của gói phụ thuộc. Ghi rõ rủi ro còn lại: stdio không có xác thực, ai chạy được tiến trình thì gọi được tool.

### Vòng lặp (AI-010)

- `tool_choice` là `auto`, hoặc `none` ở lượt cuối để buộc trả lời. Tool khai báo `strict: true`; kiểm tài liệu API trước khi viết
  vì strict chỉ nhận một phần JSON Schema, giới hạn độ dài vẫn kiểm bằng `zod`.
- Mỗi `tool_use` có một `tool_result` cùng id, tất cả nằm trong một message kế tiếp. Lỗi đặt `is_error: true`.
- Tối đa 4 lượt gọi model. `max_tokens`, `refusal` và `schema_enforcement_failed` kết thúc có lỗi rõ ràng, không chạy tool.
- Lượt trả lời của model (gồm khối thinking) được gửi lại nguyên vẹn. Schema gửi đi bỏ `minLength`, `maxLength`, `pattern`, `minimum`, `maximum`.
- Chưa bật `fallbacks` khi model từ chối: model dự phòng tính giá khác mà sổ ngân sách tính theo model yêu cầu.

### Ngoài phạm vi

Route, giao diện, dữ liệu người học thật, MCP qua HTTP, OAuth.

### Đã cân nhắc và bỏ

Tự viết JSON-RPC (dễ lệch chuẩn); MCP qua HTTP (cần xác thực, rộng hơn yêu cầu); ghi vào database thật (thành việc STRICT có dữ liệu cá nhân).
