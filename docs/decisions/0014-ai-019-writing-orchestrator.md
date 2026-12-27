# ADR 0014: Router và orchestrator cho góp ý bài viết (AI-019)

Ngày 2026-12-27. Trạng thái: đã xây xong, **chưa chốt phương án mặc định cho nhánh góp ý đầy đủ**. Còn chờ điểm của người chấm và phép đo holdout.

## Bối cảnh

Người học nộp bài ở màn Writing và cần một trong hai việc: chỉ sửa lỗi, hoặc góp ý đầy đủ (lỗi, trình độ, bản nâng cấp, từ vựng). Hai việc khác nhau về số phần, thời gian và chi phí.

## Quyết định 1: router ở ngoài, orchestrator-workers ở trong (O01)

| Mẫu | Khi nào hợp | Dùng ở đâu |
| --- | --- | --- |
| Routing | Các loại yêu cầu tách bạch, mỗi loại có một đường xử lý riêng | Chọn `correct`, `coach` hoặc `unsure` |
| Orchestrator-workers | Số việc con phụ thuộc vào đầu vào, nên phải lập kế hoạch lúc chạy | Bên trong nhánh `coach` |

**Vì sao `correct` không qua orchestrator.** Việc này chỉ cần một lượt gọi. Chia ra không thêm giá trị, chỉ thêm chi phí và điểm hỏng.

**Vì sao `coach` thử orchestrator.** Bài dài được chia thành nhiều phần để soát lỗi, nên số worker thay đổi theo bài. Bốn loại góp ý ít phụ thuộc nhau, và một phần hỏng vẫn trả được các phần còn lại.

**Router quyết định thế nào.** Bấm nút thì code chọn nhánh, không gọi model. Yêu cầu gõ tay được so từ khoá trước; không rõ mới hỏi model. Độ tin cậy dưới 0,7 thì hỏi lại người học. Đo trên 30 yêu cầu viết tay: đúng 30/30, 20 yêu cầu cần hỏi model ([dữ liệu](../reviews/ai-019-router.json)). Yêu cầu và nhãn đều do AI soạn, nên con số này không đại diện cho người học thật.

## Quyết định 2: ngân sách chung cho cả lượt chạy (O02, AG11)

| Trần | Giá trị | Khi chạm trần |
| --- | --- | --- |
| Lượt gọi model | 20 | Dừng gọi thêm |
| Thời gian | 2 phút cả lượt, 60 giây mỗi worker | Bỏ phần chưa xong và nêu tên |
| Token | 150.000 | Dừng gọi thêm |
| Chi phí | 0,50 USD | Dừng gọi thêm |
| Chạy song song | 3 worker, tối đa 5 việc, sâu một tầng | Việc sau phải chờ |
| Lượt của một worker | 3 | Phần đó được tính là hỏng |
| Retry | 4 cho cả lượt chạy | Không thử lại nữa |

Đã có kết quả dùng được thì trả `partial`. Chưa có gì thì trả lỗi có kiểu, và bài viết vẫn còn trên màn hình.

## Quyết định 3: khi worker hỏng

Phần hỏng được nêu tên trong `missing`. Phần soát lỗi hỏng không bao giờ được ghi thành "không có lỗi". Mọi worker trả sai định dạng thì lùi về một lượt gọi coach. Ba lỗi tạm thời liên tiếp làm circuit breaker mở và các việc đang chờ dừng lại.

## Quyết định 4: evaluator và vòng sửa (O03, AG12)

Evaluator có prompt riêng, không thấy kế hoạch hay lý lẽ của worker. Tối đa 3 lần chấm và 2 lần sửa, và luôn trả bản điểm cao nhất. Generator và evaluator dùng cùng model nên có thể chấm nương tay. Vì vậy vòng sửa chỉ là mặc định khi evaluator đạt ngưỡng so với 40 mẫu do người chấm.

## Kết quả đo tới nay

Trên 4 bài dev, orchestrator không tìm được nhiều lỗi hơn một lượt gọi, và tốn hơn ([báo cáo](../reviews/ai-019-compare.md)). Một lượt gọi đã tìm được 94,8% lỗi, nên mức hơn 10 điểm phần trăm đã chốt trước không thể đạt được trên bộ bài này.

Lý do hợp lý nhất là worker soát lỗi chỉ thấy nửa bài của mình, nên dễ sót lỗi phải đọc cả bài mới thấy. Chưa kiểm chứng riêng giả thuyết này.

## Việc còn phải quyết định

Theo quy tắc chốt trước, C không đủ điều kiện để thay A về chất lượng. Đề xuất: khi có người dùng thật, nhánh `coach` dùng một lượt gọi làm mặc định; orchestrator giữ lại cho việc học và demo. Chốt sau khi có phép đo holdout về bản nâng cấp.

## Phương án đã loại

| Phương án | Lý do |
| --- | --- |
| Chỉ dùng router | Đơn giản nhất và có thể là lựa chọn cuối, nhưng không trả được một phần khi một loại góp ý hỏng |
| Để model tự chia việc tuỳ ý | Khó giới hạn chi phí. Model chỉ được chọn trong danh mục cố định, code kiểm tra lại |
| Worker tự giao việc tiếp | Thêm tầng mà không có việc nào cần |
| Framework điều phối | Thêm dependency cho khoảng 800 dòng code đã có test |
