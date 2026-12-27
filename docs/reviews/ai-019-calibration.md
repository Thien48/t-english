# AI-019: hiệu chỉnh evaluator

Ngày 2026-12-27. Có hai bộ điểm để so: điểm nhập trên trang chấm và điểm của Codex.

## Điểm nhập trên trang chấm

**Người chấm:** một người có IELTS 8.5, không dùng AI. Đây là lời xác nhận của chủ dự án ngày 2026-12-27; phiên làm việc này không kiểm chứng được độc lập.

| So với evaluator | 16 mẫu chỉnh | 24 mẫu đo một lần | Cả 40 | Ngưỡng |
| --- | --- | --- | --- | --- |
| Khớp đạt/không đạt | 13/16 (81%) | 24/24 (100%) | 37/40 (92,5%) | từ 80% |
| Kappa | 0,63 | 1,0 | 0,85 | từ 0,6 |
| Cho đạt nhầm | 0 | 0 | 0 | tối đa 2 |

Số liệu đạt cả ba ngưỡng, nên vòng sửa của evaluator được giữ làm mặc định trong orchestrator. Hai điều người đọc nên biết:

- 40 mẫu được lưu trong 4 phút 13 giây, cách nhau khoảng 5 giây, theo đúng thứ tự. Chừng đó không đủ để đọc bài và góp ý, nên giờ lưu không phản ánh thời gian chấm. Chưa có bản ghi gốc hay giải thích về việc này.
- Bộ điểm khớp đáp án lỗi cài 40/40, và 115/160 điểm lẻ trùng với Codex (evaluator trùng với Codex 73/160).

Evaluator đã chấm trước khi có bộ điểm này, và prompt không đổi. Dữ liệu: `ai-019-owner-ratings.json`; tính lại bằng `cd FE && node scripts/evaluator-agreement.mjs`.

# Đối chiếu với Codex

Codex là AI, nên phần này không được tính là "human ratings" của AG12.

## Cách làm

- Codex (`gpt-6-sol`, effort high) chấm 40 mẫu trong hai phiên, mỗi phiên 20 mẫu, ở thư mục trống ngoài repo. Prompt có thang điểm như trang chấm và không nói mẫu nào có lỗi cài. Nhật ký cho thấy Codex không chạy lệnh nào.
- Evaluator (`claude-sonnet-5-6`) chấm 16 mẫu chỉnh trước. Kết quả đạt ngưỡng nên prompt giữ nguyên, rồi chấm 24 mẫu còn lại một lần.
- Đạt khi điểm có trọng số từ 4,0 và không tiêu chí nào dưới 3. Ngưỡng chốt trước: khớp từ 80%, kappa từ 0,6, cho đạt nhầm không quá 2.

## Kết quả đạt hoặc không đạt

| So sánh | 16 mẫu chỉnh | 24 mẫu đo một lần | Cả 40 |
| --- | --- | --- | --- |
| Evaluator với Codex | 13/16 (81%), kappa 0,63 | 24/24, kappa 1,0 | 37/40 |
| Codex với đáp án lỗi cài | 16/16 | 24/24 | 40/40 |
| Evaluator cho đạt nhầm | 0 | 0 | 0 |
| Evaluator đánh trượt nhầm | 3 | 0 | 3 |

Cả ba mẫu lệch là câu trả lời không có lỗi cài. Evaluator trừ điểm vì bản nâng cấp thêm hoặc làm mờ chi tiết. Codex cũng ghi nhận các chi tiết đó nhưng vẫn cho đạt. Vậy evaluator nghiêng về phía khắt khe: có thể tốn thêm một vòng sửa, nhưng chưa bỏ lọt mẫu xấu nào.

Độ lệch điểm trung bình trên 24 mẫu, theo thang 1–5: giải thích đúng 0,79; giữ ý 0,46; đúng một bậc 0,75; dễ hiểu 0,54.

## Giới hạn

- Codex khớp đáp án 40/40, nên các lỗi cài có lẽ khá lộ. Độ khớp cao ở đây không chứng minh evaluator bắt được lỗi tinh vi.
- Hai AI có thể cùng bỏ qua một vấn đề mà người học hoặc giáo viên thấy ngay.
- Mỗi mẫu chỉ được chấm một lần, nên chưa biết evaluator ổn định đến đâu.
- Điểm evaluator đã khoá. Nếu sau này đổi prompt thì 24 mẫu này không còn là bộ đo độc lập.

Chi phí: 40 lượt gọi Sonnet, 0,45 USD danh nghĩa; Codex khoảng 36.600 token không tính cache.

Hai file dưới đây lộ mẫu nào có lỗi cài. Ai định tự chấm thì đừng mở trước: `ai-019-codex-key-ratings.json`, `ai-019-evaluator-key-scores.jsonl`.
