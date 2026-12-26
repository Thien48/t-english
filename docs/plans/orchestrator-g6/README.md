# Plan G6: Orchestrator (AI-019)

Viết ngày 2026-12-26, sửa ngày 2026-12-27 (thêm FE, BE và hai tầng điều phối). Trạng thái: **đã duyệt 2026-12-27**, đang làm trên nhánh `wip/ai-019`.

## 1. Mục tiêu

G6 có 6 mục bắt buộc. Câu chữ lấy từ trang AIM ngày 2026-12-27.

| Mục | Yêu cầu trên AIM | Bằng chứng sẽ nộp |
| --- | --- | --- |
| 1. O01 | Chooses routing vs orchestrator-workers with a written justification | ADR 0014 giải thích khi nào dùng nhánh `correct`, khi nào dùng orchestrator; code router |
| 2. O02 | Configures time, step, token, cost and concurrency budgets with fallbacks | Bảng trần ở mục 4, test từng trần, đường lùi |
| 3. O03 | Implements a rubric-based evaluator with a bounded revision loop | Rubric, vòng tối đa 3 lần chấm, test dừng |
| 4 | Demonstrates graceful degradation when a worker fails | Test cố ý gây lỗi và bản ghi một lượt chạy có worker lỗi |
| 5. AG11 | Bounds fan-out with a concurrency cap and a per-worker timeout and step cap; workers return compact summaries, and failed subtasks are named in the synthesis | Giới hạn trong code, `missing[]` nêu tên phần lỗi, test |
| 6. AG12 | Calibrates the evaluator against 30–50 human ratings, uses a different model or prompt from the generator, and ships the best draft rather than the last | 40 điểm chấm của bạn, prompt evaluator riêng, test giữ bản tốt nhất |

Có mục "Chưa đạt" thì điểm module tối đa 69.

## 2. Bài toán: hai tầng điều phối

Người học nộp bài ở màn Writing, thấy chỗ sai ngay trong bài, và sửa được tại chỗ. Tính năng này cần FE, BE và phần AI sửa bài. Có hai orchestrator, chạy ở hai thời điểm khác nhau:

| | Tầng 1: lúc xây | Tầng 2: lúc người học nộp bài |
| --- | --- | --- |
| Điều phối ai | Agent FE, agent BE, agent Sửa bài | Worker tìm lỗi, xét level, nâng cấp bài, từ vựng |
| Ai điều phối | Claude, qua `harness/dispatch.mjs` | Code trong `FE/src/server/ai/orchestrator/` |
| Kết quả | Code đã gộp và qua test chung | Phản hồi có vị trí lỗi trong bài |
| Cách chia việc | Cố định theo hợp đồng chung | Tự chia theo từng bài |

Agent FE và BE viết code nên chỉ có ở tầng 1. Khi người học nộp bài, FE và BE là code thường, không phải agent.

### Có khả quan hơn không?

| Câu hỏi | Trả lời | Căn cứ |
| --- | --- | --- |
| Dễ chứng minh Orchestrator hơn? | Có | Ba agent có việc khác nhau và phụ thuộc nhau, có bước gộp thật, có màn hình để demo |
| Xây nhanh hơn? | Có thể | Ở G5, hai phiên song song mất 7 phút; chạy lần lượt là khoảng 12 phút, chưa tính công gộp |
| Sửa bài đúng hơn? | **Không, nếu chỉ thêm agent FE và BE** | Hai agent này không chạm vào chất lượng sửa bài. Chất lượng do tầng 2 quyết định, và phải đo ở mục 7 |
| Tốn hơn? | Có | Mỗi agent đọc lại repo từ đầu, và người gộp phải đọc phần giao nhau |

Vì vậy hai tầng được đo riêng, không gộp thành một kết luận.

**Phạm vi:** chạy đầy đủ trên máy dev. Adapter `claude -p` từ chối chạy ở production, nên trên bản deploy nút này không hiện. WRITING-002 (bản cho người dùng thật, cần dịch vụ trả phí) vẫn `blocked`.

## 3. Luồng khi người học nộp bài

```
ExamWritingSession (FE)
  -> POST /api/v1/writing/feedback (BE: đăng nhập, CSRF, giới hạn lượt, zod)
    -> Router -> Kế hoạch -> Worker -> Gộp -> Chấm và sửa (tối đa 3 lần chấm)
  <- JSON: lỗi kèm vị trí trong bài, phần thiếu, bản nâng cấp
FeedbackPanel (FE): tô chỗ sai và hiện thẻ giải thích
```

1. **Router.** Người học bấm "Sửa lỗi" hoặc "Góp ý đầy đủ" thì code chọn nhánh ngay. Nếu họ gõ yêu cầu riêng, Sonnet phân loại và trả độ tin cậy.
   - `correct`: gọi `correctWriting` có sẵn, một lượt, không qua orchestrator.
   - `coach`: sang bước 2.
   - `unsure`: FE hỏi lại bằng hai nút trên. Độ tin cậy thấp luôn vào nhánh này.
2. **Lập kế hoạch.** Model chọn việc từ danh mục cố định: `errors` (theo từng phần của bài), `level`, `upgrade`, `vocabulary`. Tối đa 5 việc. Code kiểm tra kế hoạch; sai thì dùng kế hoạch mặc định.
3. **Worker.** Chỉ đọc, tối đa 3 worker cùng lúc, sâu 1 tầng, kết quả ngắn theo schema.
4. **Gộp.** Code gộp theo vị trí trong bài, bỏ trùng, và nêu tên việc bị lỗi.
5. **Chấm và sửa.** Kiểm tra bằng code trước, evaluator chấm sau. Tối đa 3 lần chấm, tức 2 lần sửa.

## 4. Quyết định kỹ thuật

**Ngân sách chung cho cả lượt chạy (O02).** Chạm trần nào thì dừng và trả về lý do có kiểu.

| Trần | Giá trị đề xuất |
| --- | --- |
| Lượt gọi model | 20 |
| Thời gian | 2 phút |
| Chi phí | 0,50 USD |
| Token (vào, ra và cache) | 150.000 |
| Lượt retry | 20% của trần lượt gọi, tức 4 |
| Worker | 5 việc, 3 cùng lúc, mỗi worker 3 lượt và 60 giây |

**Mỗi loại lỗi chỉ một tầng retry.**

| Lỗi | Xử lý |
| --- | --- |
| 429, 529, 5xx, timeout | `callModel` retry có backoff, trừ vào trần retry chung |
| Sai schema, thiếu mục | Worker được nhắc lại 1 lần bằng câu cố định |
| 400, 401, 403, từ chối trả lời, hết ngân sách, kill switch | Không retry |

**Circuit breaker.** 3 lỗi tạm thời liên tiếp thì mở; sau 30 giây cho thử 1 lượt; thành công thì đóng lại. Khi đang mở, các việc còn lại dừng ngay thay vì tiếp tục gọi.

**Khi worker lỗi (mục 4 của G6).**

- `errors` lỗi ở một phần: trả kết quả `partial`, nêu tên phần chưa soát. Không bao giờ ghi "không có lỗi".
- `level`, `upgrade` hoặc `vocabulary` lỗi: bỏ phần đó và nêu tên.
- Mọi worker lỗi mà provider còn chạy: lùi về một lượt gọi coach v5. Vẫn lỗi thì chuyển cho người.

**Idempotency.** Khoá là `runId + tên việc`. Việc đã xong không bị gọi lại trong cùng lượt chạy. Hệ thống không ghi dữ liệu người học.

**Evaluator (O03).** Prompt và ngữ cảnh riêng; không thấy kế hoạch hay lý lẽ của worker. Rubric đề xuất:

| Tiêu chí | Trọng số |
| --- | --- |
| Lời giải thích đúng | 35% |
| Bản nâng cấp giữ nguyên ý | 30% |
| Bản nâng cấp cao hơn đúng một level | 20% |
| Lời giải thích dễ hiểu với người học | 15% |

Mỗi tiêu chí chấm 1–5. Đạt khi điểm có trọng số từ 4,0 và không tiêu chí nào dưới 3. Dừng khi đạt, khi điểm không tăng, hoặc khi hết vòng. Luôn trả về bản điểm cao nhất, không phải bản cuối.

**Model.** Mọi lượt gọi dùng `claude-sonnet-5-6` qua `claude -p`. Generator và evaluator cùng model nên có thể chấm nương tay; bước hiệu chỉnh ở mục 6 dùng để phát hiện điều này.

**Dữ liệu không tin cậy.** Bài viết, kế hoạch và kết quả worker đều qua schema, không vào phần system. Nhận xét của evaluator chỉ vào prompt sửa bài dưới dạng dữ liệu.

Không thêm dependency.

## 5. Khi có từ sai, FE xử lý thế nào

### Hợp đồng dữ liệu giữa BE và FE

BE tính vị trí từng lỗi; FE không tự tìm chữ trong bài. Lý do: chữ sai như "go" có thể xuất hiện nhiều lần, tìm theo chữ sẽ tô nhầm chỗ.

| Trường | Ý nghĩa |
| --- | --- |
| `status` | `ok`, `partial`, `no_errors`, `cannot_assess`, `unsure` |
| `corrections[]` | `id`, `start`, `end`, `quote`, `corrected`, `category`, `explanation` |
| `missing[]` | Tên phần chưa soát được |
| `upgrade` | Bản nâng cấp và các điểm nên học; `null` nếu không yêu cầu hoặc bị lỗi |

`reviewedText` là đúng bản text đã chấm. BE cắt khoảng trắng và ký tự lạ trước khi chấm, nên vị trí lỗi tính theo bản này, không theo chữ trong `textarea`.

BE không xác định chắc được vị trí thì trả `start` và `end` là `null`. FE vẫn hiện thẻ lỗi nhưng không tô trong bài.

### Component

Gắn vào `LongSession` trong `exam-writing-session.tsx`, dưới nút "Kiểm tra bản nháp".

| Component | Việc |
| --- | --- |
| `WritingFeedback` | Nút gửi, xin đồng ý gửi bài cho AI, giữ trạng thái, nút huỷ |
| `MarkedText` | Hiện bài ở dạng chỉ đọc, mỗi chỗ sai là một nút có số và gạch chân |
| `CorrectionCard` | Loại lỗi, chữ gốc, chữ đúng, giải thích, các nút hành động |
| `UpgradeView` | Bản nâng cấp và các điểm nên học |
| `use-writing-feedback.ts` | Gọi API, huỷ, timeout |

`textarea` không tô màu từng chữ được, nên sau khi có kết quả FE chuyển sang `MarkedText`. Nút "Sửa tiếp" đưa về `textarea`.

### Khi bấm vào chỗ sai

1. Chuyển focus tới thẻ của lỗi đó. Thẻ hiện **loại lỗi trước**, chưa hiện đáp án, để người học tự thử.
2. "Xem cách sửa" mở chữ đúng và lời giải thích: vì sao sai, rồi vì sao đúng.
3. "Sửa vào bài" thay đúng đoạn đó. Vị trí các lỗi sau được dời theo độ lệch.
4. "Bỏ qua" ẩn dấu, vì AI có thể sai.

| Loại lỗi | Nhãn | Thêm |
| --- | --- | --- |
| `spelling` | Chính tả | |
| `word_choice` | Dùng từ | Nút "Tra từ" cho cả chữ gốc và chữ đúng |
| `grammar` | Ngữ pháp | |
| `word_order` | Trật tự từ | Tô cả cụm, không tô từng từ |
| `punctuation` | Dấu câu | Vùng bấm nới ra từ đứng cạnh |
| `other` | Khác | |

Nút "Tra từ" cần mở từ điển nổi kèm sẵn từ. Từ điển hiện chỉ mở trống, nên phải thêm một tham số.

### Trạng thái khác

| Tình huống | FE làm gì |
| --- | --- |
| Đang chấm | Báo tiến trình và nút "Huỷ"; bài vẫn còn nguyên |
| Không có lỗi | Ghi "Chưa thấy lỗi", không ghi "Bài hoàn hảo" |
| `partial` | Hiện phần đã có, nêu rõ đoạn nào chưa soát, nút "Thử lại" |
| Người học sửa bài sau khi chấm | Đánh dấu kết quả đã cũ, tắt "Sửa vào bài" cho tới khi chấm lại |
| Bài quá ngắn hoặc không phải tiếng Anh | Nói lý do, không trừ điểm |
| Hết phiên 401, hết lượt 429, AI tắt 503 | Thông báo riêng cho từng loại; giữ bài |
| Câu trả lời của AI sai dạng | BE chặn, FE chỉ báo "chưa chấm được" |
| Khách chưa đăng nhập | Mời đăng nhập, không gọi API |

Yêu cầu chung: nút cao 44px, không chỉ dựa vào màu, dùng được bằng bàn phím, đạt ở 375px và cỡ chữ L, sáng và tối, đủ bốn ngôn ngữ của màn này. Chữ do AI viết chỉ hiện dạng text, có nhãn "AI góp ý". Câu "Bản nháp chỉ được giữ trên trang này" phải sửa, vì bài sẽ được gửi đi khi người học đồng ý.

### BE

- Route `POST /api/v1/writing/feedback`, theo mẫu `translate/handlers.ts`: kiểm tra CSRF, giới hạn kích thước, zod, rồi mới xác thực. Bắt buộc đăng nhập.
- Giới hạn đề xuất: 5 bài/người/giờ, 50 bài/ngày toàn hệ thống. Dùng bảng `next_rate_windows` có sẵn, **không cần migration**.
- Không lưu và không ghi log nội dung bài.
- `apiWrite` đang có timeout 15 giây, ngắn hơn một lượt `coach`. Cần thêm tuỳ chọn timeout cho riêng lượt gọi này.

## 6. Hiệu chỉnh evaluator (AG12)

1. Lấy 40 mẫu: 24 câu trả lời thật từ AI-015 và 16 mẫu cài lỗi (đổi ý, giải thích sai, không lên level). Câu trả lời cũ phần lớn tốt, nên thiếu mẫu xấu thì độ khớp không có nghĩa.
2. **Bạn chấm cả 40 mẫu theo rubric, trước khi evaluator chạy.** File chấm không ghi mẫu nào bị cài lỗi.
3. 16 mẫu dùng để chỉnh prompt evaluator, 24 mẫu giữ lại để đo một lần.

**Ngưỡng chốt trước, trên 24 mẫu:** khớp đạt/không đạt với bạn từ 80%, Cohen's kappa từ 0,6, và cho "đạt" nhầm không quá 2 mẫu.

Không đạt ngưỡng thì vòng sửa ở O03 không được dùng làm mặc định, và AG12 ghi "Một phần".

## 7. So với cách đơn giản hơn

Module yêu cầu hệ có orchestrator phải tốt hơn cách đơn giản trong cùng ngân sách.

| Phương án | Cách chạy |
| --- | --- |
| A | Một lượt gọi coach v5 |
| B | Ba lượt A, evaluator chọn bản tốt nhất |
| C | Orchestrator đầy đủ |

Dữ liệu là bài viết mới, dài 250–400 từ, có lỗi cài sẵn: 4 bài dev và 8 bài holdout chạy 2 lần. Trần 8 lỗi của coach được nới như nhau cho cả ba phương án, để C không thắng nhờ giới hạn của A.

**Kiểm tra độ khó trước.** Chạy A 3 lần trên 4 bài dev. Nếu A đã tìm được trên 90% lỗi thì soạn lại khó hơn, tối đa 2 vòng. Vẫn trên 90% thì không so phần tìm lỗi nữa và ghi rõ lý do.

**C chỉ đáng dùng khi đủ cả ba:**

1. Tìm được nhiều lỗi hơn A ít nhất 10 điểm phần trăm, và không thua B.
2. Số chỗ sửa thừa không nhiều hơn A.
3. Bạn chọn bản nâng cấp của C hơn của A ở ít nhất 6/8 bài, khi không biết bản nào của ai.

Báo cáo ghi kèm token, chi phí và thời gian, kể cả khi C thua.

## 8. Tầng 1: chia việc cho ba agent

Claude khoá hợp đồng ở mục 5 trước (`FE/src/features/writing/feedback-contract.ts`). Sau đó không agent nào được sửa file này.

| Agent | File được sửa | Phụ thuộc |
| --- | --- | --- |
| **Sửa bài** | `FE/src/server/ai/orchestrator/` và test | Hợp đồng |
| **FE** | `writing-feedback.tsx`, `marked-text.tsx`, `correction-card.tsx`, `upgrade-view.tsx`, `use-writing-feedback.ts`, CSS riêng, `i18n/writing-feedback.ts`, `exam-writing-session.tsx` và test | Hợp đồng; dùng dữ liệu giả |
| **BE** | `FE/src/server/writing/` và test | Hợp đồng; dùng orchestrator giả |
| **Claude** | File dùng chung: `api-client.ts`, `dispatch.ts`, từ điển nổi, `writing-exam.ts`; gộp và test chung | Cả ba |

- Mỗi agent làm trong worktree riêng. Máy này chỉ chạy được 2 agent cùng lúc: **Sửa bài và FE chạy trước, BE vào khi có chỗ trống**.
- Agent lỗi được chạy lại 1 lần với brief đã sửa. Vẫn lỗi thì Claude làm phần đó và ghi vào nhật ký.
- Agent báo "xong" chưa được tính. Claude đọc diff, chạy lại test, rồi chạy test chung FE + BE + orchestrator.
- Nhật ký `docs/reviews/ai-019-build-log.md` ghi giờ bắt đầu và kết thúc, token, file, lỗi phát hiện khi gộp, và cách xử lý.

**Đo tầng 1:** thời gian thật so với tổng thời gian các phiên, token từng agent, số lỗi chỉ lộ ra khi gộp. Không có bản đối chứng do một agent làm, nên không kết luận về chất lượng code.

Dữ liệu đo nằm ở `FE/src/server/ai/evals/orchestrator-*.jsonl` (30 yêu cầu cho router, 12 bài viết, 40 mẫu hiệu chỉnh). Tài liệu: ADR 0014, `docs/ai-orchestrator-checklist.md`, `docs/reviews/ai-019-*`. Không sửa code của AI-016 và AI-017.

## 9. Các đợt

| Đợt | Ai | Nội dung | Xong khi |
| --- | --- | --- | --- |
| 0 | Claude | Đối chiếu câu chữ G6; nhánh `wip/ai-019`; ghi AI-019 vào harness; khoá hợp đồng và ngưỡng | Harness hợp lệ |
| 1 | Agent Sửa bài + agent FE, rồi agent BE | Ba phần ở mục 8 (O01, O02, mục 4 của G6, AG11) | Test riêng từng phần đạt |
| 2 | Claude | Gộp, test chung, chạy thử thật một bài trên máy dev | Nộp bài, thấy lỗi được tô, sửa được vào bài |
| 3 | Claude | Evaluator, vòng sửa (O03), 40 mẫu hiệu chỉnh | Test dừng, test giữ bản tốt nhất |
| 4 | **Bạn** | Xem màn hình; chấm 40 mẫu; đọc nhãn 12 bài viết | File chấm được khoá |
| 5 | Claude | Hiệu chỉnh, kiểm tra độ khó, đo A, B, C | Báo cáo theo ngưỡng mục 6 và 7 |
| 6 | **Bạn**, rồi Claude | Bạn chọn 8 cặp bài; Claude viết ADR, checklist, review bảo mật và UI | Lint, typecheck, build, test liên quan đạt |

Sau đợt 2 có thể dừng: đã có bản demo chạy từ đầu đến cuối, cùng code và test cho các mục 1, 2, 4 và 5 của G6.

Đây là việc STRICT vì có route mới và bài viết của người học. Kiểm tra gồm test chưa đăng nhập, CSRF, giới hạn lượt, chèn lệnh trong bài viết, và Playwright cho màn Writing trên desktop và mobile, một worker.

## 10. Rủi ro

- **C có thể không hơn A.** G5 đã cho kết quả như vậy, và coach v5 tìm được 44/45 lỗi trên bài ngắn. Khi đó báo cáo ghi đúng như thế, và O01 vẫn có code cùng test để nộp.
- **Một người chấm, không phải giám khảo.** Độ khớp chỉ cho biết evaluator giống bạn đến đâu, nhất là ở bài B2 trở lên.
- **Bài viết và lỗi do AI soạn**, nên có thể dễ hơn bài thật.
- **Chờ lâu.** Một lượt `coach` có thể mất tới 2 phút, nên "Sửa lỗi" (một lượt gọi) là nút chính.
- **Ba agent hiểu hợp đồng khác nhau.** Ở G5, hai phần đều đạt test riêng nhưng vẫn sai khi ghép. Vì vậy có đợt 2.
- **Working tree đang có thay đổi chưa commit** của AI-015, AI-016 và tài liệu. Commit của AI-019 chỉ gồm file ở mục 8 và file harness liên quan.

## 11. Ngoài phạm vi

Bật cho người dùng thật, lưu bài viết, sửa bài cho khách, lưu từ sai vào sổ từ, và báo cáo chi phí vận hành (G7). RAG thuộc G9.

## 12. Khi duyệt, bạn đồng ý

1. Tạo nhánh `wip/ai-019` từ `wip/vocab-025`, mang theo các thay đổi chưa commit, và commit cục bộ trên các nhánh `wip/ai-019*` để ba worktree có chung hợp đồng.
2. Ba agent viết code ở đợt 1, tối đa hai agent cùng lúc, mỗi agent một worktree.
3. Tối đa 450 lượt gọi Sonnet và 8 USD chi phí danh nghĩa, tính vào gói Claude của bạn. Chạm trần thì dừng và báo phần chưa đo.
4. Tự chấm 40 mẫu và chọn 8 cặp bài.

Push, merge vào `main` và nộp lên AIM vẫn hỏi riêng.
