# Plan: tổ review code, đo lại mục 4 của G5 (AI-018)

Ngày 2026-12-26. Trạng thái: **đã duyệt**, holdout dừng ở 17/36 lượt vì chạm trần. Kết quả: [danh-gia.md, mục 7](danh-gia.md).

## 1. Vì sao có plan này

Mục 4 của G5 yêu cầu cho thấy chất lượng tăng so với một agent và chi phí token đi kèm. AI-017 (soát đề) không cho thấy điều đó: một agent đã tìm 48/48 lỗi, và vẫn đạt 91,7% trở lên trên bộ đề khó hơn ([danh-gia.md](danh-gia.md)).

Lần này đổi loại việc sang review code. Khối lượng đọc lớn hơn hẳn, và có nhiều hướng tìm lỗi độc lập. Đây cũng là ví dụ trong roadmap gốc: review bảo mật và review khác chạy riêng.

**Không chắc sẽ đạt.** Nếu ba agent vẫn không hơn, tôi báo đúng như vậy và mục 4 giữ "Một phần".

## 2. Bài toán

Đầu vào là một gói khoảng 1.000–2.000 dòng code TypeScript của chính dự án, có đánh số dòng và cài sẵn 8 lỗi. Đầu ra là danh sách lỗi: file, dòng, câu code trích nguyên văn, hậu quả.

| Worker | Tìm gì |
| --- | --- |
| Tính đúng | Sai điều kiện, lệch một đơn vị, thiếu trường hợp, sai thứ tự |
| An toàn | Kiểm tra bị bỏ, dữ liệu không tin cậy, lộ dữ liệu người khác, vượt ngân sách |
| Trạng thái và lỗi | Bất đồng bộ, dọn dẹp, thử lại, ghi file, xử lý khi thất bại |

Cả ba đều đọc toàn bộ gói, chỉ khác việc phải tìm. Dự kiến token: **khoảng 3x** một agent.

## 3. Nhãn do test xác nhận, không do người đọc

Mỗi lỗi cài vào là một thay đổi nhỏ trong code, và chỉ được nhận khi đủ ba điều:

1. Code gốc đạt mọi test.
2. Code có lỗi vẫn qua typecheck, nên không lộ qua công cụ.
3. Có ít nhất một test trượt vì đúng lỗi đó. Test chưa có thì viết thêm.

Nhờ vậy bạn không phải đọc nhãn như lần trước. Chú thích nào mô tả thẳng dòng bị sửa thì bỏ khỏi gói, giống nhau cho mọi phương án. Test không được đưa vào gói.

## 4. Ba phương án

| | Cách chạy |
| --- | --- |
| A | Một agent tìm mọi loại lỗi, một lần |
| B | Ba lần chạy của A, **gộp hết** phát hiện. Lần trước dùng đa số; với việc tìm lỗi, gộp hết là đối thủ mạnh hơn và công bằng hơn |
| C | Ba worker chuyên trách, gộp hết phát hiện |

Cùng model `claude-sonnet-5-6`, cùng effort. Code kiểm mọi trích dẫn phải có thật ở đúng file và gộp phát hiện trùng nhau. Mỗi phương án nộp tối đa 15 phát hiện, xếp theo mức nghiêm trọng, để không ai thắng nhờ liệt kê thật nhiều.

**Tìm được lỗi:** phát hiện chỉ đúng file và cách dòng cài lỗi không quá 5 dòng. Code tự chấm. Tôi đọc lại từng cặp khớp để loại cặp trùng vị trí nhưng nói về chuyện khác, không biết cặp đó của phương án nào.

**Phát hiện thừa:** phát hiện không khớp lỗi cài. Nó có thể là lỗi thật có sẵn trong code, nên được đếm và nêu riêng, không gọi là "báo nhầm".

## 5. Ngưỡng chốt trước

C đáng dùng khi đủ cả ba, tính gộp hai lần chạy holdout:

1. Tìm nhiều hơn A ít nhất 10 điểm phần trăm.
2. Số phát hiện thừa không quá 1,5 lần A.
3. Tìm không ít hơn B.

Điều kiện 3 quan trọng nhất: nó cho biết lợi ích đến từ việc **chia vai** hay chỉ từ việc chạy nhiều lần. Nếu C hơn A nhưng thua B thì vẫn kết luận không đạt.

## 6. Kiểm tra độ khó trước

Chỉ chạy A trên gói dev, 3 lần, không chạy C. Độ khó được chỉnh **bằng kích thước gói**, không bằng cách làm lỗi mập mờ hơn:

| Vòng | Kích thước gói |
| --- | --- |
| 1 | khoảng 35 KB |
| 2 | khoảng 70 KB |
| 3 | khoảng 140 KB |

Dừng ở vòng đầu tiên mà A tìm được không quá 85%, rồi dùng kích thước đó cho holdout. Hết 3 vòng mà A vẫn trên 85% thì dừng, không chạy holdout.

## 7. Dữ liệu

- **Dev:** 1 gói, 8 lỗi.
- **Holdout:** 3 gói, 24 lỗi, ở vùng code khác với dev. Chạy đúng một đợt, 2 lần lặp.
- **Nguồn:** phần code trong `FE/src/server/ai/` và các module có unit test không cần database. Không dùng code đăng nhập, vì test của nó cần PostgreSQL.
- Gói có lỗi chỉ nằm trong dữ liệu đo và thư mục tạm. **Không bao giờ sửa code thật để cài lỗi.**

## 8. Cách làm

| Đợt | Ai | Nội dung |
| --- | --- | --- |
| 0 | Claude | Nhánh `wip/ai-018` từ `wip/ai-017`, ghi vào harness, khoá tiêu chí |
| 1 | Codex, một phiên | Runner và phần chấm điểm, dùng lại giới hạn song song, thử lại và ngân sách của AI-017 |
| 2 | Claude | Cài lỗi, xác nhận bằng test, đóng gói |
| 3 | Claude | Kiểm tra độ khó. Đạt thì khoá prompt và chạy holdout |
| 4 | Claude | Báo cáo, cập nhật ADR 0013, checklist và đánh giá |

Codex dùng `gpt-6-sol`, effort high. Codex không được biết lỗi nào sẽ được cài.

Code mới nằm trong `FE/src/server/ai/code-review/`. Không route, giao diện, database hay dependency mới.

## 9. Rủi ro

- **Một agent vẫn quá giỏi:** dừng ở mục 6 với tối đa 9 lượt gọi.
- **Hơn A nhưng không hơn B:** khả năng này khá cao. Khi đó kết luận là chạy lại nhiều lần cũng đủ.
- **Tôi vừa cài lỗi vừa viết prompt.** Để giảm thiên vị, prompt của ba vai được khoá trước khi cài lỗi holdout, và không nhắc đến lỗi cụ thể nào.
- **Mẫu nhỏ:** 24 lỗi, 2 lần chạy. Kết quả là tín hiệu, không phải kết luận chung.
- **Đây là phép đo thứ ba.** Khi nộp phải nêu cả hai lần trước không đạt, không chỉ nêu lần đẹp nhất.

## 10. Chi phí

Mỗi lượt gọi đọc nhiều code nên đắt hơn AI-017, ước tính 0,10–0,15 USD. Tối đa 9 lượt kiểm tra độ khó và 36 lượt holdout. Trần: **50 lượt gọi và 6 USD**, tính vào gói Claude của bạn. Chạm trần thì dừng và báo là chưa đo đủ.

## 11. Khi duyệt, bạn đồng ý

1. Tạo nhánh `wip/ai-018` và commit cục bộ trên đó.
2. Một phiên Codex viết code.
3. Gửi code của dự án vào Claude qua `claude -p` để review, theo trần ở mục 10.
4. Dừng và giữ mục 4 ở "Một phần" nếu không đạt ngưỡng, không đo thêm lần thứ tư.

Push và nộp lên AIM chưa nằm trong phần duyệt này.
