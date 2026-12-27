# AI-019: đối chiếu evaluator với Codex

Ngày 2026-12-27. **Đây chưa phải hiệu chỉnh với người chấm.** Codex là AI, nên kết quả này không đáp ứng yêu cầu "30–50 human ratings" của AG12. Mục đó vẫn chờ điểm của chủ dự án.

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
