# Plan G4: Agent (AI-016)

Ngày 2026-12-26. Trạng thái: **đã duyệt 2026-12-26**, đang làm trên nhánh `wip/ai-016`. Đánh giá và tiêu chí đo: [danh-gia.md](danh-gia.md).

## 1. Mục tiêu

G4 có 14 mục bắt buộc. 5 mục đã nộp và đang chờ xác nhận (A02/A05, A03, A04, A07, AG07). Plan này làm 9 mục còn lại: A01, A06, A08, AG01, AG02, AG05, AG06, AG08, AG09.

## 2. Agent sẽ làm gì

**Agent lập kế hoạch ôn tập.** Đầu vào: mục tiêu học và danh sách lỗi viết của một người học (dữ liệu giả). Agent lập kế hoạch nhiều bước, tra từ và âm IPA bằng ba tool có sẵn, ghi nhớ điểm yếu, lưu từ vào danh sách ôn sau khi được duyệt, rồi tóm tắt.

Chỉ chạy trên máy dev: không có route, giao diện, database hay migration. Đây cũng là bước đầu của Mock Project "AI Coach".

**Mức tự chủ (AG01): L2.** Agent tự đọc và tra; thao tác ghi vào danh sách ôn cần người duyệt. Không chạy nền.

**Vì sao dùng agent:** từ cần tra và số bước phụ thuộc vào lỗi của từng người và kết quả tool (không tìm thấy từ thì đổi cách tra). Nói thật: với bài toán nhỏ này, một workflow cố định làm được phần lớn. Ghi chú nộp bài sẽ nêu đúng như vậy.

## 3. Quyết định kỹ thuật chính

**Model thật qua `claude -p`, không cần API key.** Vòng lặp là code của mình. Mỗi bước gọi model một lần, model trả một hành động dạng JSON theo schema (`tool`, `finish` hoặc `escalate`), code kiểm tra bằng zod rồi mới chạy tool. Adapter CLI (AI-003) đã nhận JSON schema.

Đánh đổi: không dùng `tool_use` gốc của API, nên cách này không thay được lượt chạy thật của AI-010 (G3). Cả trạng thái được gói trong một prompt, kết quả tool được đánh dấu là dữ liệu chứ không phải lệnh.

**Điều kiện cần trước:** máy đang có Claude Code 2.1.352, adapter chỉ cho phép 2.1.112. Phải chạy canary (3 lượt gọi thật), đạt thì mới thêm 2.1.352 vào danh sách.

## 4. Thiết kế theo từng mục

| Mục | Cách làm | Bằng chứng |
| --- | --- | --- |
| A01 | Mọi lượt kết thúc bằng một `exit` có kiểu; xử lý riêng `end_turn`, `max_tokens`, `refusal`, `tool_use`, `schema_enforcement_failed`, lỗi provider, hết ngân sách, kill switch | Unit test liệt kê đủ từng lý do |
| AG02 | Các đường thoát: xong, trần 12 bước, trần chi phí, trần 5 phút, không tiến triển (lặp cùng hành động, hoặc 3 bước không thêm `done_when` nào đạt), chuyển cho người | Một test cho mỗi đường |
| AG06 | Kế hoạch là object có kiểu; mỗi bước có `done_when` mà code kiểm được (ví dụ: từ đã có trong file lưu). Bước fail thì replan, tối đa 2 lần | Test bước fail dẫn tới replan |
| AG09 | Ghi checkpoint nguyên tử sau mỗi bước. Khoá idempotency sinh từ `runId + stepId` do code tạo, model không được chọn | Test ngắt giữa lúc ghi và checkpoint, chạy tiếp không lưu trùng |
| AG05 | Ngân sách ngữ cảnh cố định; đạt 75% thì nén, kết quả tool cũ rút còn một dòng. Phần system và danh sách tool giữ nguyên từng byte | Test nén; test prefix không đổi |
| AG08 | Tool `memory_read` / `memory_write`, tách theo `userId` do người gọi đặt; ghi đè theo khoá, có nguồn và ngày; từ chối nội dung giống mật khẩu, token | Test người A không đọc được của người B; test từ chối credential |
| A06 | Trong agent: chỉ cho `finish` khi mọi `done_when` đạt; ghi phải được duyệt. Trong repo: hook Claude Code chặn sửa migration `V*` đã có, và hỏi lại trước `git commit` / `git push` | Test completion gate; test script hook |
| A08 | Trace JSONL mỗi bước; chạy thật ít nhất 10 kịch bản rồi phân loại lỗi | `docs/reviews/ai-016-runs.jsonl`, `docs/reviews/ai-016-failure-taxonomy.md` |
| AG01 | Mục 2 của tài liệu này, đưa vào ADR | `docs/decisions/0012-ai-016-study-agent.md` |

Lỗi nào chỉ tái hiện được bằng provider giả sẽ ghi rõ, không trộn với lỗi từ lượt chạy thật.

## 5. File dự kiến

Mới, trong `FE/src/server/ai/agent/`: `loop.ts`, `plan.ts`, `checkpoint.ts`, `memory.ts`, `context.ts`, `trace.ts`.
Test: `FE/tests/unit/ai-agent-*.test.ts`, gồm một file chạy thật phải bật bằng biến môi trường.
Sửa: chỉ `providers/claude-cli.ts` (thêm phiên bản CLI) và `.claude/settings.json` (đăng ký hook). Không thêm dependency.

## 6. Chia việc

| Đợt | Ai | Nội dung |
| --- | --- | --- |
| 0 | Claude | Tạo nhánh `wip/ai-016`, ghi AI-016 vào harness, chạy canary CLI |
| 1 | Codex | Vòng lặp, kế hoạch, đường thoát, checkpoint (A01, AG02, AG06, AG09) |
| 2 | Codex | Bộ nhớ và ngữ cảnh (AG08, AG05) |
| 3 | Codex | Trace, kịch bản chạy thật, workflow cố định để so sánh, sinh bảng phân loại lỗi (A08) |
| 4 | Claude | Hook và ADR (A06, AG01) |
| 5 | Claude | Review diff, chạy test, lint, typecheck; chạy thật; review bảo mật phần bộ nhớ và ghi file |

Codex chạy lần lượt từng đợt qua `harness/dispatch.mjs`, mức hard (`gpt-6.2-astra`, effort high), theo `harness/dispatch.config.json`. Sandbox của Codex không có mạng, nên mọi lượt gọi model thật do Claude chạy. Kết quả của Codex chỉ được nhận sau khi Claude đọc diff và chạy lại test.

Phụ thuộc: AI-001, AI-003, AI-009 (đã xong). Không phụ thuộc AI-010 đang `blocked`.

## 7. Rủi ro

- Canary không đạt thì không chạy thật được: dừng ở đợt 3, A01 và A08 giữ "Một phần" hoặc chưa đạt.
- Lượt chạy thật tính vào gói Claude của bạn: tối đa khoảng 120 lượt Sonnet (10 kịch bản x 12 bước), mỗi lượt có trần 0,05 USD, cả đợt đặt trần 2 USD.
- Working tree đang có thay đổi chưa commit của việc khác. Codex chỉ được sửa file trong mục 5; commit chỉ gồm file AI-016.
- Người chấm có thể cho rằng bài toán chưa đủ lý do dùng agent (mục 2).

## 8. Xong khi

Chín mục có code và test đạt, lint và typecheck đạt, có ít nhất 10 lượt chạy thật và bảng phân loại lỗi, checklist `docs/ai-agent-checklist.md` được cập nhật. Nộp lên AIM là bước riêng, chỉ làm khi bạn đồng ý. Sau cùng có thêm `cach-hoat-dong.md` giải thích cách agent chạy. Phần giải thích trước người chấm bạn cần tự nắm.

## 9. Khi duyệt, bạn đồng ý

1. Tạo nhánh `wip/ai-016`.
2. Chạy canary và các lượt chạy thật trên gói Claude của bạn theo trần ở mục 7.
3. Thêm hook vào `.claude/settings.json` như mục 4 (A06).

Commit và push chưa nằm trong phần duyệt này.
