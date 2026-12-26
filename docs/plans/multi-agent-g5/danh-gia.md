# Đánh giá G5: ba worker có hơn một agent không

Viết ngày 2026-12-26, **trước khi có code chạy và trước khi có số đo**. Mục 1–4 không sửa theo kết quả. Kết quả ghi ở mục 5.

## 1. Ba phương án

| | Cách chạy | Vai trò |
| --- | --- | --- |
| A | Một agent soát cả 4 loại lỗi trong một lần | Mốc so sánh |
| B | Ba lần chạy độc lập của A, mỗi loại lỗi lấy đa số 2/3 | Tách "nhiều agent" khỏi "nhiều token" |
| C | Ba worker chuyên trách và bước gộp | Phương án cần chứng minh |

Lần chạy A chính là lần đầu trong ba lần của B.

**Công bằng:** cùng model `claude-sonnet-5-6`, cùng effort, cùng tool `find_word`, cùng giới hạn lượt, và cùng một cổng kiểm bằng chứng. Nhận định không có bằng chứng bị loại ở cả ba phương án.

## 2. Bộ dữ liệu

48 câu trên 12 đoạn văn. Dev 12 câu để chỉnh prompt. Holdout 36 câu: 24 câu có đúng một lỗi cài sẵn (mỗi loại 6 câu) và 12 câu sạch. Holdout chỉ chạy sau khi khoá prompt, 2 lần.

## 3. Cách tính

- **Câu bị báo:** có ít nhất một mục `defect` hoặc `needs_person`. Chuyển cho người cũng tính là báo, ở cả câu lỗi lẫn câu sạch.
- **Tỉ lệ tìm lỗi (chính):** số câu cài lỗi bị báo / số câu cài lỗi.
- **Tỉ lệ báo nhầm:** số câu sạch bị báo / số câu sạch.
- **Phụ:** tỉ lệ báo đúng loại lỗi; token (gồm cả cache); chi phí; thời gian.
- Phần chưa soát do worker lỗi được tính là **không báo** và nêu riêng.

## 4. Ngưỡng chốt trước

C đáng dùng khi đủ cả ba, tính gộp hai lần chạy holdout:

1. Tỉ lệ tìm lỗi của C hơn A ít nhất 10 điểm phần trăm.
2. Tỉ lệ báo nhầm của C không cao hơn A quá 5 điểm phần trăm.
3. Tỉ lệ tìm lỗi của C không thấp hơn B.

Dự đoán bội số token của C so với A: **3x**.

Không đủ thì kết luận là dùng một agent. Mẫu nhỏ, đề do AI soạn, nên kết quả chỉ là tín hiệu.

## 5. Kết quả

Chưa đo.
