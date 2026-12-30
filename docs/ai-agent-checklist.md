# Checklist: Agent (G4) trong T-English

Cập nhật 2026-12-30. Tự đánh giá, chưa phải kết quả chấm. Trạng thái chính thức nằm ở `harness/feature_list.json` (AI-016).

Plan: [agent-g4](plans/agent-g4/README.md) · [cách hoạt động](plans/agent-g4/cach-hoat-dong.md) · [đánh giá](plans/agent-g4/danh-gia.md)

Chín mục của AI-016 (năm mục còn lại đã nộp trước đó và đang chờ xác nhận):

| # | Mã | Tự đánh giá | Bằng chứng | Giới hạn |
| --- | --- | --- | --- | --- |
| 1 | A01 | Đạt | [loop.ts](../FE/src/server/ai/agent/loop.ts), [test](../FE/tests/unit/ai-agent-loop.test.ts), [lượt chạy](reviews/ai-016-runs.jsonl) | Đủ 8 stop reason của API (bổ sung `pause_turn`, `stop_sequence`, `model_context_window_exceeded` sau khi nộp). Chạy thật chỉ gặp `completed`, `escalated`, `no_progress`; lý do khác test bằng model giả |
| 5 | A06 | Đạt | [hook](../.claude/hooks/guard.mjs), [test](../FE/tests/unit/ai-agent-guard-hook.test.ts), cổng hoàn thành trong loop.ts, [kiểm SHA-256 migration](../harness/verify.mjs) | Sửa theo nhận xét: chặn cả lệnh shell ghi migration. Hook test bằng cách gọi trực tiếp; đường dẫn giấu trong biến hoặc script chỉ bị bắt ở bước SHA-256 |
| 7 | A08 | Đạt | [bảng đối chiếu lỗi và ca](reviews/ai-016-failure-cases.md), [test](../FE/tests/unit/ai-agent-failure-cases.test.ts), [bảng lỗi lần 1](reviews/ai-016-failure-taxonomy-v1.md), [lần 2](reviews/ai-016-failure-taxonomy.md), [trace](reviews/ai-016-runs.jsonl) | 20 lượt chạy kịch bản, thêm 30 lượt đo [pass^3 9/10](reviews/ai-016-passk-v1.md), sau khi sửa [10/10](reviews/ai-016-passk.md); lỗi thừa trường `reason` đã sửa 2026-12-29, có unit test; vẫn là mẫu nhỏ |
| 8 | AG 01 | Đạt | [ADR 0012](decisions/0012-ai-016-study-agent.md), [so với workflow](reviews/ai-016-decision.md) | Hơn workflow có model (pass^3 9/10 so với 6/10) nhờ loại việc phải nhìn kết quả tool; việc đã rõ từ đầu thì bằng nhau và agent đắt hơn. Đề do người làm tự viết |
| 9 | AG 02 | Đạt | loop.ts, test từng đường thoát | Trần thời gian và chi phí chưa xảy ra ở lượt thật |
| 10 | AG 05 | Đạt | [context.ts](../FE/src/server/ai/agent/context.ts), [test](../FE/tests/unit/ai-agent-context.test.ts), [token trước và sau](reviews/ai-016-recovery/README.md) | Sửa theo nhận xét: ngân sách tính bằng token, dòng rút gọn giữ phiên âm, cấp độ và nghĩa. Có unit test, đối chiếu ước lượng với token của một lượt thật; chưa đo lại bằng model thật. Số đo 16% là của cách nén cũ; system được cache (xem `cacheReadTokens` trong trace) |
| 11 | AG 06 | Đạt | [plan.ts](../FE/src/server/ai/agent/plan.ts), test replan | Replan và thêm bước đã xảy ra ở [lượt thật](reviews/ai-016-decision-runs.jsonl) |
| 13 | AG 08 | Đạt | [memory.ts](../FE/src/server/ai/agent/memory.ts), [test](../FE/tests/unit/ai-agent-memory.test.ts) | Lưu file cục bộ, chưa phải database |
| 14 | AG 09 | Đạt | [checkpoint.ts](../FE/src/server/ai/agent/checkpoint.ts), [test](../FE/tests/unit/ai-agent-checkpoint.test.ts) | Đã giết tiến trình thật rồi resume 2 ca, mỗi ca một lần: [log](reviews/ai-016-recovery/README.md) |

Đã nộp lên DoD checklist ngày 2026-12-26: cả 9 mục đánh "Đạt", đang chờ người chấm xác nhận. Link evidence trỏ nhánh `wip/ai-016` (commit `416848e`), không xoá nhánh này.

## Nhận xét của người chấm (2026-12-29)

Đạt 9 mục, cần bổ sung 5 mục:

| Mã | Nhận xét | Tình trạng |
| --- | --- | --- |
| A04 | Quyền chỉ đọc chưa đủ chặt | Đã sửa: ba reviewer không còn shell, `verifier` chỉ chạy lệnh kiểm tra, vai `verify` không giao cho Codex |
| A06 | Bash vẫn ghi đè được migration | Đã sửa: hook tách lệnh shell thành từng từ rồi chặn lệnh ghi, `verify.mjs` so SHA-256; các cách lọt hook do subagent tìm ra (F2–F5) đã có test |
| A07 | Thiếu trace chứng minh tách ngữ cảnh và phiên chính kiểm lại | Đã có [trace và bảng kiểm lại](reviews/ai-016-subagent/README.md); 8 phát hiện đều tái hiện được, đã sửa và có test |
| AG 01 | Agent chưa hơn workflow cố định | Đã sửa: agent được thêm bước theo kết quả tool; tiêu chí chốt trước, đo 3 lần, [9/10 so với 6/10](plans/agent-g4/danh-gia.md) (mục 6 và 7) |
| AG 05 | Đếm ký tự, nén mất IPA/CEFR | Đã sửa, chưa đo lại bằng model thật; ghi chú bộ nhớ được giữ nguyên khi nén (F8) |

## Mentor nhờ sửa trên lộ trình AIM (2026-12-30)

| Mã | Góp ý | Tình trạng |
| --- | --- | --- |
| A04 | Tách bước lập kế hoạch chỉ đọc để người duyệt trước khi thực thi | Đã nộp lại 2026-12-30, chờ chấm: kế hoạch có bước ghi phải được duyệt, tool mặc định chỉ đọc. [ADR 0012, phần bổ sung](decisions/0012-ai-016-study-agent.md), [policy.ts](../FE/src/server/ai/agent/policy.ts), [test](../FE/tests/unit/ai-agent-plan-approval.test.ts) |
| A04 | Chặn nội dung chèn lệnh bị lưu vào bộ nhớ | Đã nộp lại 2026-12-30, chờ chấm: chặn lúc ghi, giữ lại lúc đọc, chỉ ghi khoá đã duyệt. [instruction-text.ts](../FE/src/server/ai/guardrails/instruction-text.ts), [test](../FE/tests/unit/ai-instruction-text.test.ts) |
| A08 | Bảng đối chiếu từng loại lỗi với một ca; thêm ca cho trường `reason` thừa | Đã nộp lại 2026-12-30, chờ chấm: 12 loại lỗi, mỗi loại một ca, `reason` là ca L2. [Bảng](reviews/ai-016-failure-cases.md) |

Nộp lại bằng `node harness/aim-submit.mjs`; nội dung nộp ở [aim-submissions](aim-submissions/).

Prompt hệ thống đã đổi, nên các số pass^3 đo trước ngày này không còn áp dụng cho bản hiện tại. Chưa đo lại bằng model thật.

## Review bảo mật (tự review, chưa có người độc lập)

Đã kiểm: `userId` được mã hoá hex thành tên file nên không thoát thư mục; `runId` theo mẫu chặt; file ghi với quyền 0600 bằng ghi tạm rồi đổi tên; credential bị từ chối; adapter CLI chỉ đổi `stop_reason` khi đã có `structured_output`; canary 4/4 đạt trên CLI 2.1.352.

Còn tồn tại, phải xử lý trước khi mở cho người dùng thật:

- Bộ nhớ: từ 2026-12-30 có bộ chặn chèn lệnh lúc ghi và lúc đọc, và chỉ ghi khoá trong kế hoạch đã duyệt. Bộ chặn dựa trên mẫu câu nên vẫn có thể sót.
- Checkpoint không ghi `userId`: người gọi `resume` phải tự đảm bảo dùng đúng tool của đúng người.
- Checkpoint và trace chứa nội dung bài viết dạng rõ; chưa có xoá theo hạn.
- Người sửa được file checkpoint có thể tạo `pendingSave` để lưu không qua duyệt (cần quyền ghi file trên máy).
