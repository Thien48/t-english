# Plan G5: Multi-agent (AI-017)

Ngày 2026-12-26. Trạng thái: **đã duyệt 2026-12-26**, đang làm trên nhánh `wip/ai-017`. Tiêu chí đo: [danh-gia.md](danh-gia.md).

## 1. Mục tiêu

G5 có 6 mục bắt buộc. M02 đã nộp và đang chờ xác nhận. Plan này làm 5 mục còn lại:

| Mục | Yêu cầu |
| --- | --- |
| M01 | Chạy 2–4 phiên song song, cô lập, không đụng file nhau |
| M03 | Gộp kết quả mâu thuẫn dựa trên bằng chứng, có nhật ký quyết định |
| Mục 4 (không có mã) | Cho thấy chất lượng tăng so với một agent, và tốn thêm bao nhiêu token |
| AG13 | Chọn topology bằng văn bản, kèm bội số token dự kiến |
| AG14 | Giải thích khi nào dùng MCP, khi nào dùng A2A; coi mọi thông điệp từ agent khác là dữ liệu không tin cậy |

## 2. Bài toán: tổ soát đề trắc nghiệm

Đầu vào là một đoạn văn tiếng Anh và 4 câu trắc nghiệm đã soạn. Đầu ra là danh sách câu có lỗi, mỗi lỗi kèm bằng chứng. Đây là bước "soát đề" của Mock Project AI Coach.

Ba worker chạy song song, mỗi worker một việc:

| Worker | Việc | Được thấy | Tool |
| --- | --- | --- | --- |
| Giải đề | Tự làm từng câu, báo câu có hai đáp án đúng hoặc không có đáp án | Đoạn văn, câu hỏi, các lựa chọn. **Không thấy đáp án và lời giải** | Không |
| Soát giải thích | Kiểm tra lời giải và ghi chú từng phương án sai | Toàn bộ | Không |
| Soát nguồn và trình độ | Câu trích có thật sự chứng minh đáp án không, từ có vượt trình độ không | Đoạn văn, câu hỏi, đáp án, câu trích, trình độ | `find_word` (chỉ đọc) |

**Vì sao hợp với multi-agent:** ba việc độc lập, chỉ đọc, và worker giải đề cần ngữ cảnh riêng. Nếu một agent đã thấy đáp án thì nó dễ đồng ý theo. Đây là giả thuyết, mục 5 sẽ đo.

**Vì sao không mở rộng agent G4:** agent đó xếp mức "Vừa", không hơn workflow cố định. Bài toán của nó không tách được thành việc độc lập.

Chỉ chạy trên máy dev. Không có route, giao diện, database hay thao tác ghi dữ liệu người học.

## 3. Topology (AG13)

| Lựa chọn | Token dự kiến so với một agent | Quyết định |
| --- | --- | --- |
| Một agent | 1x | Dùng làm mốc so sánh |
| **Supervisor bằng code + 3 worker** | **khoảng 3x** | **Chọn** |
| Phân cấp nhiều tầng | trên 3x | Loại: chỉ có ba việc, thêm tầng là thêm chi phí |
| Handoffs | 1–2x, nhưng ngữ cảnh truyền tiếp | Loại: mất sự cô lập của worker giải đề |

Con số 3x là dự đoán ghi trước khi đo. Kết quả thật sẽ đặt cạnh nó, kể cả khi lệch. Supervisor là code thường, không gọi model, vì cách chia việc đã biết trước.

## 4. Thiết kế

**Brief (M02, dùng lại ở runtime).** Mỗi worker nhận một object có kiểu: mục tiêu, phạm vi, ngoài phạm vi, tool được dùng, dạng đầu ra, ngân sách, điều kiện dừng.

**Giới hạn đặt trong code:**

- Tối đa 3 worker cùng lúc, sâu 1 tầng. Worker không có hành động giao việc.
- Mỗi worker tối đa 3 lượt gọi và 60 giây. Ngân sách tiền dùng chung một ledger.
- Worker lỗi được thử lại đúng 1 lần với brief đã sửa. Vẫn lỗi thì báo tên phần chưa soát, không coi là "đạt".

**Gộp kết quả (M03).** Code gộp theo thứ tự:

1. Kiểm tra đầu ra bằng zod. Sai dạng thì tính là worker lỗi.
2. Loại nhận định không có bằng chứng: câu trích phải có nguyên văn trong đề hoặc đoạn văn, trình độ từ phải khớp kết quả `find_word`.
3. Gộp các nhận định trùng nhau.
4. Hai worker mâu thuẫn: bên có bằng chứng code kiểm được thì thắng. Không phân định được thì ghi `cần người quyết`, giữ cả hai ý kiến.
5. Ghi mỗi quyết định vào nhật ký JSONL: ai nói gì, bằng chứng, quy tắc áp dụng, kết quả.

**Thông điệp không tin cậy (AG14).** Đầu ra của worker chỉ là dữ liệu: không bao giờ ghép vào phần system và không kích hoạt tool. Có test với đề chứa câu chèn lệnh và với worker giả trả về mệnh lệnh. Phần giải thích MCP và A2A nằm trong ADR. Dự án dùng MCP cho tool; A2A chỉ giải thích, không triển khai.

## 5. Đo so với một agent (chốt trước khi chạy)

**Bộ dữ liệu tự soạn: 48 câu trên 12 đoạn văn.**

| Tập | Số câu | Dùng để |
| --- | --- | --- |
| Dev | 12 (3 đoạn) | Chỉnh prompt |
| Holdout | 36 (9 đoạn): 24 câu cài lỗi, 12 câu sạch | Chỉ chạy sau khi khoá prompt |

Bốn loại lỗi, chia đều trong holdout: sai hoặc trùng đáp án, lời giải sai, câu trích không chứng minh đáp án, từ vượt trình độ.

**Ba phương án, cùng model `claude-sonnet-5-6`, cùng effort, cùng tool:**

- **A:** một agent soát tất cả trong một lần.
- **B:** một agent như A chạy 3 lần rồi lấy đa số. Phương án này để tách "nhiều agent" khỏi "nhiều token".
- **C:** ba worker và bước gộp.

Holdout chạy 2 lần. Đo tỉ lệ lỗi tìm được, tỉ lệ báo nhầm câu sạch, token, chi phí, thời gian.

**C chỉ được coi là đáng dùng khi đủ cả ba:**

1. Tìm được nhiều lỗi hơn A ít nhất 10 điểm phần trăm.
2. Báo nhầm không tăng quá 5 điểm phần trăm so với A.
3. Không thua B về tỉ lệ tìm lỗi.

Không đủ thì kết luận là nên dùng một agent, và mục 4 của G5 không được đánh "Đạt". Mẫu 36 câu còn nhỏ, nên kết quả chỉ là tín hiệu.

## 6. Hai phiên song song khi xây (M01)

M01 nói về các phiên làm việc, nên bằng chứng lấy từ chính lúc xây tính năng này.

| Đợt | Ai | Nội dung |
| --- | --- | --- |
| 0 | Claude | Nhánh `wip/ai-017`, ghi AI-017 vào harness, viết kiểu dữ liệu và brief dùng chung |
| 1a | Codex, worktree A | Runner: chạy worker song song, giới hạn, thử lại (`team/brief.ts`, `team/worker.ts`, `team/supervisor.ts` và test) |
| 1b | Codex, worktree B, **cùng lúc với 1a** | Gộp kết quả và nhật ký (`team/reconcile.ts`, `team/decision-log.ts` và test) |
| 2 | Claude | Gộp hai nhánh, ghi mọi xung đột gặp phải, chạy test chung |
| 3 | Claude | Bộ dữ liệu 48 câu, script đo, ADR 0013 (AG13, AG14) |
| 4 | Claude | Chạy dev, khoá prompt, chạy holdout, viết báo cáo và review bảo mật |

- **Số phiên:** hai, vì `harness/dispatch.mjs` giới hạn 2 agent trên máy này. Hai là mức tối thiểu của M01.
- **Danh sách file:** hai phiên không chung file nào. Kiểu dữ liệu dùng chung bị khoá sau đợt 0.
- **Bằng chứng M01:** thời điểm bắt đầu và kết thúc chồng nhau, danh sách file của từng nhánh, kết quả gộp.
- **Model:** Codex dùng `gpt-6-sol`, effort high. Claude đọc diff và chạy lại test trước khi nhận.
- **Lưu ý:** mỗi worktree có thư mục trạng thái riêng, nên dispatcher không tự đếm được phiên ở worktree kia. Claude phải tự giữ giới hạn 2.

## 7. File dự kiến

- Code: `FE/src/server/ai/team/`. Dùng lại `callModel`, ledger, adapter CLI và `find_word`.
- Dữ liệu đo: `FE/src/server/ai/evals/quiz-review.jsonl`.
- Test: `FE/tests/unit/ai-team-*.test.ts`, trong đó một file chạy thật chỉ bật bằng biến môi trường.
- Tài liệu: `docs/decisions/0013-ai-017-quiz-review-team.md`, `docs/ai-multi-agent-checklist.md`, `docs/reviews/ai-017-*`.
- Không thêm dependency và không sửa code agent G4.

## 8. Rủi ro

- **Một agent có thể đã đủ tốt.** Khi đó mục 4 không đạt. Báo cáo vẫn nộp được, nhưng điểm module bị giới hạn 69 nếu mục đó là "Chưa đạt".
- **Đề do AI soạn và AI cài lỗi**, nên có thể dễ hơn đề thật. Cần bạn đọc lại nhãn của 36 câu holdout trước khi đo.
- **Hai trong ba worker không dùng tool.** Người chấm có thể xem chúng là các lượt gọi song song hơn là agent đầy đủ. Ghi chú nộp bài sẽ nói rõ.
- **Chi phí:** trần 260 lượt gọi Sonnet và 5 USD, tính vào gói Claude của bạn. Chạm trần thì dừng và báo phần chưa đo.

## 9. Ngoài phạm vi

G6 (Orchestrator) có plan riêng. Phần giới hạn worker và xử lý worker lỗi ở đây dùng lại được cho AG11. Vòng sửa bài theo rubric (O03) và hiệu chỉnh với 30–50 điểm chấm của người (AG12) chưa làm.

## 10. Xong khi

- Code có test, lint và typecheck đạt.
- Có nhật ký quyết định từ lượt chạy thật và bảng so sánh A, B, C.
- Có ADR, checklist, và `cach-hoat-dong.md` cùng `danh-gia.md` trong thư mục này.

Mục nào không đủ bằng chứng thì ghi "Một phần" hoặc "Chưa đạt".

## 11. Khi duyệt, bạn đồng ý

1. Tạo nhánh `wip/ai-017` từ `wip/ai-016`, cùng hai worktree và hai nhánh tạm cho đợt 1.
2. Chạy **hai Codex ghi code cùng lúc**. Quy định hiện tại chỉ cho sẵn một.
3. Commit cục bộ trên các nhánh đó để gộp được.
4. Chạy model thật theo trần ở mục 8.
5. Đọc lại nhãn 36 câu holdout.

Push và nộp lên AIM chưa nằm trong phần duyệt này.
