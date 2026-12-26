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

### Dev (12 câu, 1 lần, 2026-12-26)

| | Tìm được lỗi | Báo nhầm câu sạch | Token so với A |
| --- | --- | --- | --- |
| A | 8/8 | 1/4 | 1x |
| B | 8/8 | 1/4 | 3,00x |
| C | 8/8 | 0/4 | 1,60x |

- **Dấu hiệu chạm trần:** A đã tìm hết lỗi. Nếu holdout cũng vậy thì C không thể hơn A 10 điểm. Ngưỡng ở mục 4 vẫn giữ nguyên.
- **Câu báo nhầm `d3-1` là lỗi của bộ dữ liệu:** ghi chú viết "chị/em gái chỉ biết sau này", bài không nói vậy. Đã sửa `d3-1`, và sửa `h7-1` có cùng kiểu lỗi, **trước khi holdout được chạy lần nào**. Số dev ở trên là của bản trước khi sửa.
- Prompt không chỉnh thêm sau dev, và đã khoá bằng mã băm trong [ai-017-prompt-lock.txt](../../reviews/ai-017-prompt-lock.txt).
- Chi tiết: [báo cáo](../../reviews/ai-017-dev.md), [nhật ký quyết định](../../reviews/ai-017-dev-decisions.jsonl).

### Holdout

36 câu, 2 lần chạy, 2026-12-26, prompt đã khoá. Không worker nào lỗi.

| | Tìm được lỗi | Báo nhầm câu sạch | Token | Chi phí | Thời gian |
| --- | --- | --- | --- | --- | --- |
| A | 48/48 | 0/24 | 1x | 0,45 USD | 190 s |
| B | 48/48 | 0/24 | 3,04x | 1,37 USD | 208 s |
| C | 48/48 | 0/24 | **1,77x** | 0,72 USD (1,59x) | **144 s** |

| Ngưỡng ở mục 4 | Kết quả |
| --- | --- |
| C hơn A ít nhất 10 điểm | **Không đạt** (0 điểm) |
| Báo nhầm không tăng quá 5 điểm | Đạt |
| Không thua B | Đạt |

**Kết luận: với bài này, dùng một agent.** Ba worker cho cùng chất lượng mà tốn hơn 77% token. Lợi ích duy nhất thấy được là nhanh hơn khoảng 24%.

**Đọc con số cho đúng:**

- **Phép đo chạm trần.** A đã đạt 100% nên không phương án nào có thể hơn. Kết quả nói rằng bộ đề này không cần nhiều agent; nó không chứng minh nhiều agent vô ích với đề khó hơn.
- Lỗi do AI cài, mỗi câu một lỗi khá rõ, và mỗi đề chỉ có 4 câu. Đề thật có thể khó hơn.
- Chủ dự án yêu cầu chạy holdout nhưng chưa xác nhận đã đọc từng nhãn trong [ai-017-labels.md](../../reviews/ai-017-labels.md).
- Dự đoán token 3x là sai: thực tế 1,77x, vì mỗi worker viết ít hơn.
- Các worker không mâu thuẫn lần nào. Cổng bằng chứng loại một nhận định: worker báo từ "apprentices" quá khó, nhưng không có kết quả tra cho đúng dạng từ đó (`h8-1`).

**Muốn đo lại cho có ý nghĩa:** cần bộ đề mà một agent bắt đầu bỏ sót, ví dụ 8 câu mỗi đề, bài dài hơn, hoặc lỗi lấy từ đề AI soạn thật. Đó là một phép đo mới, với ngưỡng chốt lại từ đầu và ghi rõ lý do đổi.

Chi tiết: [báo cáo](../../reviews/ai-017-holdout.md), [nhật ký quyết định](../../reviews/ai-017-holdout-decisions.jsonl), [đầu ra thô](../../reviews/ai-017-holdout-runs.jsonl).
