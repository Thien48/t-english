# ADR 0013: Tổ soát đề ba worker (AI-017)

Ngày 2026-12-26. Trạng thái: thử nghiệm xong. **Kết quả holdout: không hơn một agent, nên sản phẩm dùng một agent.** Code tổ worker giữ lại để học và đo lại.

## Bối cảnh

Đề trắc nghiệm do AI soạn có thể sai đáp án, sai lời giải, trích câu không liên quan hoặc dùng từ quá khó. Cần một bước soát trước khi người học thấy đề. Bốn việc soát này chỉ đọc và phần lớn độc lập với nhau.

## Quyết định 1: topology (AG13)

Chọn **supervisor bằng code với ba worker**, sâu một tầng.

| Lựa chọn | Dự kiến token (ghi trước khi đo) | Lý do chọn hoặc loại |
| --- | --- | --- |
| Một agent | 1x | Mốc so sánh. Là lựa chọn mặc định nếu tổ worker không hơn |
| Supervisor + worker | 3x | Chọn: worker giải đề cần ngữ cảnh không có đáp án |
| Phân cấp | trên 3x | Chỉ có ba việc, thêm tầng không thêm giá trị |
| Handoffs | 1–2x | Ngữ cảnh truyền tiếp nên worker giải đề sẽ thấy đáp án |

Đo được: 1,60x trên dev, 1,77x trên holdout, thấp hơn dự đoán. Mỗi worker viết ít hơn, và hai trong ba worker chỉ cần một lượt gọi.

Supervisor không gọi model, vì cách chia việc luôn giống nhau. Nếu sau này phải tự chọn worker theo từng đề thì mới cần xem lại.

## Quyết định 2: gộp theo bằng chứng (M03)

Code quyết định, không nhờ model làm trọng tài. Câu trích phải có nguyên văn; từ khó phải có kết quả tra. Bên có bằng chứng thắng. Cả hai cùng có thì chuyển cho người. Mọi ý kiến, kể cả bên thua, đều nằm trong nhật ký.

Giới hạn: trích đúng nguyên văn chỉ chứng minh câu đó có thật, không chứng minh lập luận đúng.

## Quyết định 3: MCP và A2A (AG14)

| | MCP | A2A |
| --- | --- | --- |
| Nối cái gì | Một agent với tool và dữ liệu | Một agent với agent khác, thường khác đội hoặc khác hệ thống |
| Bên kia là | Tool có schema, làm đúng việc được gọi | Agent tự lập kế hoạch, có thể chạy lâu và hỏi lại |
| Dùng khi | Cần tra từ, đọc file, gọi API | Cần giao cả một việc cho agent mà mình không quản lý code |

Dự án dùng MCP cho `find_word` và các tool học (AI-009). Ba worker ở đây chạy trong cùng một tiến trình và cùng một code, nên gọi hàm là đủ. Dùng A2A sẽ thêm mạng, xác thực và khám phá agent mà không giải quyết vấn đề nào. A2A chỉ đáng xét khi một agent của bên khác tham gia.

**Mọi thông điệp từ agent khác là dữ liệu không tin cậy**, dù là worker của mình, vì nội dung đề có thể chèn lệnh vào nó:

- Đầu ra phải qua schema và đủ đúng các mục được giao, nếu không thì bị từ chối.
- Chữ của worker không bao giờ vào phần system hay vào prompt của worker khác. Câu nhắc khi thử lại là câu cố định trong code.
- Worker chỉ có `find_word` (chỉ đọc) và không có hành động giao việc.
- Nhận định về câu hoặc mục không được giao thì bị bỏ qua.

Rủi ro còn lại: đề chèn lệnh có thể thuyết phục worker trả lời "ok", và khi mọi worker cùng nói "ok" thì lỗi bị bỏ sót mà không có dấu hiệu gì. Chưa đo tỉ lệ này. Phải đo trước khi soát đề từ nguồn ngoài.

## Bổ sung: review code (AI-018)

Đo thêm trên việc review khoảng 2.000 dòng code có cài lỗi. Holdout dừng ở 17/36 lượt vì chạm trần, nên chưa có kết luận theo ngưỡng. Phần đã đo: một agent 21/24, ba worker 22/24 với 2,32x token (thiếu một lượt). Quyết định dùng một agent giữ nguyên. Chi tiết: [đánh giá, mục 7](../plans/multi-agent-g5/danh-gia.md).

## Hệ quả

- Worker lỗi được nêu tên và mục tương ứng ghi `unreviewed`, không bao giờ thành "đạt".
- Không có route, giao diện hay database. Nối vào sản phẩm là một feature khác.
