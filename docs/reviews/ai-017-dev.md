# AI-017: một agent, ba phiếu và tổ ba worker (dev, 1 lần chạy)

Lượt chạy thật · claude-sonnet-5-6 · effort low · prompt `94ca6cbe4610`.

| Phương án | Tìm được lỗi | Đúng loại | Báo nhầm câu sạch | Chuyển người | Lượt gọi | Token | USD | Thời gian | Worker lỗi |
| --- | --- | --- | --- | ---: | ---: | --- | --- | ---: | ---: |
| A. Một agent | 8/8 (100.0%) | 8/8 | 1/4 (25.0%) | 0 | 6 | 21455 (1.00x) | 0.094 (1.00x) | 33 s | 0 |
| B. Ba phiếu | 8/8 (100.0%) | 8/8 | 1/4 (25.0%) | 0 | 18 | 64376 (3.00x) | 0.283 (2.99x) | 34 s | 0 |
| C. Ba worker | 8/8 (100.0%) | 8/8 | 0/4 (0.0%) | 0 | 12 | 34313 (1.60x) | 0.144 (1.53x) | 25 s | 0 |

| Ngưỡng chốt trước | Kết quả |
| --- | --- |
| C tìm nhiều hơn A ít nhất 10 điểm | Không đạt (0.0) |
| C báo nhầm không hơn A quá 5 điểm | Đạt (-25.0) |
| C không thua B | Đạt (0.0) |

- A bỏ sót: không. Báo nhầm: d3-1.
- B bỏ sót: không. Báo nhầm: d3-1.
- C bỏ sót: không. Báo nhầm: không.

Tổng lượt gọi model: 30. A là lần đầu trong ba lần của B, nên chi phí của A đã nằm trong B.
