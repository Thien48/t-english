# 0012: Agent lập kế hoạch ôn tập (AI-016)

Ngày 2026-12-26. Chấp nhận (chủ dự án duyệt plan cùng ngày, `docs/plans/agent-g4/README.md`).

## Bối cảnh

G4 cần một agent có giới hạn chạy được thật. Máy dev không có API key. Adapter `claude -p` (ADR 0009) chỉ nhận một lượt người dùng và không trả `tool_use`.

## Quyết định

1. **Mức tự chủ L2.** Thang dùng trong dự án: L0 chỉ gợi trả lời; L1 đề xuất hành động, người làm; L2 tự đọc và tra, ghi thì người duyệt; L3 tự làm cả thao tác ghi, người xem lại sau; L4 chạy nền, không có người theo dõi. Agent này ở L2 với danh sách ôn. Bộ nhớ của chính agent được ghi không cần duyệt, giới hạn theo người dùng và kích thước.
2. **Agent thay vì workflow cố định:** số lượt tra và cách xử lý khi không tìm thấy từ phụ thuộc vào dữ liệu. Với bài toán nhỏ này khác biệt có thể không lớn; AI-016 đo bằng cách so với một workflow cố định. **Cập nhật 2026-12-29:** bộ đề đầu cho thấy workflow làm ngang (10/10). Sau khi cho agent thêm bước theo kết quả tool và đo trên yêu cầu tự do, agent đạt pass^3 9/10, workflow có một lượt model 6/10. Chỉ dùng agent khi bước tiếp theo phụ thuộc vào kết quả tool; việc đã rõ từ đầu thì workflow rẻ hơn khoảng 7 lần. Số đo và giới hạn: `docs/plans/agent-g4/danh-gia.md` mục 7.
3. **Vòng lặp tự viết, mỗi lượt một hành động JSON.** Trạng thái nằm trong checkpoint và được gói lại thành một prompt mỗi lượt. Code kiểm tra hành động, chạy tool và quyết định khi nào dừng.
4. **Hoàn thành do code quyết định** qua `done_when` trên kết quả tool đã ghi, không theo lời model.
5. **Chỉ chạy trên máy dev:** không route, database, giao diện hay dependency mới.

## Đã cân nhắc và loại

- Framework agent (LangGraph, Claude Agent SDK): thêm dependency và che mất phần cần học, cần giải thích ở G8.
- Dùng `tool-loop.ts` (AI-010): cần `tool_use` gốc của API, không chạy thật được ở máy này.
- Để `claude -p` tự chạy vòng lặp qua MCP: trần, checkpoint và cổng hoàn thành sẽ không nằm trong code của mình.

## Hệ quả và giới hạn

- Không tận dụng tool use gốc và prompt cache theo lượt; chỉ giữ phần system không đổi.
- Model tự chọn `done_when`; code chỉ đảm bảo mỗi lỗi có ít nhất một bước cần kết quả tool, không đảm bảo bước đó liên quan hay hữu ích về mặt dạy học.
- Một tiến trình sở hữu một lượt chạy; không có khoá chống hai tiến trình cùng `resume`.
- Hook `.claude/hooks/guard.mjs` bắt tool sửa file, lệnh shell ghi vào migration cũ, và `git commit` / `git push`. Nó đọc chữ của lệnh, nên đường dẫn trong biến hoặc script vẫn lọt; `harness/verify.mjs` so SHA-256 để phát hiện (cập nhật 2026-12-29).
- Adapter CLI: từ 2.1.352, câu trả lời có cấu trúc báo `stop_reason: tool_use`; adapter đổi thành `end_turn` khi có đủ `structured_output`.
