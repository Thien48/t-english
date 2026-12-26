# AI-019: nhật ký xây dựng và chạy thử

Ngày 2026-12-27 (giờ Việt Nam). Nhánh `wip/ai-019-engine`, code nền `2cb30c6`.

## Phân việc

Phiên Claude điều phối: khoá contract, viết brief, review, sửa lỗi và gộp nhánh. Codex (`gpt-6-sol`, effort high) viết code trong worktree riêng, tối đa hai phiên cùng lúc.

| Phần | Bắt đầu – kết thúc (UTC, 26/12) | Token | Lỗi tìm thấy khi review |
| --- | --- | --- | --- |
| Engine, vòng 1 | 17:06:44 – 17:18:31 | 116.059 | 11 mục, trả lại cho vòng 2 |
| FE | 17:06:44 – 17:16:49 | 108.946 | Vòng lặp "unsure", gửi lại sai mục tiêu, kết quả cũ còn sau khi xoá bài |
| BE | 17:16:57 – 17:23:42 | 83.084 | Trần chi phí tổng không cộng dồn giữa các lượt |
| Engine, vòng 2 | 17:19:30 – 17:27:55 | 104.316 | Bản dự phòng giấu phần từ vựng bị thiếu; ghi chú về từ không có trong bài |
| Evaluator | 17:24:51 – 17:30:00 | 65.879 | So level với bài tập thay vì bài viết; sửa lại phải chép cả bài; lỗi ở vòng sau làm mất bản tốt nhất |

Mọi lỗi trong bảng đã được sửa và có test.

## Chạy thử với Sonnet thật

Một bài viết tự soạn, trình độ A2, giải thích bằng tiếng Việt. Dữ liệu đầy đủ: [ai-019-live-runs.json](ai-019-live-runs.json).

| Lượt | Kết quả | Thời gian | Lượt gọi | Chi phí danh nghĩa |
| --- | --- | --- | --- | --- |
| Bình thường, lần đầu | `ok`, 7 lỗi | 11,5 giây | 6 | 0,064 USD |
| Bình thường, sau khi sửa phần từ vựng | `ok`, 7 lỗi | 12,4 giây | 6 | 0,043 USD |
| Worker level từ chối trả lời (lỗi giả lập) | `partial`, thiếu `level` | 9,7 giây | 6 | 0,035 USD |
| Worker level trả 529 (lỗi giả lập) | `partial`, thiếu `level` và `vocabulary` | 6,4 giây | 6 | 0,017 USD |

- Ở lượt 529, ba lỗi liên tiếp làm circuit breaker mở. Việc đang chờ (`vocabulary`) và bước chấm vì vậy không chạy. Đây là hành vi đã chọn trong kế hoạch, không phải lỗi.
- Lượt gọi bị giả lập lỗi không tới model. Số lượt gọi thật là 20 trên mức 450 đã duyệt.
- Lượt đầu cho thấy phần từ vựng lặp lại lỗi ngữ pháp (`go` → `went`). Đã sửa prompt và thêm bộ lọc trong code.

## Kiểm tra tự động

94 test của orchestrator và route, typecheck và ESLint đạt trên code đã commit cùng file này. Build đạt ở `2cb30c6`.

## Chưa kiểm tra

- Vòng sửa của evaluator với model thật: các lượt trên đều đạt hoặc dừng trước khi phải sửa.
- Gửi bài từ giao diện đã đăng nhập, Playwright, màn hình 375px, kiểm tra server với PostgreSQL.
- Độ khớp của evaluator với điểm người chấm (40 mẫu) và so sánh A/B/C.
- Tra từ bằng `find_word`: worker hỗ trợ, nhưng route chưa truyền công cụ này.
