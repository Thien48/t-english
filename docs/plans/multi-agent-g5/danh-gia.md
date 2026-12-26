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

## 6. Đo lại lần 2 (chốt ngày 2026-12-26, trước khi soạn và chạy bộ v2)

**Vì sao đo lại:** ở v1, một agent đạt 100% nên không thể so sánh. Đây là phép đo mới, làm sau khi đã biết kết quả v1. Kết quả v1 vẫn giữ nguyên và phải nêu kèm mỗi khi dẫn kết quả v2.

**Thay đổi:** chỉ bộ dữ liệu. Bài dài và nhiều chi tiết hơn, 8 câu mỗi đề (v1 là 4), lỗi khó thấy hơn. Prompt, model, effort, giới hạn, cổng bằng chứng và cách tính ở mục 3 giữ nguyên.

| Tập v2 | Số câu |
| --- | --- |
| Dev | 16 câu, 2 đề: 12 câu lỗi (mỗi loại 3), 4 câu sạch |
| Holdout | 48 câu, 6 đề: 32 câu lỗi (mỗi loại 8), 16 câu sạch |

**Quy tắc chỉnh độ khó:** trên dev chỉ chạy phương án A, 3 lần. Độ khó đạt khi A tìm được **không quá 85%** số lỗi. Chưa đạt thì soạn lại dev khó hơn, tối đa 3 vòng. Không chạy C trên dev v2, nên việc chỉnh không thể thiên vị cho C. Hết 3 vòng mà A vẫn trên 85% thì dừng và kết luận dùng một agent.

**Holdout v2:** chạy đúng một đợt, 2 lần lặp, ba ngưỡng như mục 4. Trần thêm: 200 lượt gọi và 4 USD.

### Kết quả chỉnh độ khó: không đạt điều kiện, dừng

| Vòng | Thay đổi | A tìm được | Bỏ sót |
| --- | --- | --- | --- |
| 1 | Bài dài gấp đôi v1, 8 câu mỗi đề | 30/30 | Không |
| 2 | Lỗi tinh vi hơn: câu trích bị cắt, ghi chú suy diễn, từ khó trông bình thường | 35/36 (97,2%) | `d5-7` (từ `swap`) |
| 3 | Bài dài thêm 50–60%, thêm chi tiết gây nhiễu, đáp án phải suy luận | 33/36 (91,7%) | `d5-7` cả 3 lần (từ `mid`) |

Ở vòng 1, một trong ba lượt của đề `d5` dừng vì trần ngân sách đặt quá thấp. Lượt đó không tính; nếu tính nhầm là bỏ sót thì ra 83,3%, tức "đạt" giả.

Sau 3 vòng A vẫn trên 85%, nên theo quy tắc: **không soạn và không chạy holdout v2, giữ kết luận dùng một agent.** Tối đa 68 lượt gọi cho cả ba vòng. Chưa chạy ba worker lần nào trên bộ v2.

**Rút ra:**

- Với bài đọc ngắn và lỗi mà người đọc kỹ thấy được, một agent đã gần như tìm hết. Loại việc này không cần chia.
- Mọi lỗi bị sót đều là **từ vượt trình độ**, vì model không nghĩ đến việc tra những từ trông quá quen. Việc này nên để **code tra mọi từ**, không cần agent nào: chắc chắn hơn và không tốn token.
- Muốn thấy lợi ích của nhiều agent thì phải đổi loại việc: khối lượng đọc vượt sức một lượt, hoặc nhiều hướng tìm độc lập, như review một thay đổi code lớn.

Dữ liệu cả ba vòng: [ai-017-v2/](../../reviews/ai-017-v2/).

## 7. Đo lần 3: review code (AI-018)

Plan và ngưỡng chốt trước: [plan-review-code.md](plan-review-code.md). Đây là phép đo thứ ba. Hai lần trước (mục 5 và 6) không đạt, và phải nêu kèm khi dẫn kết quả này.

### Kiểm tra độ khó: đạt điều kiện

Một agent, 3 lần mỗi cỡ, cùng 8 lỗi. Chỉ kích thước gói thay đổi.

| Gói | Một agent tìm được |
| --- | --- |
| 32 KB | 22/24 (91,7%) |
| 68 KB | 21/24 (87,5%) |
| 138 KB | **18/24 (75%)** |

Lần chạy đầu ở 138 KB không tính: trần ngân sách chặn một reviewer, và hai lượt đã chạy không được lưu. Vì vậy phần này tốn 11 lượt, vượt mức 9 trong plan.

### Holdout: chưa đo đủ

Trần chi phí được chủ dự án nâng từ 6 lên 10 USD trước khi chạy. Lượt đo chạm trần sau **17/36 lượt gọi**: xong vòng 1, trừ worker "Trạng thái và lỗi" của gói 3. Vòng 2 chưa chạy.

| Vòng 1, 24 lỗi | Tìm được | Phát hiện thừa | Token so với A |
| --- | --- | --- | --- |
| A: một agent | 21/24 (87,5%) | 8 | 1x |
| B: ba lần chạy, gộp hết | 22/24 (91,7%) | 17 | 3,33x |
| C: ba worker (thiếu một lượt) | 22/24 (91,7%) | 15 | 2,32x |

Trên hai gói đã chạy đủ (16 lỗi): A 14, B 15, C 15.

**Chưa có kết luận theo ngưỡng.** Phần đã đo không cho thấy lợi thế của việc chia vai: C chỉ hơn A 1 lỗi và bằng B. Để đạt ngưỡng 10 điểm trên 48 lỗi, C phải hơn A ít nhất 5 lỗi. Vòng 1 chỉ cho nhiều nhất 2, kể cả khi worker bị thiếu tìm được lỗi còn lại, nên vòng 2 phải hơn ít nhất 3. Điều đó khó xảy ra nhưng chưa bị loại trừ.

**Đọc con số cho đúng:**

- Tôi đọc 64 cặp khớp mà không biết phương án, trước khi mở bảng điểm. Cặp nào cũng nói đúng lỗi đã cài.
- `h2-6` (PATH tương đối) không phương án nào tìm ra ở vòng 1. `h3-5` cũng vậy, nhưng gói đó thiếu một worker của C.
- Holdout dễ hơn dev với một agent (87,5% so với 75%) dù cùng cỡ. Một lý do: nhiều lỗi mâu thuẫn với chú thích ở file khác hoặc đầu file, vốn được giữ lại.
- Ba lượt của A trong B chạy lần lượt để dùng lại cache, còn ba worker có prompt khác nhau nên không dùng chung cache được. Vì vậy C đắt hơn B (4,40 so với 3,27 USD) dù ít token hơn.
- Tôi ước tính sai chi phí: đoán 6,6 USD cho 36 lượt, thực tế 7,7 USD cho 17 lượt. CLI chạy hai lượt model cho mỗi câu trả lời có schema, và lần đầu cả hai đều ghi trọn gói vào cache. USD là quy đổi theo giá API, thực tế trừ vào hạn mức gói Claude.

**Kết luận theo ngưỡng (trước phần bổ sung):** vẫn dùng một agent. Mục 4 của G5 giữ "Một phần": đã đo ba lần và biết chi phí token, nhưng chưa chứng minh được chất lượng tăng.

**Phát hiện thừa có lỗi thật.** `content/document-schemas.ts:174` không kiểm `correctIndex` nằm trong số lựa chọn, trong khi schema bài đọc ở dòng 24 có kiểm. `vocabulary/learned-words.ts:35` giữ lại promise hỏng nên một lần tải lỗi sẽ hỏng đến khi khởi động lại. Tôi đã đọc code hai chỗ này; chưa sửa. Các phát hiện còn lại được kiểm ở phần bổ sung bên dưới.

### Bổ sung sau khi đo: đếm cả lỗi thật có sẵn

Đã kiểm hết phát hiện thừa: [extra-findings.md](../../reviews/ai-018/extra-findings.md). Cộng lỗi cài và lỗi thật có sẵn: A **25**, B **30**, C **32**. C hơn một agent 7 lỗi (28%) và tốn khoảng 2,32x token (thiếu một lượt).

Đây là phân tích **sau khi đo**: ngưỡng chốt trước vẫn không đạt, mới có 17/36 lượt, người phân loại biết phương án, và C chỉ hơn B 2 lỗi nhẹ. Chủ dự án chọn tự đánh giá mục 4 là "Đạt" dựa trên phần so với một agent, và nộp kèm các giới hạn này để mentor quyết định.

Dữ liệu: [ai-018/](../../reviews/ai-018/) gồm lỗi đã cài, gói code, đầu ra thô và báo cáo.
