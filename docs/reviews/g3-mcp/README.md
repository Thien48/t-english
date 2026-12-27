# G3: bằng chứng Tool & MCP

Chạy ngày 2026-12-27 trên máy cá nhân. Dữ liệu và token trong demo đều là giả.

## T01: Tool schemas

Ba tool ở [study-tools.ts](../../../FE/src/server/ai/tools/study-tools.ts): `find_word`, `get_ipa_sound`, `save_word`. Input được kiểm bằng `zod`, và tham số lạ bị từ chối.

| Lần gọi | `isError` | Trả về |
| --- | --- | --- |
| `find_word {"query":"improve","limit":1}` | `false` | Từ, IPA, trình độ, nghĩa, ví dụ |
| `find_word {"query":"improve","limit":99}` | `true` | `limit: Too big: expected number to be <=10.` |
| `get_ipa_sound {"symbol":"/x/"}` | `true` | Danh sách ký hiệu hợp lệ để gọi lại |

Log đầy đủ: [client-run.txt](client-run.txt).

## T02: MCP architecture

- Server: [study-mcp.mjs](../../../FE/scripts/study-mcp.mjs), khai báo trong [.mcp.json](../../../.mcp.json).
- Hai client đã gọi được server: script [study-mcp-demo.mjs](../../../FE/scripts/study-mcp-demo.mjs) và Claude Code 2.1.352 ([host-run.txt](host-run.txt)).
- **Vì sao chọn stdio:** server chỉ phục vụ một người trên một máy, nên host chạy nó như tiến trình con, không cần mở cổng mạng hay xác thực. Streamable HTTP hợp khi server chạy riêng cho nhiều client, và khi đó cần xác thực và kiểm tra `Origin`.
- Giải thích host, client, server và tools, resources, prompts: [ADR 0011](../../decisions/0011-ai-009-study-mcp-server.md).

## T03: MCP permissions

Cấu hình: [permissions.json](permissions.json).

| Quyền | Áp dụng cho | Kết quả khi chạy |
| --- | --- | --- |
| allow | `find_word`, `get_ipa_sound` (chỉ đọc) | `find_word` chạy ngay |
| ask | `save_word` (ghi file) | Host chặn vì chưa được người dùng cho phép; có trong `permission_denials` |
| deny | Bash, Edit, Write, NotebookEdit, WebFetch, WebSearch | Bash không xuất hiện trong danh sách tool của model |

Server có thêm một lớp riêng: ghi bị tắt mặc định. Gọi thẳng `save_word` vẫn bị từ chối, và model không tự bật được bằng tham số `allowWrite`.

**Token:** đặt một token giả vào biến môi trường của tiến trình rồi tìm trong lời gọi, kết quả và log. Không thấy ở cả hai lần chạy.

## Giới hạn

- File quyền này dùng cho demo và phải truyền bằng `--settings`. Nó chưa phải cài đặt mặc định của repo.
- Host chạy ở chế độ không tương tác, nên "ask" thành từ chối. Chưa ghi lại lần người dùng bấm đồng ý.
- Kiểm tra token chỉ tìm đúng chuỗi token giả, không chứng minh mọi loại secret đều an toàn.

## Chạy lại

```
node FE/scripts/study-mcp-demo.mjs
claude -p "..." --strict-mcp-config --mcp-config .mcp.json --settings docs/reviews/g3-mcp/permissions.json --setting-sources ""
```
