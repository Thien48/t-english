# eStudyMe — nghiên cứu IELTS và TOEIC

Ngày khảo sát: **17/11/2026**. Ngôn ngữ tổng hợp: tiếng Việt.

Bộ dữ liệu nghiên cứu theo yêu cầu đã duyệt: **32 nguồn**, **8 hồ sơ kỹ năng**, **3 nhóm nền tảng**, **6 lộ trình / 19 giai đoạn**, **23 liên kết tài nguyên**. Trong 32 nguồn, đọc được nội dung công khai của 30 trang; 2 trang cá nhân hóa chỉ trả phần khung.

## Đọc từ đâu?

1. [Tổng quan và bốn kỹ năng](overview.vi.md).
2. [Các lộ trình](roadmaps.vi.md).
3. [Khoảng trống và điểm cần lưu ý](gaps-and-caveats.vi.md).
4. [Kết quả và cách kiểm tra lại](verification.md).

## Dữ liệu để sử dụng về sau

| File | Nội dung |
| --- | --- |
| [sources.json](sources.json) | Nguồn, xuất xứ, ngày hiển thị, ngày truy cập, khả năng đọc |
| [skills.json](skills.json) | Bốn kỹ năng của từng kỳ thi và nền tảng hỗ trợ |
| [roadmaps.json](roadmaps.json) | Sáu cách tổ chức học, giai đoạn, mục tiêu, ước tính thời gian |
| [resources.json](resources.json) | Catalog liên kết, chưa bao gồm câu hỏi, đáp án hay audio |

Các JSON dùng UTF-8, `schema_version: 1`, `locale: vi`, `purpose: research_only`. ID ổn định; nối `source_ids` với `sources[].id`, `resource_ids`/`practice_resource_ids` với `resources[].id`, `skill_ids`/`skill_id` với `skills[].id`.

### Ý nghĩa xuất xứ

- `source_summary_with_editorial_practice`: cấu trúc giai đoạn được tổng hợp từ bài viết; hoạt động và cách tự kiểm tra là biên tập.
- `editorial_synthesis`: định hướng tổng hợp, **không phải** chương trình học được eStudyMe xuất ra.
- `editorial_adaptation`: điều chỉnh cho General Training dựa trên cấu trúc thi chính thức.
- `public_readable`: đọc được mô tả công khai, chưa xác nhận mọi bài tập miễn phí.
- `shell_only`: chưa đọc được nội dung học bên trong.
- `null`: không áp dụng hoặc chưa xác minh; xem trường giải thích cạnh nó.

Nguồn chính thức trong JSON chỉ đối chiếu cấu trúc/thang điểm. Chúng không xác nhận hiệu quả lịch học của eStudyMe. Không có công thức quy đổi cố định IELTS ↔ TOEIC; Speaking/Writing TOEIC không dùng thang 650/900.

## Phạm vi sử dụng

Đây là bản tổng hợp ngắn và catalog nguồn, chưa được tích hợp vào FE/BE. Không chứa đề thi, bài mẫu đầy đủ, PDF sách, ảnh hoặc audio tải lại. Quyền tái sử dụng các tài liệu gốc cần được xem riêng theo [chính sách eStudyMe](https://estudyme.com/copyright/).

Khi cập nhật, đọc lại nguồn, ghi ngày khảo sát thực tế, giữ ID; phần chưa xác minh phải tiếp tục có nhãn. Nếu đưa vào ứng dụng, lập phạm vi tính năng và kiểm duyệt nội dung riêng.
