# AI-017: hai phiên song song (M01) và gộp kết quả (M03)

Người chịu trách nhiệm tích hợp: Claude (phiên điều phối). Ngày 2026-12-26.

## Hai phiên

| | Phiên A | Phiên B |
| --- | --- | --- |
| Việc | Chạy worker | Gộp kết quả và nhật ký |
| Worktree | `.claude/worktrees/ai-017-runner` | `.claude/worktrees/ai-017-reconcile` |
| Nhánh, commit | `wip/ai-017-runner`, `8e0ce85` | `wip/ai-017-reconcile`, `de0b4b4` |
| Agent | Codex `gpt-6-sol`, effort high | Codex `gpt-6-sol`, effort high |
| Bắt đầu (UTC) | 12:36:15 | 12:36:15 |
| Kết thúc (UTC) | 12:43:13 | 12:41:05 |
| Token | 71.549 | 48.105 |
| File | `brief.ts`, `worker.ts`, `supervisor.ts`, 2 file test | `reconcile.ts`, `decision-log.ts`, 2 file test |

Hai phiên chạy chồng nhau 4 phút 50 giây và không chung file nào. Kiểu dữ liệu chung `types.ts` được khoá ở commit `4e8cb66` trước khi bắt đầu; không phiên nào sửa nó.

## Quyết định khi gộp

| Loại | Phát hiện | Bằng chứng | Quyết định |
| --- | --- | --- | --- |
| Văn bản | Không có xung đột khi merge | `git merge` sạch cả hai nhánh | Giữ nguyên |
| Ngữ nghĩa | A không gửi trình độ đề cho worker `source`, còn B cần nhận định trình độ từ worker đó. Cả hai bên đều qua test riêng | `packetView` thiếu `level`, và test của A khẳng định điều đó | Theo hợp đồng `types.ts`: thêm `level`, sửa test |
| Ngữ nghĩa | A từ chối báo cáo đúng khi model điền mảng rỗng vào trường không dùng | Đọc `parseAction` và `validateReport`; lỗi cùng kiểu đã gặp ở agent G4 | Bỏ giá trị rỗng, và chỉ đưa cho mỗi worker schema của nó |
| Nội dung | Prompt không giải thích `key`, `level`... nghĩa là gì | Đọc `systemText` | Viết định nghĩa, dùng chung cho cả tổ và mốc một agent |

Bài học: hai phần đều xanh khi test riêng nhưng vẫn sai khi ghép. Người gộp phải đọc phần giao nhau, không chỉ nhìn kết quả test.
