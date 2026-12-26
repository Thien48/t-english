# AI-018: kiểm lại phát hiện ngoài 24 lỗi đã cài

Ngày 2026-12-26. Phân tích **làm sau khi đo**, không nằm trong ngưỡng đã chốt ở [plan](../../plans/multi-agent-g5/plan-review-code.md).

## Cách làm

- Codex (`gpt-6-sol`, high, chỉ đọc) đọc riêng ba gói holdout, được yêu cầu không mở lỗi đã cài và kết quả A, B, C. Đề bài: `codex-task-1..3.md`; đầu ra thô: `codex-holdout-1..3.txt`.
- Claude (phiên điều phối) đọc code để phân loại phát hiện thừa của A, B, C và của Codex. **Không mù:** lúc phân loại đã biết phát hiện nào của phương án nào. Codex không chấm A, B, C.
- Chạy thử bằng test tạm (đã xóa): cảnh báo MyMemory, giới hạn của `senses`, dấu ngoặc mở tiếng Nhật, `inflectionBase`, 12 trong 13 trường hợp của schema bài học. Các mục khác chỉ đọc code.

## Kết quả

| | A | B | C (thiếu một lượt) |
| --- | --- | --- | --- |
| Lỗi cài tìm được | 21/24 | 22/24 | 22/24 |
| Phát hiện thừa | 8 | 17 | 15 |
| - lỗi thật | 4 | 8 | 10 |
| - không phải lỗi, do thiết kế hoặc khó xảy ra | 3 | 7 | 4 |
| - trùng hoặc còn tùy cách nhìn | 1 | 2 | 1 |
| **Tổng lỗi thật** | **25** | **30** | **32** |
| Token so với A | 1x | 3,33x | 2,32x |

Codex: 16/24 lỗi cài; 30 phát hiện khác gồm 20 lỗi thật, 1 trùng, 9 không phải lỗi hoặc khó xảy ra.

## Phân loại phát hiện thừa của A, B, C

| Chỗ | A | B | C | Phân loại |
| --- | --- | --- | --- | --- |
| dictionary/service.ts:180, `senses` không tính vào giới hạn chung | x | x | x | Lỗi thật |
| translate/reading.ts:35, dấu 「 dính vào từ trước | x | x (hai lần, một tính trùng) | x | Lỗi thật |
| ai/call.ts:54, trace song song cộng chi phí của lượt khác | x | x | x | Lỗi thật |
| content/document-schemas.ts:174, đáp án ngoài số lựa chọn | x | x | x | Lỗi thật |
| vocabulary/learned-words.ts:35, giữ promise hỏng | | x | x | Lỗi thật |
| pronunciation/provider.ts:47, đọc hết phản hồi rồi mới xét giới hạn | | x | x | Lỗi thật, nhẹ |
| translate/service.ts:60, trừ hạn mức trước khi có lượt | | x | x | Lỗi thật, nhẹ |
| ai/agent/baseline.ts:50, id dài làm trùng khóa | | x | | Lỗi thật, nhẹ, chỉ ở code đo |
| dictionary/service.ts:64, `shoes` thành `sho` | | | x | Lỗi thật, nhẹ |
| anthropic-api.ts:12, lỗi mạng không được thử lại | | | x | Lỗi thật, nhẹ, chưa route nào dùng |
| anthropic-api.ts:42, bỏ `retry-after` | | | x | Lỗi thật, nhẹ, chưa route nào dùng |
| dictionary/service.ts:159, cache kết quả thiếu 15 phút | x | x | x | Tùy cách nhìn |
| content/read-api.ts:78, ghi chú có `by: "ai"` | x | x | x | Không phải lỗi: giao diện cần cả object để gắn nhãn AI |
| ai/budget.ts:67, giá ghi cache | x | x | x | Khó xảy ra: mỗi byte đã tính là một token |
| progress/streak.ts:55 | x | x | x | Khó xảy ra: múi giờ được kiểm khi lưu |
| progress/streak.ts:65 | | x | x | Như trên |
| ai/agent/loop.ts:81 và 247 | | x | | Khó xảy ra |
| ai/schemas/writing-feedback.ts:41 | | x | | Do thiết kế, có ghi trong code |

## Lỗi thật chỉ Codex tìm ra

- dictionary/service.ts:93 và 171: "MYMEMORY WARNING…" được hiện và cache như nghĩa của từ. `translate/service.ts` đã chặn việc này.
- dictionary/service.ts:142 (câu ví dụ quá 500 byte), pronunciation/handlers.ts:77 (tin thời lượng do client gửi), study-tools.ts:114 (hai tiến trình ghi đè nhau): nhẹ.
- content/document-schemas.ts: 12 kiểu bài sai khác vẫn được nhận. Đã đối chiếu 260 bài hiện có, không bài nào có đáp án, bằng chứng, mốc thời gian, biểu đồ, số từ, cấp độ hoặc ghi chú bị sai theo các kiểu này.

Đã sửa sau đó (2026-12-26): cảnh báo MyMemory, giới hạn của `senses`, 13 kiểu bài sai (chặn ở bước nhập bài, `content/source-rules.ts`) và promise hỏng của `learned-words.ts`. Các lỗi còn lại chưa sửa.

## Giới hạn

1. Ngưỡng chốt trước **không đạt**; bảng này là phân tích thêm sau khi đo.
2. Mới có 17/36 lượt, một vòng, C thiếu một lượt.
3. Người phân loại không mù với phương án.
4. C chỉ hơn B 2 lỗi, đều nhẹ, nên lợi ích có thể chủ yếu đến từ việc gọi nhiều lần, chưa chắc từ chia vai.
5. Hai lần đo trước (AI-017) không thấy chất lượng tăng.
