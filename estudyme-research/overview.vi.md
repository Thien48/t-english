# Tổng quan bốn kỹ năng

## Hai hệ điểm độc lập

| Kỳ thi | Kỹ năng / điểm | Đối chiếu |
| --- | --- | --- |
| IELTS | Band 0–9; kết quả có từng kỹ năng và overall | [src-22](https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail) |
| TOEIC Listening & Reading | Mỗi phần 5–495; tổng 10–990 | [src-30](https://www.eu.ets.org/toeic/about/listening-reading.html) |
| TOEIC Speaking / Writing | Mỗi kỹ năng 0–200, báo cáo riêng | [src-31](https://www.ets.org/toeic/about/speaking-writing.html) |

“6.5 TOEIC” được làm rõ thành hai mục tiêu riêng: IELTS 6.5+ và TOEIC 650+. Trong bộ này, “nền tảng” chỉ người mới học; không gán cho họ điểm thi 0.

## IELTS

| Hồ sơ JSON | Trọng tâm | Nguồn luyện / cấu trúc |
| --- | --- | --- |
| `ielts-listening` | Hiểu ý và chi tiết khi nghe | [src-06](https://ielts-testpro.com/practice/listening/), [src-23](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-listening) |
| `ielts-reading` | Tìm bằng chứng, hiểu lập luận | [src-07](https://ielts-testpro.com/practice/reading/), [src-24](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-reading), [src-25](https://ielts.org/take-a-test/test-types/ielts-general-training-test/ielts-general-training-format-reading) |
| `ielts-speaking` | Trả lời, trình bày, thảo luận | [src-08](https://ielts-testpro.com/practice/speaking/), [src-26](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-speaking) |
| `ielts-writing` | Đáp ứng đề, tổ chức và diễn đạt | [src-09](https://ielts-testpro.com/practice/writing/), [src-27](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-writing), [src-28](https://ielts.org/take-a-test/test-types/ielts-general-training-test/ielts-general-training-format-writing) |

Academic và General Training phải được phân biệt ở Reading và Writing. Task 1 General là thư; không dùng bài biểu đồ Academic để thay thế. Các lộ trình nguồn được chọn chủ yếu hướng Academic; điều chỉnh General được đánh dấu biên tập trong JSON. Chi tiết tại [src-25](https://ielts.org/take-a-test/test-types/ielts-general-training-test/ielts-general-training-format-reading), [src-28](https://ielts.org/take-a-test/test-types/ielts-general-training-test/ielts-general-training-format-writing).

## TOEIC

| Hồ sơ JSON | Trọng tâm | Nguồn luyện / cấu trúc |
| --- | --- | --- |
| `toeic-listening` | Part 1–4 | [src-13](https://estudyme.com/toeic-testpro/), [src-29](https://www.ets.org/toeic/about/listening-reading.html) |
| `toeic-reading` | Part 5–7 | [src-13](https://estudyme.com/toeic-testpro/), [src-29](https://www.ets.org/toeic/about/listening-reading.html) |
| `toeic-speaking` | Đọc, tả, phản hồi, nêu ý kiến | [src-16](https://estudyme.com/practice/toeic-practice-speaking-writing/), [src-31](https://www.ets.org/toeic/about/speaking-writing.html) |
| `toeic-writing` | Câu, email, bài luận | [src-16](https://estudyme.com/practice/toeic-practice-speaking-writing/), [src-31](https://www.ets.org/toeic/about/speaking-writing.html) |

Lộ trình 650/750/900+ trong bộ này là **Listening/Reading**. Nói và viết cần mục tiêu riêng, không suy ra năng lực từ tổng L/R.

## Nền tảng đi cùng kỹ năng

`skills.json > foundations` có từ vựng, ngữ pháp và phát âm. Các tài nguyên từ vựng/ngữ pháp ở cả hai nền tảng được lập danh mục, còn bài luyện cụ thể vẫn truy cập tại nguồn. [src-10](https://ielts-testpro.com/practice/vocabulary/), [src-11](https://ielts-testpro.com/practice/grammar/), [src-17](https://estudyme.com/practice/toeic-practice-vocabulary/), [src-18](https://estudyme.com/practice/toeic-practice-grammar/).

## Tài nguyên đã lập danh mục

Danh sách dưới đây được tạo từ `resources.json`; tình trạng là kết quả đọc trang, không phải kiểm thử chức năng.

| ID | Trang | Kỳ thi | Khả năng đọc |
| --- | --- | --- | --- |
| res-03 | [Lộ trình học IELTS 6.5, chinh phục tiếng Anh ngay cả khi mất gốc](https://estudyme.com/lo-trinh-hoc-ielts-6-5/) | IELTS | Mô tả công khai |
| res-04 | [IELTS Study Plan for Beginners: How to Reach Band 6.5 and Above](https://ielts-testpro.com/blog/ielts-study-plan-for-beginners/) | IELTS | Mô tả công khai |
| res-05 | [Kinh nghiệm và lộ trình luyện thi IELTS tại nhà từ 0-7+](https://ielts-testpro.com/vi/blog/luyen-thi-ielts-tai-nha/) | IELTS | Mô tả công khai |
| res-06 | [Start IELTS Listening Practice Tests now](https://ielts-testpro.com/practice/listening/) | IELTS | Mô tả công khai |
| res-07 | [Start IELTS Reading Practice Tests now](https://ielts-testpro.com/practice/reading/) | IELTS | Mô tả công khai |
| res-08 | [Start IELTS Speaking Practice Tests now](https://ielts-testpro.com/practice/speaking/) | IELTS | Mô tả công khai |
| res-09 | [Start IELTS Writing Practice Tests now](https://ielts-testpro.com/practice/writing/) | IELTS | Mô tả công khai |
| res-10 | [Start IELTS Vocabulary Practice Tests now](https://ielts-testpro.com/practice/vocabulary/) | IELTS | Mô tả công khai |
| res-11 | [Start IELTS Grammar Practice Tests now](https://ielts-testpro.com/practice/grammar/) | IELTS | Mô tả công khai |
| res-12 | [IELTS preparation roadmap](https://ielts-testpro.com/learning-path/) | IELTS | Chỉ phần khung |
| res-13 | [Nền tảng luyện thi TOEIC online 2026](https://estudyme.com/toeic-testpro/) | TOEIC | Mô tả công khai |
| res-14 | [Lộ trình học TOEIC từ con số 0-990 cho người mất gốc](https://estudyme.com/lo-trinh-hoc-toeic-tu-con-so-0-990/) | TOEIC | Mô tả công khai |
| res-15 | [Cách Tính Điểm TOEIC Mới Nhất, Chính Xác Và Dễ Hiểu Nhất](https://estudyme.com/tinh-diem-toeic/) | TOEIC | Mô tả công khai |
| res-16 | [Luyện Thi TOEIC Speaking Writing Online Có Chấm Điểm](https://estudyme.com/practice/toeic-practice-speaking-writing/) | TOEIC | Mô tả công khai |
| res-17 | [Học từ vựng TOEIC online theo chủ đề miễn phí](https://estudyme.com/practice/toeic-practice-vocabulary/) | TOEIC | Mô tả công khai |
| res-18 | [Luyện ngữ pháp TOEIC online miễn phí](https://estudyme.com/practice/toeic-practice-grammar/) | TOEIC | Mô tả công khai |
| res-19 | [Học TOEIC với lộ trình hóa cá nhân](https://estudyme.com/learning-path-toeic/) | TOEIC | Chỉ phần khung |
| res-20 | [Đề Thi Thử TOEIC Online - Full Test Có Chấm Điểm](https://estudyme.com/test/toeic-test-full-test/) | TOEIC | Mô tả công khai |
| res-21 | [Free IELTS Online Exam 2026](https://ielts-testpro.com/full-test/) | IELTS | Mô tả công khai |
| res-22 | [IELTS scoring in detail](https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail) | IELTS | Mô tả công khai |
| res-28 | [IELTS General Training: Writing test format](https://ielts.org/take-a-test/test-types/ielts-general-training-test/ielts-general-training-format-writing) | IELTS | Mô tả công khai |
| res-30 | [TOEIC Listening and Reading Test](https://www.eu.ets.org/toeic/about/listening-reading.html) | TOEIC | Mô tả công khai |
| res-31 | [About the TOEIC Speaking and Writing Tests](https://www.ets.org/toeic/about/speaking-writing.html) | TOEIC | Mô tả công khai |
