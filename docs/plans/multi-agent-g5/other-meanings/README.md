# Plan: cải thiện "Other meanings" (VOCAB-025)

Ngày 2026-12-26. Trạng thái: **hoàn thành**. Bản mới đã được duyệt và nằm trên nhánh `wip/vocab-025`, chưa merge vào `main`. Kết quả: [so-sanh](so-sanh/README.md).

## Mục tiêu

1. Cải thiện thật phần "Các nghĩa khác" trong sổ từ vựng, từ API đến màn hình.
2. So sánh hai cách làm trên cùng một việc:
   - **Cách A:** một agent tự rà soát, sửa và viết test.
   - **Cách B:** ba agent rà soát song song (API, UX, test case), rồi một agent tổng hợp và sửa.

## So sánh công bằng

- Cùng commit `b690d30`, cùng Sonnet 5.6, cùng mức suy luận medium, mỗi cách một thư mục riêng.
- Phần rà soát chạy 2 lần mỗi cách. Phần sửa code chạy 1 lần mỗi cách.
- Bộ đối chiếu được viết và khóa trước khi agent chạy. Agent không được xem.
- Người viết bộ đối chiếu cũng là người chấm, nên phát hiện nằm ngoài bộ phải được đọc lại trong code trước khi tính là lỗi thật.

## Phải giữ nguyên

- Nghĩa tiếng Việt cho mọi ngôn ngữ giao diện ([api-contracts.md](../../../api-contracts.md), mục "Additional dictionary senses").
- Hình dạng API, mã nghĩa, đăng nhập và giới hạn lượt gọi.
- Không thêm thư viện, không migration.

## Kiểm tra

Test đối chiếu, unit test, lint, typecheck, build, test trình duyệt của sổ từ vựng, và test server trên PostgreSQL tạm.

## Giới hạn

Mỗi cách chỉ sửa code một lần trên một đề tài. Kết quả là một ví dụ thực tế, không phải kết luận chung.
