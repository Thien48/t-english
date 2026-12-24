# 0011 — AI-009: study tools và MCP server chạy local

Ngày 2026-12-24. Trạng thái: chấp nhận cho việc luyện tập trên máy.

## Quyết định

Ba tool (`find_word`, `get_ipa_sound`, `save_word`) nằm trong `FE/src/server/ai/tools/study-tools.ts`. Server MCP
`FE/scripts/study-mcp.mjs` đưa chúng ra qua stdio, khai báo trong `.mcp.json` ở gốc repo. AI-010 dùng lại cùng định nghĩa tool.

File tool không có `server-only` và không dùng alias `@/`, vì Node chạy nó trực tiếp. Nó không chạm database, mạng hay secret,
và app Next không import nó. Đây là ngoại lệ có chủ ý so với quy tắc trong `FE/AGENTS.md`.

Đã bỏ: tự viết JSON-RPC (dễ lệch chuẩn); MCP qua HTTP (cần xác thực); ghi vào database thật (dữ liệu cá nhân, ngoài phạm vi).

## MCP giải thích ngắn

| Vai | Là gì | Ở repo này |
| --- | --- | --- |
| Host | Ứng dụng chứa model, quyết định kết nối server nào và xin người dùng cho phép tool | Claude Code |
| Client | Thành phần trong host, mỗi client giữ một kết nối tới một server | Client Claude Code tạo cho `t-english-study` |
| Server | Chương trình cung cấp tool, dữ liệu, mẫu prompt | `study-mcp.mjs` |

Thông điệp là JSON-RPC 2.0. Kết nối bắt đầu bằng `initialize` (hai bên khai báo khả năng), sau đó `tools/list` và `tools/call`.

**Transport.** `stdio`: host chạy server như tiến trình con, trao đổi qua stdin/stdout, hợp cho công cụ local; stdout chỉ dành cho
giao thức nên log ra stderr. `Streamable HTTP`: server chạy độc lập, nhiều client, cần xác thực (OAuth 2.1, token gắn audience,
không chuyển tiếp token) và kiểm tra `Origin`. Repo chỉ dùng stdio.

**Primitives của server.** `tools`: hành động model tự chọn gọi. `resources`: dữ liệu ứng dụng chọn đưa vào ngữ cảnh.
`prompts`: mẫu người dùng chủ động chọn. Server này chỉ khai báo `tools`. Phía client còn có `roots`, `sampling`, `elicitation`,
server này không dùng.

## Threat model

Ranh giới tin cậy: tham số tool do model sinh ra, có thể bị nội dung khác trong hội thoại lái đi (prompt injection). Người chạy
server và biến môi trường là tin cậy.

| Mối đe doạ | Kiểm soát | Kiểm chứng |
| --- | --- | --- |
| Model ghi khi người dùng không muốn | Ghi tắt mặc định; server kiểm lại mỗi lần gọi; host còn hỏi quyền | test "refused while writing is off", "denies writing by default"; chạy thật V2 |
| Model tự bật quyền ghi qua tham số | Schema strict, từ chối tham số lạ; quyền chỉ đọc từ môi trường lúc khởi động | test "cannot be turned on by an argument" |
| Ghi ra ngoài file demo (path traversal) | Đường dẫn không lấy từ input; chỉ lưu từ có trong danh sách | test "unknown word" |
| Input quá lớn hoặc sai kiểu | `zod` giới hạn độ dài, kiểu, số dòng mỗi trang | test "says how to fix" |
| Làm phình file | Tối đa 200 từ và 500 key | test "full list" |
| Gọi lặp tạo bản ghi trùng | Idempotency key; key dùng cho từ khác bị từ chối | test "saves once" |
| Tên tool lạ, kể cả `__proto__` | `Object.hasOwn`; key lưu trong `Map` | test "unknown tool" |
| File lưu hỏng bị ghi đè | Đọc bằng schema, hỏng thì từ chối; ghi qua file tạm rồi đổi tên | test "damaged file" |
| Lộ đường dẫn, stack trace | Lỗi là câu cố định; log chỉ có tên tool và ok/error | test "does not leak its path" |
| Kết quả tool chứa chỉ dẫn độc | Dữ liệu chỉ lấy từ file trong repo, đã qua git review | không có test |

Lệnh bị từ chối (demo, Claude Code 2.1.112, `claude-sonnet-5-6`, 2026-12-24):

```text
save_word {"word":"improve","idempotency_key":"save-improve-20261224-a1"}
is_error: true
Saving is turned off. Only the user can turn it on by starting the server with STUDY_MCP_ALLOW_WRITE=1. Do not retry.
```

## Rủi ro còn lại

- Stdio không có xác thực: ai chạy được tiến trình thì gọi được mọi tool và tự đặt được biến môi trường.
- Công tắc ghi chỉ chặn đường đi qua MCP. Agent có shell hoặc quyền sửa file có thể sửa `.mcp.json` hay ghi thẳng file.
- Hai server chạy cùng lúc trên một file có thể mất một lần ghi.
- Sau 500 key, key cũ nhất bị quên; dùng lại nó được coi là lần lưu mới.
- SDK không giới hạn kích thước một thông điệp stdio.
- SDK kéo theo nhiều gói (cả phần HTTP không dùng). Nó là devDependency, không vào bản build của app.

## Dùng

Mở Claude Code ở gốc repo và chấp thuận server `t-english-study`. Muốn cho ghi: `STUDY_MCP_ALLOW_WRITE=1 claude`. Từ đã lưu nằm
ở `FE/.study-mcp/saved-words.json` (không commit). Cần Node 22.18 trở lên.
