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
| Giao diện, thiết kế lại | 03:46:46 – 03:56:10 (27/12) | 104.588 | Dấu lỗi dài tràn khỏi khung ở chữ L (test trình duyệt bắt được); nhãn lặp lại |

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

## Gửi bài thật từ giao diện

Chủ dự án đăng nhập bằng Google trên app chạy ở máy cá nhân (database V26). Bài viết là bài tự soạn cho đề "Email: a late delivery", có 6 lỗi cài sẵn.

- Cả 6 lỗi được đánh dấu đúng chỗ, không báo sai chữ nào đúng. Có đủ trình độ (A2), bản nâng cấp (B1) và 3 gợi ý từ vựng.
- "Sửa vào bài" thay đúng một chỗ; các dấu phía sau dời đúng theo.
- Sửa tay bản nháp thì hiện báo "góp ý dành cho bản nháp cũ" và khoá nút sửa.
- Tìm thấy và đã sửa: nút "Sửa tiếp" dính vào khung bài, hai nút trong thẻ lệch nhau.

Lượt này không ghi số lượt gọi, vì route chưa nối tracer. Theo các lượt ở trên thì khoảng 6.

## Kiểm tra tự động

- 94 test của orchestrator và route, 47 test của giao diện và route Writing, typecheck và ESLint đạt.
- Playwright `writing-feedback` và `writing-exam`, desktop và mobile, một worker, chạy lại sau khi thiết kế lại giao diện: 25 đạt, 3 bỏ qua theo điều kiện có sẵn của spec. Có 375px, chữ L, nền sáng và tối, axe WCAG 2.1 AA.
- Axe tìm ra nhãn của dấu lỗi không khớp chữ nhìn thấy (WCAG 2.5.3). Đã sửa.

## Đo thêm trong ngày 27/12

- Router: 30/30 yêu cầu đúng nhánh, 20 lượt gọi, 0,10 USD ([dữ liệu](ai-019-router.json)).
- Kiểm tra độ khó và chạy thử trên bài dài: 97 lượt gọi cho A và C, 1,97 USD ([báo cáo](ai-019-compare.md)), cộng 12 lượt để tìm lỗi của worker trình độ.
- Evaluator chấm 40 mẫu: 40 lượt gọi, 0,45 USD ([đối chiếu với Codex](ai-019-calibration.md)).
- Vòng sửa với model thật trên 3 câu trả lời yếu: cả 3 đạt sau một lần sửa, 9 lượt gọi, 0,11 USD ([dữ liệu](ai-019-revision-runs.json)).
- Tổng tới nay khoảng 210 trên 450 lượt gọi đã duyệt. Vài lượt gửi từ giao diện không được ghi nên đây là ước tính.
- Bài dài làm worker trình độ hỏng 2/4 lần vì nhận xét vượt giới hạn mà prompt không nói. Đã sửa cho mọi worker, có test.

## Chưa kiểm tra

- Kiểm tra server với PostgreSQL dùng một lần, toàn bộ bộ test unit và Playwright tablet.
- Độ khớp của evaluator với điểm người chấm (40 mẫu) và so sánh A/B/C.
- Tra từ bằng `find_word`: worker hỗ trợ, nhưng route chưa truyền công cụ này.
