# AI-017: một agent, ba phiếu và tổ ba worker (holdout, 2 lần chạy)

Lượt chạy thật · claude-sonnet-5-6 · effort low · prompt `94ca6cbe4610`.

| Phương án | Tìm được lỗi | Đúng loại | Báo nhầm câu sạch | Chuyển người | Lượt gọi | Token | USD | Thời gian | Worker lỗi |
| --- | --- | --- | --- | ---: | ---: | --- | --- | ---: | ---: |
| A. Một agent | 48/48 (100.0%) | 48/48 | 0/24 (0.0%) | 0 | 32 | 116457 (1.00x) | 0.453 (1.00x) | 190 s | 0 |
| B. Ba phiếu | 48/48 (100.0%) | 48/48 | 0/24 (0.0%) | 0 | 98 | 354312 (3.04x) | 1.368 (3.02x) | 208 s | 0 |
| C. Ba worker | 48/48 (100.0%) | 48/48 | 0/24 (0.0%) | 0 | 71 | 206332 (1.77x) | 0.721 (1.59x) | 144 s | 0 |

| Ngưỡng chốt trước | Kết quả |
| --- | --- |
| C tìm nhiều hơn A ít nhất 10 điểm | Không đạt (0.0) |
| C báo nhầm không hơn A quá 5 điểm | Đạt (0.0) |
| C không thua B | Đạt (0.0) |

- A bỏ sót: không. Báo nhầm: không.
- B bỏ sót: không. Báo nhầm: không.
- C bỏ sót: không. Báo nhầm: không.

Tổng lượt gọi model: 169. A là lần đầu trong ba lần của B, nên chi phí của A đã nằm trong B.
