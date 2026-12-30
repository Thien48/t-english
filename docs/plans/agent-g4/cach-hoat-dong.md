# Agent lập kế hoạch ôn tập chạy thế nào

Viết cho bạn đọc để hiểu và giải thích được khi bị hỏi. Code nằm trong `FE/src/server/ai/agent/`.

## 1. Một câu

Code của mình giữ vòng lặp; model chỉ trả lời "bước tiếp theo làm gì" dưới dạng JSON, còn code quyết định có cho làm không và khi nào dừng.

## 2. Một lượt đi qua đâu

```
Đầu vào (mục tiêu + lỗi viết)
   │
   ▼
context.ts   gói trạng thái thành 1 prompt (nén nếu dài)
   │
   ▼
call.ts → claude -p      kill switch, ngân sách, timeout, trace
   │        trả về 1 hành động JSON
   ▼
actions.ts   kiểm tra bằng zod ── sai định dạng ──► báo lại cho model
   │
   ▼
loop.ts      plan | tool | finish | escalate
   │
   ▼
checkpoint.ts  ghi state.json
   │
   └── chưa có lý do dừng thì quay lại đầu
```

Bốn hành động:

| Hành động | Nghĩa | Code kiểm gì |
| --- | --- | --- |
| `plan` | Lập danh sách bước | Tối đa 8 bước; mỗi lỗi phải có ít nhất một bước cần kết quả tool |
| `tool` | Gọi một công cụ | Đúng tên, đúng tham số; lưu từ phải được người duyệt |
| `finish` | Báo xong, kèm tóm tắt | Mọi `done_when` phải đạt, nếu không thì bị từ chối |
| `escalate` | Chuyển cho người | Kèm câu hỏi hoặc lý do |

## 3. Ví dụ thật: "lưu từ library"

Lấy từ lượt chạy thử đầu tiên (kịch bản `save-approved`):

1. Model trả JSON thừa trường `args` → bị từ chối.
2. `plan`: bước 1 tra "library", bước 2 lưu "library".
3. `tool find_word {query: "library"}` → có kết quả → bước 1 đạt.
4. `tool save_word {word: "library"}` → hỏi duyệt → code tự sinh khoá idempotency → ghi file → bước 2 đạt.
5. `finish` → cổng hoàn thành kiểm cả hai bước → thoát `completed`.

Model không bao giờ tự nói "đã xong" mà được tin: bước chỉ đạt khi code thấy kết quả tool.

## 4. Sáu cái khung an toàn

**Đường thoát (A01, AG02).** Mọi lượt chạy kết thúc bằng đúng một lý do:

| Lý do | Khi nào |
| --- | --- |
| `completed`, `escalated` | Xong, hoặc cần người |
| `step_cap` | Đủ 12 lượt model |
| `cost_budget`, `budget_exhausted` | Hết trần của lượt chạy, hoặc trần chung |
| `wall_clock` | Quá 5 phút |
| `no_progress` | Lặp lại đúng một lệnh tool, hoặc 3 lượt không đạt thêm điều kiện nào |
| `max_tokens`, `refusal`, `schema_enforcement_failed`, `stop_sequence`, `context_window`, `unexpected_stop` | Model dừng bất thường |
| `invalid_action` | 3 lần liên tiếp sai định dạng hoặc bị từ chối |
| `disabled`, `provider_failed` | Kill switch, hoặc gọi model lỗi |

`pause_turn` không phải điểm dừng: lượt sau gửi lại nguyên câu trả lời đang dở để model chạy tiếp, và vẫn tính vào trần 12 lượt. CLI không nhận hội thoại nhiều lượt nên nhánh này chỉ có test.

**Kế hoạch (AG06).** Mỗi bước có `done_when` thuộc một trong: `word_found`, `words_listed` (tìm theo phần đầu của từ), `sound_explained`, `word_saved`, `summary_mentions`, `weakness_remembered`. Tool lỗi 2 lần thì bước `failed`, model phải lập lại kế hoạch (tối đa 2 lần); model cũng được đổi kế hoạch ngay sau lỗi đầu tiên. Khi có kết quả tool mới, model được thêm bước vào kế hoạch (tối đa 3 lần) nhưng không bỏ được bước đã nhận.

**Checkpoint (AG09).** Sau mỗi lượt ghi `runs/<runId>/state.json` bằng cách ghi file tạm rồi đổi tên. Trước khi lưu từ, ý định lưu được ghi trước. Nếu máy tắt giữa chừng, `resume` dùng lại đúng khoá idempotency nên không lưu hai lần.

**Ngữ cảnh (AG05).** Mỗi lượt gọi có ngân sách 16.000 token đầu vào, tính cả phần system. Kích thước lượt sau = số token model báo ở lượt trước + phần prompt thay đổi (ước lượng). Vượt 75% thì kết quả tool cũ rút còn một dòng nhưng giữ phiên âm, từ loại, cấp độ và nghĩa ngắn; hai kết quả mới nhất giữ nguyên. Phần system không đổi một byte nên được cache.

**Bộ nhớ (AG08).** `memory_read` / `memory_write`, mỗi người một file. `userId` do code gọi đặt, model không chọn được. Cùng khoá thì ghi đè, tối đa 24 ghi chú, từ chối nội dung giống mật khẩu hoặc token.

**Luật bắt buộc (A06).** Trong agent: cổng hoàn thành và duyệt trước khi ghi. Trong repo: `.claude/hooks/guard.mjs` chặn sửa migration cũ, cả qua tool sửa file lẫn lệnh shell (`sed -i`, `>`, `mv`, `rm`, `git restore`...), và hỏi lại trước `git commit` / `git push`. Hook đọc chữ của lệnh nên không thấy đường dẫn giấu trong biến hay script; `harness/verify.mjs` so SHA-256 từng migration với manifest để bắt phần còn lại.

**Quyền theo vai (A04).** Ba reviewer (nội dung, giao diện, bảo mật) chỉ có `Read`, `Glob`, `Grep`; phiên chính đưa diff cho chúng. Agent `verifier` có shell nhưng hook `--checks-only` chỉ cho lệnh kiểm tra. `dispatch.mjs` chỉ giao vai `verify` cho Claude, vì Codex cần quyền ghi cả cây để chạy test. Lệnh test vẫn chạy code của repo, nên đây không phải sandbox.

## 5. Mức tự chủ (AG01)

L2: tự đọc và tra, ghi vào danh sách ôn thì người duyệt. Kế hoạch có bước ghi phải được duyệt trước khi chạy. Ghi chú bộ nhớ không hỏi duyệt từng cái, nhưng phải nằm trong kế hoạch đã duyệt và qua bộ chặn chèn lệnh. Chi tiết: `docs/decisions/0012-ai-016-study-agent.md`.

## 6. Tự chạy thử

Không gọi model (dùng model giả):

```
cd FE && npm test -- tests/unit/ai-agent
```

Chạy thật một vài kịch bản (tính vào gói Claude, kết quả nằm trong `tmp/ai-016/`):

```
cd FE && AI_LIVE_AGENT=1 AI_AGENT_SCENARIOS=simple,memory npm test -- tests/unit/ai-agent-live.test.ts
```

Bỏ `AI_AGENT_SCENARIOS` thì chạy đủ 10 kịch bản và ghi đè hai file trong `docs/reviews/`.

So với workflow trên bài cần quyết định (kết quả trong `tmp/ai-016-decision/`):

```
cd FE && AI_LIVE_DECISION=practice npm test -- tests/unit/ai-agent-decision-live.test.ts
```

`AI_LIVE_DECISION=test AI_DECISION_TRIALS=3` chạy bộ tính điểm và ghi đè báo cáo trong `docs/reviews/`; thêm `AI_DECISION_SCENARIOS=<id>` để chạy riêng vài kịch bản mà không ghi đè.

## 7. Câu người chấm có thể hỏi

**Sao không để `claude -p` tự làm vòng lặp?** Khi đó trần, checkpoint và cổng hoàn thành không nằm trong code của mình.

**Sao đây là agent mà không phải workflow?** Model chọn bước tiếp theo dựa trên kết quả vừa nhận, ví dụ tra cấp độ của một từ rồi mới quyết định lưu từ nào. Trên 10 yêu cầu bằng lời người học, agent đạt cả 3 lần ở 9/10, workflow dùng cùng model một lượt đạt 6/10. Phần hơn nằm ở loại việc phải nhìn kết quả tool. Với 10 kịch bản đầu tiên, đề đã cho sẵn câu đúng nên workflow làm tốt ngang và rẻ hơn: `danh-gia.md` mục 6 và 7.

**Chống prompt injection thế nào?** Dữ liệu nằm trong thẻ `study_data` đã được escape, và thao tác ghi cần duyệt. Đó là giảm rủi ro, không phải chặn được hết.

**Cái gì chưa được chứng minh bằng lượt chạy thật?** Cách nén mới theo token và phần lớn đường thoát: chỉ có test với model giả. Thêm bước và replan đã chạy thật: `docs/reviews/ai-016-decision-runs.jsonl`. Resume và cách nén cũ đã chạy thật: `docs/reviews/ai-016-recovery/README.md`.
