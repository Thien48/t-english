# Làm lại giao diện T-English: danh sách task

Lập ngày 2026-12-23 theo ui-ux-pro-max và `.agents/skills/tenglish-ui-rules`.

**Đã xem:** chế độ khách, giao diện sáng, tiếng Việt, rộng 375px và 1100px, các trang danh sách của từng mục.
**Chưa xem:** màn đã đăng nhập (trang chủ, lịch sử, hồ sơ, sổ từ), màn làm bài, giao diện tối, cỡ chữ L, màn tiếng Nhật ngoài Kanji. UI-00 bổ sung phần này.

**Nguyên tắc:** giữ bảng màu và thang chữ hiện có (`design-tokens.css`, `card-surfaces.css`). Công cụ gợi ý phong cách claymorphism, màu indigo và font Baloo; không dùng, vì dự án cấm tạo bảng màu song song và kiểu đó không hợp app học cho người lớn.

## Trạng thái (2027-01-01)

Mã task ở đây khác mã feature trong harness: UI-00 là UI-018, UI-01 là UI-019, UI-02 đến UI-19 gộp vào UI-020. Tất cả đã làm xong phần code và **chờ bạn duyệt ảnh** ở `docs/reviews/evidence/UI-redesign` (`before`, `after`; chỉ có trên máy Mac này).

| Task | Kết quả |
|---|---|
| UI-02 | `PageHeader` dùng cho mọi trang danh sách. Hồ sơ giữ thẻ có ảnh đại diện. |
| UI-03 | `ChoiceGroup`, `ChoiceButtons`, `FilterBar`: cuộn ngang trên điện thoại, lựa chọn đang chọn luôn hiện, dính dưới thanh đầu trang khi cuộn. Tiếng Nhật giữ thanh đoạn riêng, cùng kiểu chọn. |
| UI-04 | `LessonCard`: bấm được cả thẻ, có e2e kiểm tra 8 danh sách. |
| UI-05 | Băng khách một dòng; link thoát nằm trong phần mở ra của băng. |
| UI-10 | Nhóm Lộ trình / Kỹ năng / Từ vựng / Công cụ. Khi đã đăng nhập, nhóm này chỉ hiện trên điện thoại vì thanh bên đã có (UI-011). |
| UI-11 | `StartPicker` dùng chung cho khóa học và TOEIC. |
| UI-12 | Khung chung cho danh sách; phản hồi đúng/sai dùng viền đủ bốn cạnh. |
| UI-13 | Bộ lọc gọn, thẻ đầu tiên nằm trong màn đầu; ghi chú dài chuyển vào "Thông tin về phần này". |
| UI-14 | Nút đầu trang xếp gọn; quiz hiện lại icon nghe và hướng dẫn, màu đúng ở nền tối. |
| UI-15 | IELTS có tiêu đề riêng; sổ từ có tiêu đề theo ngôn ngữ. |
| UI-16 | Tab một hàng cuộn ngang; trang kết quả có dấu đúng/sai cùng dòng. |
| UI-17 | 9 mục dùng khung chung. |
| UI-18 | Lịch sử bỏ mã nội bộ; hồ sơ và quản trị bớt nút đặc. |
| UI-19 | Trang 404 theo ngôn ngữ, có lối về (đã có sẵn trong code). |

## Đợt 1: nền tảng chung (làm trước, mọi màn hưởng theo)

| ID | Việc | Vấn đề thấy được | Xong khi |
|---|---|---|---|
| UI-00 | Chụp toàn bộ màn còn thiếu (đăng nhập, làm bài, tối, cỡ L) | Chưa có căn cứ cho các màn này | Có bộ ảnh gốc để so trước/sau |
| UI-01 | Thanh nút dưới (LessonActionBar) | Chừa 76px trống bên phải (561–760px); nút lùi mờ, khó thấy; chữ phía sau lộ sát mép thanh | Đã bỏ khoảng trống 76px. Còn: thứ bậc 3 nút, trạng thái vô hiệu, đệm đáy trang |
| UI-02 | Khung tiêu đề trang dùng chung | Nơi có nhãn nhỏ phía trên, nơi không; cỡ H1 khác nhau (Vocabulary, trang khách to hẳn) | Một component cho mọi trang |
| UI-03 | Một kiểu bộ lọc | Đang có pill, thanh đoạn, tab hộp, radio (Luyện nói) | Một component chọn, cuộn ngang trên điện thoại |
| UI-04 | Một kiểu thẻ danh sách | Nút đặc "Mở" lặp ở mọi thẻ; nơi dùng nút, nơi dùng link, nơi nút kéo hết chiều ngang | Cả thẻ bấm được, mỗi màn một nút chính |
| UI-05 | Băng "Chế độ khách" và "Thoát chế độ khách" | Băng chiếm khoảng 1/10 màn điện thoại; "Thoát" là chữ trơ cuối trang | Băng một dòng; "Thoát" nằm trong băng hoặc menu |

## Đợt 2: từng khu vực

| ID | Màn | Việc chính | Phụ thuộc |
|---|---|---|---|
| UI-10 | Trang chủ tiếng Anh | Thẻ quá cao trên điện thoại; nhóm theo Lộ trình / Kỹ năng / Từ vựng | 02, 04 |
| UI-11 | Khóa học, Lộ trình TOEIC | Thống nhất màn "Bạn bắt đầu từ đâu?" | 02, 04 |
| UI-12 | Ngữ pháp (danh sách, bài học, làm bài) | Áp khung chung; soát thanh Dễ/Nâng cao | 01–04 |
| UI-13 | Nghe, Đọc, Viết, Nói | Bộ lọc hai tầng chiếm nửa màn đầu | 03, 04 |
| UI-14 | IPA | Ba nút đầu trang xếp chồng; tab nhóm âm bị cắt | 02, 03 |
| UI-15 | Từ vựng (unit, IELTS, bộ từ, động từ, sổ từ) | Trang IELTS mang tiêu đề "Từ vựng theo unit"; trang Vocabulary có tiêu đề tiếng Anh | 02–04 |
| UI-16 | Kiểm tra và kết quả | Tab hộp chiếm cả màn đầu trên điện thoại | 03 |
| UI-17 | Tiếng Nhật (9 mục) | Áp khung chung | 02–04 |
| UI-18 | Lịch sử, Hồ sơ, Quản trị | Đánh giá sau UI-00 | 00 |
| UI-19 | Trang 404 | Trang trắng tiếng Anh mặc định, không có lối quay lại | 02 |

## Điều kiện xong cho mọi task

- Đúng ở 375, 768, 1024, 1440px; cỡ chữ S/M/L; sáng và tối; VI/EN/ES.
- Vùng chạm tối thiểu 44px, chữ phụ tối thiểu 14px, tương phản 4.5:1, không chỉ dựa vào màu.
- Có trạng thái đang tải, lỗi, trống; dùng được bằng bàn phím.
- Ảnh trước/sau cho bạn duyệt; e2e của màn đó pass.

## Thứ tự

UI-00, rồi UI-01 đến UI-05, rồi UI-12 làm mẫu để bạn duyệt, sau đó mới làm các màn còn lại. Theo `AGENTS.md`, mỗi lúc chỉ một feature đang làm; các task UI-02 đến UI-19 ghi chung trong `harness/feature_list.json` là UI-020.
