# Lộ trình tiếng Anh: Nền tảng → TOEIC 450 / IELTS 4.0–4.5 → TOEIC 650 / IELTS 6.5

Ngày lập: **18/11/2026**. Trạng thái: **kế hoạch**, chưa triển khai sản phẩm. Các tính năng tương ứng nằm trong [feature_list.json](feature_list.json) với trạng thái `pending`. Kế hoạch này không cấp quyền commit, migration hay thay đổi lưu trữ; mỗi tính năng vẫn theo `AGENTS.md` (một tính năng một lần, có bằng chứng kiểm chứng).

Đầu vào: bộ nghiên cứu [estudyme-research](../estudyme-research/README.md) (32 nguồn, 6 lộ trình, 8 hồ sơ kỹ năng) cùng các nguồn chuẩn bổ sung ở [mục 9](#9-nguồn). Nhãn dùng trong tài liệu:

- **[Chính thức]**: ETS, IELTS, Cambridge, Council of Europe.
- **[eStudyMe]**: tóm tắt từ bài/trang eStudyMe hoặc ielts-testpro.
- **[Biên tập]**: lựa chọn thiết kế của kế hoạch này, cần người dùng/giáo viên duyệt.

## 1. Mốc điểm và trình độ (đã kiểm chứng)

| Mục tiêu | Đối chiếu CEFR | Căn cứ |
| --- | --- | --- |
| TOEIC 450 (L+R) | Khoảng **A2 cao**. Ví dụ L 250 + R 200: cả hai ≥ ngưỡng A2 (L 110, R 115) và < ngưỡng B1 (275) | [Chính thức] ETS mapping |
| IELTS 4.0–4.5 | **B1 thấp**. Thang Cambridge tối thiểu: 4.0 = 142, 4.5 = 147; B1 = 140–159 | [Chính thức] Cambridge |
| TOEIC 650 (L+R) | Khoảng **B1**. Ví dụ L 350 + R 300: ≥ 275 ở cả hai, < ngưỡng B2 (L 400, R 385) | [Chính thức] ETS mapping |
| IELTS 6.5 | **B2 cao, sát C1**. 6.5 = 176 (B2 = 160–179, C1 từ 180); IELTS nói nhiều thí sinh 6.5 ở C1 nhưng một số thấp hơn | [Chính thức] Cambridge, IELTS |
| TOEIC Speaking/Writing | Báo cáo riêng 0–200. Ngưỡng B1: S 120, W 120; A2: S 90, W 70 | [Chính thức] ETS mapping |

Hệ quả thiết kế:

1. **Chặng 1 dùng chung một lõi.** TOEIC 450 và IELTS 4.0–4.5 cùng nằm quanh ranh giới A2/B1. IELTS đòi cả Nói và Viết, nên nhánh IELTS ở chặng cầu nối có thêm bài Viết/Nói.
2. **Chặng 2 phải tách hai nhánh.** TOEIC 650 ≈ B1; IELTS 6.5 ≈ B2 cao, tức cao hơn khoảng **một bậc CEFR**. Nhánh IELTS dài hơn đáng kể. Sản phẩm không được trình bày hai mục tiêu này như tương đương.
3. ETS và IELTS đều dặn không dùng ngưỡng CEFR như điểm cắt cứng. Sản phẩm **không quy đổi IELTS ↔ TOEIC** và **không hứa điểm**.

## 2. Thời lượng ước tính

Cambridge ước tính giờ học có hướng dẫn (guided learning hours, cộng dồn từ đầu): A2 ≈ 180–200, B1 ≈ 350–400, B2 ≈ 500–600 [Chính thức, đọc qua trích dẫn; trang hỗ trợ trả 403 với công cụ đọc]. eStudyMe ước tính TOEIC 0→350 mất 1,5–3 tháng, 350→550 mất 1,5–2 tháng, 550→750 mất 2 tháng. ielts-testpro ước tính 9–12 tháng từ người mới đến 6.5 [eStudyMe].

Quy ước [Biên tập]: **1 unit ≈ 1 tuần ≈ 6,5–7 giờ học** (khoảng 1 giờ/ngày).

| Chặng | Unit | Giờ cộng dồn (ước tính) | 1 giờ/ngày | 2 giờ/ngày |
| --- | --- | --- | --- | --- |
| 1 — Nền tảng → TOEIC 450 / IELTS 4.0–4.5 | U1–U28 | ≈ 190–200 (A2) | ≈ 6,5 tháng | ≈ 3,5 tháng |
| 2T — TOEIC 650 | U29–U52 | ≈ 350–370 (B1) | thêm ≈ 5,5 tháng | thêm ≈ 3 tháng |
| 2I — IELTS 6.5 | U29–U72 | ≈ 500+ (B2) và luyện đề | thêm ≈ 10 tháng | thêm ≈ 5 tháng |

Đây là ước tính, không phải cam kết. Người đã có nền bắt đầu ở unit muộn hơn nhờ bài xếp lớp.

## 3. Cấu trúc lộ trình

```
Path ─ Phase (1, 2T, 2I) ─ Stage (1A, 1B, 1C, 2T-a…) ─ Unit (tuần) ─ Lesson theo kỹ năng ─ Item (câu hỏi)
```

### Khung một unit [Biên tập]

| Slot | Nội dung | Thời lượng |
| --- | --- | --- |
| Từ vựng | 25–40 từ theo chủ đề unit và ôn lặp lại | 60 phút |
| Ngữ pháp | 1 điểm ngữ pháp và bài luyện | 45 phút |
| Phát âm | 1 âm, trọng âm hoặc ngữ điệu (chủ yếu ở chặng 1) | 20–30 phút |
| Nghe | 1 bài nghe theo dạng, chép chính tả hoặc shadowing | 60 phút |
| Đọc | 1 bài đọc theo dạng, có bước tìm bằng chứng | 60 phút |
| Nói | 1 nhiệm vụ nói có ghi âm và tự đánh giá | 45 phút |
| Viết | 1 nhiệm vụ viết có checklist | 60 phút |
| Ôn tập | Quiz tổng hợp và sổ lỗi | 30 phút |

Checkpoint sau U4, U8, U12, U16, U20 và U24. Bài thi thử chặng 1 ở U28.

### Chặng 0 — Xếp lớp (ONBOARD-001)

Bài kiểm tra ngắn cho kết quả A0/A1/A2/B1 và gợi ý unit bắt đầu: A0 → U1, A1 → U9, A2 → U21, B1 → chọn nhánh chặng 2 (U29). Người học có thể bỏ qua bài này, chọn tay unit bắt đầu và làm lại bất cứ lúc nào.

### Chặng 1 — Lõi chung (U1–U28)

| Stage | Unit | CEFR | Trọng tâm | Ngữ pháp chính [Biên tập, đối chiếu Core Inventory khi soạn] |
| --- | --- | --- | --- | --- |
| 1A Nền tảng sinh tồn | U1–U8 | A0→A1 | IPA và âm khó với người Việt; số, giờ, ngày, đánh vần; giới thiệu bản thân; biển báo, tin nhắn | be, hiện tại đơn, there is/are, can, mạo từ và số nhiều, giới từ thời gian/nơi chốn, hiện tại tiếp diễn |
| 1B Đời sống và công việc | U9–U20 | A1→A2 | Hội thoại ngắn; mô tả ảnh; hỏi–đáp; email/thông báo ngắn; điền biểu mẫu khi nghe | quá khứ đơn, going to/will, so sánh, đếm được/không đếm được, some/any/much/many, trạng từ tần suất, must/have to/should, and/but/because/so |
| 1C Cầu nối bài thi | U21–U28 | A2→A2+/B1− | Chọn trọng tâm **TOEIC** hoặc **IELTS** (Academic/General Training), đổi được bất cứ lúc nào; làm quen mọi phần thi ở mức dễ, bấm giờ từng phần, bắt đầu ghi sổ lỗi | hiện tại hoàn thành (giới thiệu), câu điều kiện loại 1, bị động cơ bản, mệnh đề quan hệ xác định, từ loại (đuôi -tion/-ment/-ive/-ly) |

Dạng bài trong 1C:

- **TOEIC:** Part 1–2 chú trọng độ chính xác; Part 3–4 bộ ngắn 3 câu, chưa có hình; Part 5 về từ loại, thì, giới từ, liên từ; Part 6 không có câu chèn; Part 7 đoạn đơn. Có thể thêm S/W câu 1–7 (đọc to, tả tranh, trả lời câu hỏi; viết câu theo tranh, email).
- **IELTS:** Listening Section 1–2; Reading đoạn ngắn với T/F/NG và hoàn thành câu; Writing Task 1 (thư General Training hoặc biểu đồ đơn giản Academic) và Task 2 dạng ý kiến có cấu trúc 4 đoạn; Speaking Part 1–2 với thẻ chủ đề.

Từ vựng chặng 1: khoảng 1.000–1.200 từ tích lũy [Biên tập]. Từ được ưu tiên theo tần suất NGSL; cấp độ được đối chiếu với Oxford 3000 (A1–A2) nhưng không nhúng danh sách Oxford.

### Chặng 2T — TOEIC 650 (U29–U52, B1)

| Stage | Unit | Nội dung | Căn cứ |
| --- | --- | --- | --- |
| 2T-a Xây theo từng Part | U29–U40 | Part 2 câu trả lời gián tiếp; Part 3–4 có hình và câu hỏi ý người nói; Part 5 cấp B1; Part 6 có câu chèn; Part 7 đoạn kép/ba; danh sách TSL theo chủ đề công việc | [eStudyMe] chặng 350–550 và 550–750 |
| 2T-b Lịch 8 tuần đến 650 | U41–U48 | U41 chẩn đoán; U42–43 Part 1, 2, 5; U44–45 Part 3, 4, 6, 7; U46–47 bấm giờ và chữa lỗi; U48 đề đầy đủ | [eStudyMe] lịch tám tuần (src-15) |
| 2T-c Sửa lỗi | U49–U52 | Ôn theo sổ lỗi, làm đề lần hai; nhánh S/W tùy chọn với mục tiêu riêng (B1: S 120, W 120) | [Biên tập] |

Từ vựng: NGSL (≈2.800 từ) và TSL (≈1.200 từ). Theo nguồn TSL, hai danh sách này phủ khoảng 98,5% từ trong đề TOEIC.

### Chặng 2I — IELTS 6.5 (U29–U72, B1→B2 cao)

Chọn Academic hoặc General Training tại U29. Reading và Writing Task 1 khác nhau theo biến thể.

| Stage | Unit | Mức | Nội dung |
| --- | --- | --- | --- |
| 2I-a Củng cố B1 | U29–U48 | ≈ 4.5→5.5 | Listening Section 2–3 (map/plan, matching, chọn nhiều đáp án); Reading matching headings và sentence completion; Writing Task 1 với overview và đặc điểm chính; Task 2 đủ 5 dạng đề (opinion, discussion, advantages/disadvantages, problem/solution, two-part); Speaking Part 2 nói đủ 2 phút; Part 3 nêu lý do và ví dụ |
| 2I-b Lên B2 | U49–U64 | ≈ 5.5→6.5 | Section 4 điền note bài giảng; Y/N/NG và suy luận; paraphrase; viết theo 4 tiêu chí chấm công khai; Part 3 thảo luận trừu tượng; ngữ pháp B2 (điều kiện hỗn hợp, mệnh đề rút gọn, danh từ hóa, liên kết) |
| 2I-c Luyện đề | U65–U72 | 6.5 | Đề đầy đủ có bấm giờ (Listening 40 câu/4 phần; Reading 40 câu/60 phút), sổ lỗi, tự rà Writing/Speaking theo band descriptors |

Từ vựng: NGSL và NAWL cho Academic, chủ đề phổ thông cho General Training.

Writing/Speaking cần phản hồi đáng tin cậy [eStudyMe]. Ứng dụng chỉ cung cấp bài mẫu tự soạn, checklist theo tiêu chí công khai và tự đánh giá. Phản hồi AI vẫn ở trạng thái `blocked` (WRITING-002, SPEAKING-002, IPA-003) cho đến khi người dùng duyệt chi phí.

## 4. Danh mục dạng bài: hiện có và còn thiếu

Trạng thái: **Có**, **Một phần**, **Thiếu**. Cấu trúc đề lấy từ ETS/IELTS [Chính thức]. Cột Chặng ghi chặng đưa dạng bài vào [Biên tập].

### Nghe

| Mã | Dạng bài | Đề thi | Chặng | App | Tính năng |
| --- | --- | --- | --- | --- | --- |
| L01 | Phân biệt âm (minimal pairs) | Nền tảng | 1A | Có (IPA quiz) | IPA-004 |
| L02 | Chép chính tả số, giờ, ngày, đánh vần | IELTS S1, TOEIC chi tiết | 1A | Thiếu | LISTENING-009 |
| L03 | Chép chính tả câu | Nền tảng | 1A+ | Có | LISTENING-002 |
| L04 | 10 câu: 5 trắc nghiệm và 5 điền từ | Chung | 1B+ | Có | LISTENING-003 |
| L05 | Shadowing có tự đánh giá | Chung | 1A+ | Một phần (`shadowing-dialog.tsx`) | LISTENING-008 |
| L06 | Mô tả ảnh | TOEIC Part 1 (6 câu) | 1B | Thiếu (cần ảnh tự tạo hoặc có quyền) | LISTENING-009 |
| L07 | Hỏi–đáp | TOEIC Part 2 (25 câu) | 1B | Một phần (1 bộ B1) | LISTENING-009 |
| L08 | Điền biểu mẫu/ghi chú | IELTS S1 | 1B | Thiếu | LISTENING-009 |
| L09 | Hội thoại/bài nói ngắn, 3 câu hỏi | TOEIC Part 3 (39) / Part 4 (30) | 1C | Một phần (3 bộ B1/B2) | LISTENING-009 |
| L10 | Part 3–4 có hình; câu hỏi ý người nói | TOEIC | 2T | Thiếu | LISTENING-010 |
| L11 | Gắn nhãn bản đồ, sơ đồ | IELTS | 2I | Thiếu | LISTENING-010 |
| L12 | Matching; chọn nhiều đáp án | IELTS | 2I | Thiếu | LISTENING-010 |
| L13 | Điền note/bảng/flow-chart bài giảng | IELTS S4 | 2I-b | Thiếu | LISTENING-010 |

### Đọc

| Mã | Dạng bài | Đề thi | Chặng | App | Tính năng |
| --- | --- | --- | --- | --- | --- |
| R01 | Biển báo, tin nhắn ngắn và đúng/sai | Nền tảng | 1A | Một phần | READING-004 |
| R02 | Đoạn văn, trắc nghiệm và tra từ | Chung | 1A+ | Có | READING-001/002 |
| R03 | Hoàn thành câu | TOEIC Part 5 (30) | 1B+ | Thiếu | READING-004 (A2), READING-005 (B1) |
| R04 | Hoàn thành đoạn, có câu chèn | TOEIC Part 6 (16) | 1C/2T | Thiếu | READING-004 (không chèn câu), READING-005 |
| R05 | Đoạn đơn | TOEIC Part 7 (29) | 1C | Một phần (4 bài B1/B2) | READING-004 |
| R06 | Đoạn kép, đoạn ba | TOEIC Part 7 (25) | 2T | Thiếu | READING-005 |
| R07 | True/False/Not Given | IELTS | 1C/2I | Thiếu | READING-004 (nhập môn), READING-005 |
| R08 | Yes/No/Not Given | IELTS | 2I | Thiếu | READING-005 |
| R09 | Matching headings/information/features | IELTS | 2I | Thiếu | READING-005 |
| R10 | Điền câu/tóm tắt/bảng/flow-chart; trả lời ngắn | IELTS | 2I | Thiếu | READING-005 |
| R11 | Đánh dấu bằng chứng sau khi chấm | Chung | 1A+ | Thiếu (cơ chế) | READING-004 |
| R12 | Làm bài có bấm giờ (TOEIC 75 phút, IELTS 60 phút) | Chung | 1C+ | Thiếu | TEST-001 |

### Viết

| Mã | Dạng bài | Đề thi | Chặng | App | Tính năng |
| --- | --- | --- | --- | --- | --- |
| W01 | Sắp xếp từ thành câu | Nền tảng | 1A | Có (WRITING-001, chờ duyệt V2) | WRITING-001 |
| W02 | Dịch Việt→Anh, chấp nhận nhiều đáp án | Nền tảng | 1A–1B | Có (WRITING-001, chờ duyệt V2) | WRITING-001 |
| W03 | Nghe rồi viết lại | Nền tảng | 1A–1B | Có (WRITING-001, chờ duyệt V2) | WRITING-001 |
| W04 | Tin nhắn hoặc email ngắn 40–80 từ có checklist | Nền tảng | 1B | Thiếu | WRITING-003 |
| W05 | Viết câu theo tranh với 2 từ cho sẵn | TOEIC W câu 1–5 | 1B | Thiếu | WRITING-003 |
| W06 | Trả lời email; thư | TOEIC W câu 6–7; IELTS GT Task 1 (≥150 từ) | 1C | Thiếu | WRITING-003 |
| W07 | Mô tả biểu đồ/quy trình | IELTS Academic Task 1 (≥150 từ) | 1C/2I | Thiếu | WRITING-003 |
| W08 | Bài luận quan điểm | TOEIC W câu 8 (khoảng 300 từ); IELTS Task 2 (≥250 từ) | 1C/2 | Thiếu | WRITING-003 |
| W09 | Chữa bài bằng AI | — | — | Chặn do chi phí | WRITING-002 |

### Nói

| Mã | Dạng bài | Đề thi (chuẩn bị/nói) | Chặng | App | Tính năng |
| --- | --- | --- | --- | --- | --- |
| S01 | Đọc to | TOEIC S câu 1–2 (45 s/45 s) | 1A+ | Một phần (teleprompter, speaking lab) | SPEAKING-003 |
| S02 | Tả tranh | TOEIC S câu 3–4 (45 s/30 s) | 1B | Thiếu | SPEAKING-003 |
| S03 | Trả lời câu hỏi cá nhân | TOEIC S câu 5–7 (15/15/30 s); IELTS Part 1 | 1B | Một phần (3 chủ đề) | SPEAKING-003 |
| S04 | Trả lời theo thông tin cho sẵn | TOEIC S câu 8–10 | 2T | Thiếu | SPEAKING-003 |
| S05 | Nêu ý kiến | TOEIC S câu 11 (45 s/60 s) | 1C/2 | Thiếu | SPEAKING-003 |
| S06 | Thẻ chủ đề | IELTS Part 2 (1 phút chuẩn bị, nói tối đa 2 phút) | 1C | Thiếu | SPEAKING-003 |
| S07 | Thảo luận | IELTS Part 3 | 2I | Thiếu | SPEAKING-003 |
| S08 | Chấm phát âm tự động | — | — | Chặn do chi phí | IPA-003, SPEAKING-002 |

### Nền tảng và đánh giá

| Mã | Dạng bài | App | Tính năng |
| --- | --- | --- | --- |
| F01 | Bảng IPA và quiz | Có | IPA-001/004 |
| F02 | Trọng âm từ, trọng âm câu, nối âm | Thiếu | IPA-009 |
| F03 | Ngữ pháp theo cấp | Thiếu (chưa có mục Grammar) | GRAMMAR-001, GRAMMAR-002 |
| F04 | Bộ từ theo cấp và chủ đề | Thiếu (mới có sổ từ cá nhân) | VOCAB-009, VOCAB-010 |
| F05 | Ôn lặp lại ngắt quãng (spaced repetition) | Thiếu | VOCAB-008 |
| F06 | Sổ lỗi | Thiếu | TEST-001 |
| F07 | Xếp lớp | Thiếu | ONBOARD-001 |
| F08 | Checkpoint và thi thử | Thiếu | TEST-001, COURSE-004, COURSE-005 |

Thời gian chuẩn bị/nói của TOEIC S/W lấy từ ETS. Khi triển khai SPEAKING-003, kiểm tra lại các con số này trên trang ETS hiện hành.

## 5. Nguyên tắc nội dung và bản quyền

1. **Chỉ dùng nội dung tự soạn**, theo đúng mô tả cấu trúc đề công khai của ETS/IELTS. Không sao chép câu hỏi, đáp án, audio hay ảnh của eStudyMe, ielts-testpro hoặc đề mẫu ETS/IELTS ([chính sách bản quyền eStudyMe](https://estudyme.com/copyright/)).
2. Mỗi item ghi: ID ổn định, kỹ năng, nhãn đề thi (Part/Task/Section và biến thể), cấp CEFR, đáp án và các đáp án chấp nhận, giải thích EN/VI/ES, đoạn bằng chứng, nguồn gốc (`original` hoặc `format-adapted`), quyền với tài sản bên thứ ba và trạng thái duyệt.
3. **Danh sách từ:** NGSL/TSL/NAWL dùng giấy phép CC BY-SA 4.0, nên phải ghi công và tuân điều khoản chia sẻ tương tự với dữ liệu phái sinh. Cần người dùng quyết định trước khi nhúng (VOCAB-009). Oxford 3000/5000 (© OUP) và English Vocabulary Profile chỉ dùng làm tham chiếu khi gán cấp, không nhúng.
4. **Audio:** bài nghe chính dùng bản thu giọng người có quyền rõ ràng (xem [quy trình soạn bài nghe](listening-authoring.md)). Bài kiểu đề thi được phép dùng giọng tổng hợp của trình duyệt nếu ghi rõ, như `toeic-listening.ts` đang làm. Hạn chế: giọng phụ thuộc thiết bị và thiếu sự đa dạng giọng mà IELTS có. Ghi hạn chế này cho từng bộ bài; thu âm giọng người là việc nội dung về sau.
5. **Ảnh** (TOEIC Part 1, Speaking câu 3–4, Writing câu 1–5): ảnh hoặc minh họa tự tạo, hoặc ảnh CC0/có giấy phép, có ghi xuất xứ.
6. **Điểm:** không hiển thị điểm TOEIC hoặc band IELTS dự đoán từ bài ngắn. Thi thử chỉ hiện số câu đúng theo phần và mức sẵn sàng (Chưa đạt / Gần đạt / Sẵn sàng). Ngưỡng của mức sẵn sàng là lựa chọn biên tập và phải được ghi rõ là vậy. Nói/Viết chỉ có tự đánh giá theo tiêu chí công khai.

## 6. Tiêu chuẩn kiểm chứng

Mỗi tính năng nội dung phải đạt đủ năm tầng dưới đây trước khi `completed`. Tầng 5 là tùy chọn.

1. **Validator tự động** (COURSE-002): ID duy nhất; đáp án nằm trong các lựa chọn; đoạn bằng chứng có thật trong bài đọc/transcript; đủ giải thích ba ngôn ngữ; nhãn đề thi/CEFR hợp lệ; số từ đúng giới hạn nhiệm vụ; tài sản có thông tin quyền; không xuất bản item chưa duyệt.
2. **Kiểm thử hành vi:** unit test cho bộ chấm, chuẩn hóa đáp án, bộ đếm giờ và mức sẵn sàng; e2e cho từng dạng bài; khách và người đăng nhập.
3. **Rà soát giao diện** theo `tenglish-ui-rules`, gồm các kiểm tra mới về lượng cuộn, vùng sticky và nút trên mobile (mục 8).
4. **Duyệt nội dung từng item** bởi người dùng hoặc người có chuyên môn được nêu tên: đáp án, giải thích, cấp độ, độ khớp với cấu trúc đề. Ghi người duyệt, số item và lỗi tìm thấy.
5. **Đo kết quả học (tùy chọn, về sau):** so mức sẵn sàng trong app với kết quả đề luyện độc lập hoặc kỳ thi thật của người học thử. Chỉ ghi khi đã thực sự đo.

Bằng chứng tuân quy tắc Harness: `git rev-parse HEAD` thật, thời điểm, lệnh, dấu vân tay diff khi cây làm việc bẩn. Không ghi kết quả chưa chạy.

## 7. Mốc triển khai và bản đồ tính năng

| Mốc | Tính năng (thứ tự đề xuất) | Kết quả |
| --- | --- | --- |
| M0 Nền móng | UI-010 → COURSE-002 → ONBOARD-001 → PROGRESS-005 (STRICT, cần duyệt việc đổi quy tắc chuỗi ngày) | Màn học gọn, mô hình dữ liệu, xếp lớp, ghi nhận hoàn thành |
| M1 Chặng 1A–1B | GRAMMAR-001, VOCAB-009, LISTENING-009, READING-004, WRITING-001, LISTENING-008, IPA-009 → COURSE-001 | Lộ trình U1–U20 dùng được |
| M2 Cầu nối 1C | SPEAKING-003, WRITING-003, TEST-001 → COURSE-003 | **Hoàn thành chặng 1: TOEIC 450 / IELTS 4.0–4.5** |
| M3 Nền chặng 2 | GRAMMAR-002, LISTENING-010, READING-005, VOCAB-008 (STRICT), VOCAB-010 | Dạng bài B1–B2 |
| M4 Hai nhánh | COURSE-004 (TOEIC 650), COURSE-005 (IELTS 6.5) | **Hoàn thành chặng 2** |

Quyết định cần người dùng:

- **D1:** Duyệt việc cho bài học tĩnh được tính vào chuỗi ngày (PROGRESS-005). Điều này đảo quy tắc hiện tại trong `FE/src/features/reading/catalog.ts`.
- **D2:** Cách xử lý giấy phép CC BY-SA cho NGSL/TSL/NAWL.
- **D3:** Audio kiểu đề thi: chấp nhận giọng trình duyệt có ghi rõ, hay đầu tư thu âm giọng người.
- **D4:** Biến thể IELTS mặc định (Academic hay General Training).
- **D5:** Giữ phản hồi AI ở trạng thái blocked (hiện tại) hay duyệt chi phí.
- **D6:** Nơi lưu nội dung (CONTENT-002): đã quyết định 2026-11-23, chuyển bài 4 kỹ năng vào DB (ADR 0006).

## 8. Quy tắc giao diện: ít cuộn, nút thuận tay, header cố định

Quy tắc đầy đủ nằm ở [layout rules: Scroll economy](../.agents/skills/tenglish-ui-rules/references/layout-rules.md#scroll-economy-sticky-regions-and-mobile-actions) và [learning patterns: Exam-format practice](../.agents/skills/tenglish-ui-rules/references/learning-ui.md#exam-format-practice-and-learning-path). Tóm tắt:

- **Một câu một màn:** bộ từ 2 câu trở lên hiện từng câu (hoặc từng nhóm câu dùng chung đề) với bước x/y, nút Trước/Sau và lưới chọn câu. Ở 375×667 cỡ chữ M, câu hiện tại nằm gọn giữa thanh bài học và thanh nút, bấm "Câu tiếp" không làm trang cuộn; ở 1440×900 cả phiên học không cuộn trang.
- **Bài có đoạn văn/transcript:** từ 1024px trở lên chia hai cột cuộn độc lập. Trên mobile có công tắc sticky "Bài đọc | Câu hỏi", mỗi bên giữ vị trí cuộn.
- **Vùng sticky tối đa ba lớp:** header chung (UI-009), thanh bài học (quay lại, tên bài, bước, đồng hồ, mini-player) và thanh hành động dưới đáy trên mobile. Tổng chiều cao ≤ 30% màn 375×667. Phần tử đang focus không bị che (WCAG 2.2 SC 2.4.11).
- **Nút trên mobile:** nút chính (Kiểm tra/Tiếp/Nộp/Ghi âm) nằm ở thanh đáy trong vùng ngón cái, cao ≥ 48px, có tính đến safe area. Các nút cách nhau ≥ 8px. Nút thoát/xóa tách xa nút chính. Bàn phím ảo không che ô đang nhập.
- **Phản hồi tại chỗ:** kết quả hiện ngay cạnh câu vừa làm và nút tiếp theo. Kết quả bài làm đưa tóm tắt lên trước, rồi ôn từng câu sai theo bước.

## 9. Nguồn

Nguồn bổ sung, truy cập ngày 18/11/2026:

- ETS — [Mapping the TOEIC tests on the CEFR](https://www.ets.org/pdfs/toeic/toeic-mapping-cefr-reference.pdf) (PDF © 2025, đã đọc toàn văn): L 60/110/275/400/490, R 60/115/275/385/455, S 50/90/120/160/180, W 30/70/120/150/180 cho A1–C1. Đây là hướng dẫn, không phải điểm cắt cứng.
- Cambridge — [A guide to setting your admissions requirements](https://www.cambridgeenglish.org/images/461624-cambridge-english-qualifications-a-guide-to-setting-your-admissions-requirements.pdf) (đã đọc): IELTS 4.0 = 142, 4.5 = 147, 5.0 = 154, 5.5 = 162, 6.0 = 169, 6.5 = 176, 7.0 = 185; B2 = 160–179. Xem thêm [Comparing scores to IELTS](https://www.cambridgeenglish.org/Images/461626-cambridge-english-qualifications-comparing-scores-to-ielts.pdf).
- IELTS — [IELTS and the CEFR](https://ielts.org/organisations/ielts-for-organisations/compare-ielts/ielts-and-the-cefr): 6.5 nằm sát ngưỡng C1; band 5 không rõ là B1 hay B2; không có tương đương chính xác.
- IELTS — [Writing band descriptors (cập nhật 05/2023)](https://ielts.org/cdn/ielts-guides/ielts-writing-band-descriptors.pdf); Speaking descriptors (bản công khai, [bản sao của Cambridge](https://assets.cambridgeenglish.org/webinars/ielts-speaking-band-descriptors.pdf); đối chiếu lại trên ielts.org khi dùng).
- Cambridge — [Guided learning hours](https://support.cambridgeenglish.org/hc/en-gb/articles/202838506-Guided-learning-hours) (trang trả 403 với công cụ; số liệu A2 180–200, B1 350–400, B2 500–600 lấy qua trích dẫn tìm kiếm).
- ETS — [TOEIC L&R examinee handbook](https://www.eu.ets.org/pdfs/toeic/toeic-listening-reading-test-examinee-handbook.pdf): số câu theo Part (6/25/39/30/30/16/54; Part 7 gồm 29 câu đoạn đơn và 25 câu đoạn kép/ba). Xem thêm [About the TOEIC Speaking and Writing tests](https://www.ets.org/toeic/about/speaking-writing.html).
- British Council/EAQUALS — [Core Inventory for General English](https://www.eaquals.org/resources/the-core-inventory-for-general-english/) (khung ngữ pháp/chức năng A1–C1; đối chiếu khi soạn GRAMMAR-001/002).
- Council of Europe — [CEFR Companion Volume 2020](https://rm.coe.int/16809ea0d4) (mô tả can-do theo cấp).
- Oxford — [Oxford 3000 và 5000](https://www.oxfordlearnersdictionaries.com/wordlists/oxford3000-5000) (3000 cho A1–B2, 5000 thêm B2–C1; chỉ tham chiếu).
- Browne và Culligan — [TOEIC Service List](https://www.newgeneralservicelist.com/toeic-service-list) và [NGSL](https://www.newgeneralservicelist.com/new-general-service-list) (CC BY-SA 4.0; NGSL và TSL phủ 98,5% từ trong đề TOEIC theo tác giả).
- W3C — [WCAG 2.2 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).
