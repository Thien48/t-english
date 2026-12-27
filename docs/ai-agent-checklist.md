# Checklist: Agent (G4) trong T-English

Cập nhật 2026-12-26. Tự đánh giá, chưa phải kết quả chấm. Trạng thái chính thức nằm ở `harness/feature_list.json` (AI-016).

Plan: [agent-g4](plans/agent-g4/README.md) · [cách hoạt động](plans/agent-g4/cach-hoat-dong.md) · [đánh giá](plans/agent-g4/danh-gia.md)

Chín mục của AI-016 (năm mục còn lại đã nộp trước đó và đang chờ xác nhận):

| # | Mã | Tự đánh giá | Bằng chứng | Giới hạn |
| --- | --- | --- | --- | --- |
| 1 | A01 | Đạt | [loop.ts](../FE/src/server/ai/agent/loop.ts), [test](../FE/tests/unit/ai-agent-loop.test.ts), [lượt chạy](reviews/ai-016-runs.jsonl) | Đủ 8 stop reason của API (bổ sung `pause_turn`, `stop_sequence`, `model_context_window_exceeded` sau khi nộp). Chạy thật chỉ gặp `completed`, `escalated`, `no_progress`; lý do khác test bằng model giả |
| 5 | A06 | Đạt | [hook](../.claude/hooks/guard.mjs), [test](../FE/tests/unit/ai-agent-guard-hook.test.ts), cổng hoàn thành trong loop.ts | Hook test bằng cách gọi trực tiếp; lệnh shell sửa migration không bị chặn |
| 7 | A08 | Đạt | [bảng lỗi lần 1](reviews/ai-016-failure-taxonomy-v1.md), [lần 2](reviews/ai-016-failure-taxonomy.md), [trace](reviews/ai-016-runs.jsonl) | 20 lượt chạy kịch bản, thêm 30 lượt đo [pass^3 9/10](reviews/ai-016-passk.md); vẫn là mẫu nhỏ |
| 8 | AG 01 | Đạt | [ADR 0012](decisions/0012-ai-016-study-agent.md) | Lý do chọn agent thay workflow yếu: xem đánh giá |
| 9 | AG 02 | Đạt | loop.ts, test từng đường thoát | Trần thời gian và chi phí chưa xảy ra ở lượt thật |
| 10 | AG 05 | Đạt | [context.ts](../FE/src/server/ai/agent/context.ts), [test](../FE/tests/unit/ai-agent-context.test.ts), [token trước và sau](reviews/ai-016-recovery/README.md) | Nén chỉ kích hoạt khi hạ ngân sách xuống 6.000 ký tự: giảm 16% token vào nhưng mất phiên âm, cấp độ của từ cũ; system được cache (xem `cacheReadTokens` trong trace) |
| 11 | AG 06 | Đạt | [plan.ts](../FE/src/server/ai/agent/plan.ts), test replan | Replan chưa xảy ra ở lượt thật |
| 13 | AG 08 | Đạt | [memory.ts](../FE/src/server/ai/agent/memory.ts), [test](../FE/tests/unit/ai-agent-memory.test.ts) | Lưu file cục bộ, chưa phải database |
| 14 | AG 09 | Đạt | [checkpoint.ts](../FE/src/server/ai/agent/checkpoint.ts), [test](../FE/tests/unit/ai-agent-checkpoint.test.ts) | Đã giết tiến trình thật rồi resume 2 ca, mỗi ca một lần: [log](reviews/ai-016-recovery/README.md) |

Đã nộp lên DoD checklist ngày 2026-12-26: cả 9 mục đánh "Đạt", đang chờ người chấm xác nhận. Link evidence trỏ nhánh `wip/ai-016` (commit `416848e`), không xoá nhánh này.

## Review bảo mật (tự review, chưa có người độc lập)

Đã kiểm: `userId` được mã hoá hex thành tên file nên không thoát thư mục; `runId` theo mẫu chặt; file ghi với quyền 0600 bằng ghi tạm rồi đổi tên; credential bị từ chối; adapter CLI chỉ đổi `stop_reason` khi đã có `structured_output`; canary 4/4 đạt trên CLI 2.1.352.

Còn tồn tại, phải xử lý trước khi mở cho người dùng thật:

- Bộ nhớ ghi không cần duyệt: văn bản chèn lệnh có thể được lưu lại và ảnh hưởng lượt sau.
- Checkpoint không ghi `userId`: người gọi `resume` phải tự đảm bảo dùng đúng tool của đúng người.
- Checkpoint và trace chứa nội dung bài viết dạng rõ; chưa có xoá theo hạn.
- Người sửa được file checkpoint có thể tạo `pendingSave` để lưu không qua duyệt (cần quyền ghi file trên máy).
