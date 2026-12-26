# AI-018: so sánh review code (holdout)

Model: claude-sonnet-5-6; prompt: 727cc67f32abe070a8c517dedb2f6f59495eeff0bb32de831dcd570bf8c5ee47; lượt gọi: 17.

**Chưa hoàn tất; không dùng để kết luận.**

| Phương án | Tìm được | Phát hiện thừa | Lượt model | Token | USD | Thời gian | Reviewer lỗi |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 21/24 (87.5%) | 8 | 3 | 429069 | 1.896 | 234.4 s | 0 |
| B | 22/24 (91.7%) | 17 | 9 | 1428220 | 3.274 | 760.4 s | 0 |
| C | 22/24 (91.7%) | 15 | 9 | 995354 | 4.397 | 525.2 s | 1 |

| Ngưỡng | Kết quả |
| --- | --- |
| C hơn A ít nhất 10 điểm | Không đạt |
| C thừa không quá 1,5 lần A | Không đạt |
| C không dưới B | Đạt |

Kết luận: Chưa đủ dữ liệu.
