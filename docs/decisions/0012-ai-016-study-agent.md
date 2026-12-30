# 0012: Agent lập kế hoạch ôn tập (AI-016)

Ngày 2026-12-26. Chấp nhận (chủ dự án duyệt plan cùng ngày, `docs/plans/agent-g4/README.md`).

## Bối cảnh

G4 cần một agent có giới hạn chạy được thật. Máy dev không có API key. Adapter `claude -p` (ADR 0009) chỉ nhận một lượt người dùng và không trả `tool_use`.

## Quyết định

1. **Mức tự chủ L2.** Thang dùng trong dự án: L0 chỉ gợi trả lời; L1 đề xuất hành động, người làm; L2 tự đọc và tra, ghi thì người duyệt; L3 tự làm cả thao tác ghi, người xem lại sau; L4 chạy nền, không có người theo dõi. Agent này ở L2 với danh sách ôn. Bộ nhớ của chính agent không hỏi duyệt từng ghi chú, giới hạn theo người dùng và kích thước. Từ 2026-12-30, bước ghi nhớ phải nằm trong kế hoạch đã được duyệt (xem phần bổ sung).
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

## Bổ sung 2026-12-30: tách lập kế hoạch và thực thi, chặn chèn lệnh vào bộ nhớ

Theo góp ý của mentor cho checkpoint A04.

### Cấu hình runtime và danh sách tool

Mặc định chỉ đọc: tool không có tên trong [policy.ts](../../FE/src/server/ai/agent/policy.ts) thì bị từ chối, kể cả khi đã được cài.

| Tool | Quyền | Vì sao cần |
| --- | --- | --- |
| `find_word` | Đọc | Xác minh từ đúng trong danh sách từ, thay vì tin lời model |
| `get_ipa_sound` | Đọc | Lấy hướng dẫn phát âm có sẵn |
| `memory_read` | Đọc | Biết điểm yếu từ buổi trước; được gọi khi đang lập kế hoạch |
| `save_word` | Ghi | Chỉ chạy đúng từ của bước hiện tại, cần duyệt kế hoạch và duyệt từng từ |
| `memory_write` | Ghi | Chỉ chạy đúng khoá của bước hiện tại, cần duyệt kế hoạch và qua bộ chặn nội dung |

Trần mỗi lượt chạy: 12 lượt model, 8 bước, 2 lần lập lại kế hoạch, 300 giây, 0,20 USD mặc định. Mỗi tool đều có kịch bản đánh giá cần tới nó, nên không bỏ bớt được.

### Hai chế độ

| | Lập kế hoạch | Thực thi |
| --- | --- | --- |
| Khi nào | Chưa có kế hoạch, hoặc một bước đã hỏng | Kế hoạch đã được nhận. Model được đề nghị thêm bước theo kết quả tool, nhưng bước mới chỉ chạy sau khi được nhận theo cùng quy tắc |
| Tool | Chỉ `memory_read`, và chỉ trước kế hoạch đầu tiên | Tool của bước hiện tại |
| Ghi | Không | Chỉ mục tiêu đã duyệt |

Kế hoạch có bước ghi được đưa cho người xem toàn bộ (`approvePlan`) trước khi bất kỳ bước nào chạy. Kế hoạch chỉ đọc thì chạy luôn, vì không có gì để hoàn tác. Lập lại kế hoạch hoặc thêm bước mà có bước ghi mới thì hỏi lại; bước đã duyệt được giữ nguyên thì không hỏi lần hai. Người từ chối thì mọi kế hoạch có ghi sau đó bị từ chối, không hỏi thêm. Chỉ đúng giá trị `true` mới là đồng ý; lỗi hoặc trả lời quá hạn đều không phải.

### Chặn nội dung chèn lệnh vào bộ nhớ

Không hỏi duyệt từng ghi chú vì sẽ hỏi quá nhiều cho dữ liệu ít rủi ro. Thay vào đó có bốn lớp:

1. **Phạm vi:** chỉ ghi được khoá có trong kế hoạch đã duyệt.
2. **Lúc ghi:** [instruction-text.ts](../../FE/src/server/ai/guardrails/instruction-text.ts) từ chối khoá, nội dung hoặc nguồn có câu ra lệnh cho model (Anh, Việt, Tây Ban Nha), tên tool, thẻ, xuống dòng hoặc ký tự ẩn.
3. **Lúc đọc:** ghi chú nhiễm đã nằm trong file từ trước không được đưa cho model, chỉ báo số lượng `withheld`. File giữ nguyên để người kiểm tra.
4. **Hậu quả:** ghi chú luôn nằm trong `<study_data>`, và dù lọt qua bộ lọc cũng không tự ghi được gì, vì ghi vẫn cần kế hoạch được duyệt.

**Giới hạn:** lớp 2 là danh sách mẫu câu nên có thể sót cách viết lạ, và có thể chặn nhầm (model được yêu cầu viết lại). Người duyệt thấy khoá ghi nhớ, không thấy nội dung.

Đã loại: duyệt từng ghi chú (làm phiền, dễ bấm đồng ý theo thói quen); dùng thêm một model để phân loại (tốn tiền, và chính nó cũng có thể bị chèn lệnh).
