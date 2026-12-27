# AI-019: so sánh một lượt gọi với orchestrator

Ngày 2026-12-27. **Mới xong phần dev. Holdout chưa chạy**, vì B và C dùng evaluator, mà evaluator chưa được hiệu chỉnh bằng điểm của người chấm.

- **A**: một lượt gọi coach v5, trần 8 lỗi nới lên 16 cho bằng tổng của C.
- **B**: ba lượt A, evaluator chọn bản tốt nhất. Chưa chạy.
- **C**: orchestrator đầy đủ, cùng cấu hình với app.

## Kiểm tra độ khó

Quy tắc chốt trước: nếu A tìm được trên 90% lỗi thì soạn bài khó hơn, tối đa hai vòng. Vẫn trên 90% thì không so phần tìm lỗi nữa. Mỗi vòng chạy A 3 lần trên 4 bài dài 339–359 từ.

| Bộ bài | A tìm được | Ghi chú |
| --- | --- | --- |
| Ban đầu | 114/123 (92,7%) | Cả ba loại lỗi bị sót đều là chỗ cài chưa chắc sai |
| Soạn lại lần 1 | 130/140 (92,9%) | Không tính một câu trả lời sai định dạng; tính cả thì là 130/153 (85,0%) |
| Soạn lại lần 2 | 128/135 (94,8%) | Thêm lỗi đại từ không khớp giữa hai câu |

**Kết luận: dừng so phần tìm lỗi.** A chỉ còn khoảng 5 điểm phần trăm để cải thiện, nên C không thể hơn A 10 điểm như điều kiện đã chốt.

Từ sau lần soạn 1, A được gọi lại một lần khi trả sai định dạng, vì worker của C cũng được nhắc lại một lần. Ở bộ bài cuối, A không cần dùng tới lượt đó.

## A và C trên bộ bài cuối (dev)

| | A | C |
| --- | --- | --- |
| Số lượt chạy | 12 | 4 |
| Lỗi tìm được | 128/135 (94,8%) | 39/45 (86,7%) |
| Sửa thừa | 1 | 1 |
| Thời gian, trung vị | 17,4 giây | 17,3 giây |
| Lượt gọi mỗi bài | 1 | 7 |
| Token mỗi bài | 11.904 | 18.579 |
| Chi phí danh nghĩa mỗi bài | 0,033 USD | 0,072 USD |

Lượt chạy C trước khi sửa lỗi bên dưới tìm được 41/45. Đây là số liệu dev với rất ít lượt chạy, chỉ dùng để chỉnh, không dùng để kết luận C kém hơn A bao nhiêu.

## Lỗi tìm thấy khi chạy bài dài

Ở lần chạy C đầu tiên, 2/4 bài thiếu phần trình độ. Worker viết nhận xét dài 753–928 ký tự, code chỉ nhận 500, và prompt không nói giới hạn. Đã ghi giới hạn vào prompt của mọi worker và của bước sửa. Chạy lại: 4/4 bài đủ phần. Có test để giới hạn không bị quên.

## Giới hạn

- Bài viết và lỗi đều do AI soạn. Model xếp các bài từ B2 đến C2, cao hơn nhãn trình độ mình ghi, nên đây không phải bài của người học B1–B2 thật. Nhãn này không được dùng để chấm.
- Chưa đo bản nâng cấp nào hay hơn. Phần này cần chủ dự án chọn khi không biết bản nào của ai.
- Ở lần chạy C cuối, cả 4 bài dùng đúng 7 lượt gọi, nên không có vòng sửa nào. Lần chạy trước không ghi từng bước, nên không biết có vòng sửa hay không.

## Còn lại

1. Hiệu chỉnh evaluator bằng 40 mẫu.
2. Soạn 8 bài holdout, chạy A, B và C mỗi bài 2 lần.
3. Chủ dự án chọn 8 cặp bản nâng cấp A và C.

Dữ liệu: [ai-019-compare-dev.jsonl](ai-019-compare-dev.jsonl). Bài viết: `FE/src/server/ai/evals/orchestrator-texts.jsonl`.
