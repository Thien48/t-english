# "Các nghĩa khác": bản cũ và bản mới

Bản cũ là commit `b690d30`. Bản mới đã được duyệt ngày 2026-12-26 và nằm trên nhánh `wip/vocab-025`, chưa merge vào `main`.

## 1. Nhìn bằng mắt

Dữ liệu trong ảnh là dữ liệu kiểm thử.

### Khung trong thẻ, máy tính

| Cũ | Mới |
| --- | --- |
| ![Cũ](cu/anh/may-tinh-trong-the.png) | ![Mới](moi/anh/may-tinh-trong-the.png) |

### Popup, điện thoại

| Cũ | Mới |
| --- | --- |
| ![Cũ](cu/anh/dien-thoai-nhieu-nghia.png) | ![Mới](moi/anh/dien-thoai-nhieu-nghia.png) |

### Hết lượt tra (429)

| Cũ | Mới |
| --- | --- |
| ![Cũ](cu/anh/dien-thoai-het-luot-429.png) | ![Mới](moi/anh/dien-thoai-het-luot-429.png) |

### Hết phiên đăng nhập (401)

| Cũ | Mới |
| --- | --- |
| ![Cũ](cu/anh/dien-thoai-het-phien-401.png) | ![Mới](moi/anh/dien-thoai-het-phien-401.png) |

Ảnh khác (popup máy tính, nền tối, không có nghĩa, mất kết nối): [cu/anh](cu/anh), [moi/anh](moi/anh).

## 2. Khác nhau khi chạy

| Tình huống | Cũ | Mới |
| --- | --- | --- |
| Từ không có trong từ điển | Báo "không thể tải" | Báo "chưa có nghĩa bổ sung" |
| Hết lượt tra | Lỗi chung, tự gửi lại thêm một lần | Bảo đợi một phút, không tự gửi lại |
| Hết phiên | Lỗi chung và nút Thử lại vô ích | Có đường dẫn đăng nhập lại |
| Mở một từ lần đầu | Gọi từ điển 2 lần | Gọi 1 lần |
| Từ có 60 nghĩa (kiểm thử) | Dùng 4.200/4.500 ký tự dịch của cả ngày | Tối đa 10 câu và 1.500 ký tự mỗi lần mở |
| Nhà cung cấp dịch báo hết hạn mức | Vẫn gọi tiếp cho từng nghĩa còn lại | Dừng, nghỉ 60 giây |
| 10 bản dịch, mỗi bản chậm 150 ms (kiểm thử) | 1.510 ms | 761 ms |
| Thiếu bản dịch | Giữ kết quả thiếu 30 phút | Có nút "Tải bản dịch còn thiếu" |

**Đánh đổi:** từ nhiều nghĩa sẽ chưa dịch hết ngay ở lần mở đầu, người học phải bấm nút để tải thêm. Bạn nên xem kỹ điểm này.

Code: [cu/code](cu/code), [moi/code](moi/code). Toàn bộ thay đổi: [ban-moi.patch](do-luong/ban-moi.patch).

## 3. Một agent và nhóm agent

**A** là một agent làm từ đầu đến cuối. **B** là ba agent rà soát song song (API, UX, test case), rồi một agent tổng hợp và sửa. Cả hai dùng Sonnet 5.6, mức medium.

| | A | B | B so với A |
| --- | --- | --- | --- |
| Thời gian rà soát (lượt 1 / lượt 2) | 79 / 79 giây | 58 / 61 giây | nhanh hơn khoảng 25% |
| Thời gian rà soát và sửa | 274 giây | 293 giây | chậm hơn 7% |
| Token rà soát và sửa | 158.218 | 278.836 | 1,76 lần |
| Chi phí quy đổi | 1,34 USD | 1,61 USD | 1,2 lần |
| Mục đối chiếu tìm được, trên 11 (lượt 1 / lượt 2) | 9 / 7 | 10 / 10 | ổn định hơn |
| Vấn đề khác được xác nhận khi đọc code | 8 / 8 | 14 / 12 | nhiều hơn |
| Test đối chiếu sau khi sửa, trên 7 | 6 | 6 | bằng nhau |
| Mục phải giữ nguyên, trên 3 | 3 | 3 | bằng nhau |

Token là input mới, ghi cache và output, **không** gồm đọc cache (A 914.359, B 1.227.260). Chi phí là số quy đổi do CLI báo, các lượt này chạy bằng gói Claude.

**Đọc kết quả**

- B tìm được nhiều hơn, chủ yếu ở UX: trình đọc màn hình, vùng bấm nhỏ, chữ quá bé, quá nhiều nội dung mở cùng lúc.
- Phần lỗi chính thì A sửa được bằng B, tốn ít token hơn.
- A thấy một vấn đề mà B bỏ sót: từ lưu từ bài đọc hoặc Unit Words có nghĩa riêng, nhưng API luôn bỏ nghĩa đầu tiên của từ điển. **Bản mới chưa sửa việc này.**
- Cả hai đều không nhắc rằng từ viết giống nhau nhưng khác gốc (như "lead") không được phân biệt trên màn hình. **Bản mới chưa sửa.**
- Tôi không thấy phát hiện nào sai rõ ràng ở cả hai bên. Các báo cáo của B trùng nhau nhiều.

**Kết luận cho lần này:** B rà soát tốt hơn và cho giao diện tốt hơn, nhưng không nhanh hơn tính cả phần sửa và tốn 1,76 lần token. B hợp với việc trải trên cả API, giao diện và test. Việc nhỏ thì một agent là đủ.

### Đối chiếu với DoD mục 4 của G5

> Shows the quality gain versus a single-agent baseline and the extra token cost.

**Đánh giá: Đạt, ở khâu rà soát.** Có số cho cả chất lượng tăng và token tốn thêm.

| Chỉ tính khâu rà soát | Một agent, mỗi lượt | Một agent, gộp 2 lượt | Ba agent, mỗi lượt |
| --- | --- | --- | --- |
| Mục đối chiếu tìm được, trên 11 | 9 / 7 | 9 | **10 / 10** |
| Vấn đề khác được xác nhận khi đọc code | 8 / 8 | 11 | **14 / 12** |
| Token | 68.764 / 72.245 | 141.009 | 143.457 / 136.086 |

- **So với một lượt của một agent:** ba agent tìm được nhiều hơn, token gấp khoảng 2 lần. Cả quy trình gồm sửa code gấp 1,76 lần.
- **So với một agent chạy hai lượt, token tương đương:** ba agent vẫn hơn, nhưng chỉ hơn ít. Vậy một phần lợi ích đến từ việc chạy nhiều hơn, không chỉ từ việc chia vai. Mục đối chiếu mà ba agent thấy thêm là một ý kiến UX (popup mở sẵn mọi nghĩa), không phải lỗi có test.
- **Sau khi sửa code:** hai bên bằng nhau, 6/7 lỗi chính.
- **Giới hạn:** một đề tài, 2 lượt rà soát mỗi bên, và Claude vừa ra đề vừa chấm.
- **Hai lần đo trước vẫn phải nêu:** soát đề (AI-017) không tăng chất lượng; review code (AI-018) dừng giữa chừng nên chưa đo đủ. Xem [danh-gia.md](../../danh-gia.md).

**Ghi chú có thể dùng khi nộp:** Rà soát tính năng "Other meanings": ba agent chuyên trách tìm được 10/11 mục ở cả hai lượt, một agent tìm được 9 và 7. Token rà soát gấp khoảng 2 lần, cả quy trình gấp 1,76 lần. Chất lượng tăng ở khâu rà soát; số lỗi chính sửa được bằng nhau (6/7). Mẫu nhỏ, một đề tài.

## 4. Người tổng hợp sửa thêm gì

Bản mới là bản B cộng ba chỉnh sửa của Claude sau khi đọc code. Chúng **không tính vào điểm của B**:

1. Thêm giới hạn 1.500 ký tự mỗi lần mở. B chỉ giới hạn số câu, nên 10 câu dài vẫn có thể ăn hết hạn mức ngày.
2. Ẩn nút tải bản dịch với câu quá dài vốn không bao giờ được dịch.
3. Bỏ viền vẽ hai lần ở khung trong thẻ.

Bản gốc của hai bên: [cach-a.patch](do-luong/cach-a.patch), [cach-b.patch](do-luong/cach-b.patch).

## 5. Kiểm tra bản mới

| Kiểm tra | Kết quả |
| --- | --- |
| Test đối chiếu | 6/7 mục cần sửa, 3/3 mục giữ nguyên |
| Unit test phần từ vựng và từ điển | đạt 95/95 |
| Typecheck, lint phần liên quan, build | đạt |
| Test trình duyệt sổ từ vựng, 6 độ rộng, sáng và tối | đạt 12/12 |
| Test server trên PostgreSQL tạm | 206/207; test trượt là phần phát âm và **trượt y hệt trên bản cũ** |

**Mục chưa đạt:** ngưỡng chốt trước là 10 bản dịch chậm phải xong trong dưới một nửa thời gian cũ (750 ms), bản mới mất 761 ms. Dịch ba câu một lúc sẽ đạt, nhưng một người khi đó chiếm 3 trong 4 lượt gọi dùng chung của cả hệ thống. Chủ dự án đã chấp nhận mức 761 ms.

**Chưa chạy:** toàn bộ unit test, toàn bộ test trình duyệt, vòng test server trên database mới tinh (runner dừng ở test phát âm), và dịch vụ từ điển thật.

**Sửa thêm sau phép đo, không tính vào điểm của A hay B:** từ lưu từ bài đọc hoặc Unit Words giờ có đủ nghĩa từ điển; từ viết giống nhau nhưng khác gốc được tách thành "Từ 1", "Từ 2" kèm phiên âm; test phát âm được cập nhật theo API hiện tại. Sau các sửa này test server đạt 207/207 trên cả hai vòng database. Ảnh và code trong trang này là bản trước khi sửa thêm.

## 6. Giới hạn của phép đo

- Mỗi bên chỉ sửa code một lần, trên một đề tài. Đây là một ví dụ, chưa phải kết luận chung.
- Claude vừa viết bộ đối chiếu vừa chấm, và biết phát hiện nào của bên nào.
- Lượt sửa code đầu tiên bị hủy ở cả hai bên vì tôi cấu hình sai quyền ghi. Số ở trên là lượt chạy lại từ trạng thái sạch. Tính cả lượt hủy và lượt thử, tổng quy đổi là 6,08 USD.
- Số liệu từng lượt và mọi phát hiện: [cac-luot-chay.json](do-luong/cac-luot-chay.json). Bộ đối chiếu, đề bài giao cho agent và mã khóa: [do-luong](do-luong).
