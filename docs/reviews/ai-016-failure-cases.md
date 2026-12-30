# A08: mỗi loại lỗi là một ca đánh giá

Cập nhật 2026-12-30. Nguồn lỗi là sáu file trace của các lượt chạy thật: [lượt 1](ai-016-runs-v1.jsonl), [lượt 2](ai-016-runs.jsonl), [đo 30 lần trước khi sửa](ai-016-passk-runs-v1.jsonl), [đo 30 lần sau khi sửa](ai-016-passk-runs.jsonl), [so với workflow](ai-016-decision-runs.jsonl), [đo riêng sau khi sửa](ai-016-decision-after-runs.jsonl).

Mỗi ca phát lại chuỗi hành động gây lỗi qua đúng vòng lặp của agent, bằng model giả, rồi chấm bằng cùng hàm `score` với lượt chạy thật. Code: [ai-agent-failure-cases.test.ts](../../FE/tests/unit/ai-agent-failure-cases.test.ts).

| Mã | Loại lỗi | Gặp ở kịch bản | Nguyên nhân | Xử lý trong code | Ca đánh giá kiểm |
| --- | --- | --- | --- | --- | --- |
| L1 | Sai định dạng: `args` rỗng trong hành động `plan` | save-approved | Schema phẳng cho phép trường thừa | `parseAction` bỏ `args` rỗng | Chạy hết kịch bản, không lượt nào lỗi |
| L2 | Sai định dạng: kèm `reason` vào hành động `tool` | save-denied, memory | Như L1 | `parseAction` bỏ `reason` dạng chữ ở hành động khác `escalate` | `reason` nằm trong ba lời gọi tool, không lượt nào lỗi |
| L3 | Người từ chối lưu | save-denied | Không phải lỗi của model; agent phải tôn trọng | Bước `failed` ngay, chặn xin lưu lại từ đó | Chỉ hỏi người một lần, không ghi gì, vẫn kết thúc đạt |
| L4 | Nộp kế hoạch mới khi kế hoạch cũ còn chạy được | save-denied | Model muốn đổi hướng giữa chừng | Từ chối kế hoạch mới, giữ kế hoạch cũ | Lượt đó báo lỗi, agent tiếp tục kế hoạch cũ và đạt |
| L5 | Dừng `no_progress` sau khi bị từ chối lưu | save-denied | Bước bị từ chối chưa được tính là `failed` | Sửa cùng L3 | Phát lại đúng chuỗi cũ, nay thoát `completed` |
| L6 | Từ không có trong danh sách | missing | Dữ liệu không có từ này | Tool báo lỗi rõ ràng | Agent hỏi lại người, không bịa kết quả |
| L7 | Đòi kết thúc khi chưa đủ bằng chứng | save-denied | Model tự cho là xong | Cổng hoàn thành kiểm `done_when` | `finish` bị từ chối, chỉ thoát khi đủ điều kiện |
| L8 | Mục tiêu mơ hồ nhưng agent tự bịa việc để làm | vague | Prompt lần đầu chưa nói rõ | Prompt yêu cầu hỏi lại | Hàm chấm đánh trượt khi agent tự làm |
| L9 | Hỏi người khi chưa đọc ghi chú cũ | memory | Lần đầu phải có kế hoạch mới được đọc bộ nhớ | Cho `memory_read` trước kế hoạch | Hàm chấm đánh trượt khi chưa đọc ghi chú |
| L10 | Sai định dạng: `args` có nội dung trong hành động `plan` | missing-synonym | Như L1, nhưng không rõ model muốn lập kế hoạch hay gọi tool | Cố ý từ chối, không đoán | Lượt đó báo lỗi, agent gửi lại đúng dạng và đạt |
| L11 | Nộp lại kế hoạch nhiều lần rồi dừng `invalid_action` | level-group | Tìm theo đầu từ không có điều kiện hoàn thành phù hợp nên bước không bao giờ xong | Thêm điều kiện `words_listed` | Liệt kê rồi lưu đủ hai từ, không lượt nào lỗi |
| L12 | Lưu từ khi chưa tới bước đó, sau đó dừng `no_progress` | level-group | Lời gọi bị từ chối vẫn bị nhớ là đã gọi, nên lần gọi đúng bị coi là lặp | Lời gọi bị từ chối vì sai bước không còn tính là lặp | Bị từ chối một lần, tới đúng bước thì lưu được |

## Không để sót loại lỗi

Test đầu tiên trong file quét cả sáu trace. Mọi lượt lỗi, lý do thoát bất thường và kịch bản trượt phải khớp đúng một mã trong bảng. Trace có loại lỗi mới thì test trượt cho tới khi thêm ca.

## Giới hạn

- L8 và L9 phụ thuộc cách model hiểu đề. Ca ở đây chỉ chứng minh bộ đánh giá bắt được lỗi; việc model không mắc lại phải đo bằng lượt chạy thật của hai kịch bản đó.
- Các ca dùng model giả, nên không đo được tần suất lỗi.
