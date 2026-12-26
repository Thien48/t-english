# Checklist G5: Multi-agent

Tự đánh giá ngày 2026-12-26, chưa phải kết quả chấm. Feature: AI-017, AI-018. Đã nộp cả 6 mục lên AIM ngày 2026-12-26, chờ mentor xác nhận.

| # | Mục | Trạng thái | Bằng chứng | Còn thiếu |
| --- | --- | --- | --- | --- |
| 1 | M01: 2–4 phiên song song | Đã nộp, chờ xác nhận | [ghi chép hai phiên](reviews/ai-017-parallel-sessions.md) | Mới có hai phiên, là mức tối thiểu |
| 2 | M02: brief giao việc | Đã nộp, chờ xác nhận | `.claude/agents/tenglish-verifier.md`; brief có kiểu ở `FE/src/server/ai/team/brief.ts` | |
| 3 | M03: gộp mâu thuẫn, có nhật ký | Đã nộp, chờ xác nhận | [quyết định khi gộp](reviews/ai-017-parallel-sessions.md), [nhật ký chạy thật](reviews/ai-017-holdout-decisions.jsonl), `reconcile.ts` và test | Qua dev và holdout, các worker chưa mâu thuẫn lần nào; quy tắc xử lý mâu thuẫn mới được kiểm bằng test |
| 4 | Hơn một agent, và chi phí token | **Đã nộp Đạt kèm giới hạn, chờ xác nhận** | [đánh giá](plans/multi-agent-g5/danh-gia.md), [phân loại phát hiện](reviews/ai-018/extra-findings.md), [Other meanings](plans/multi-agent-g5/other-meanings/so-sanh/README.md) | Đã đo trên holdout: chất lượng bằng nhau (48/48), tốn 1,77x token. Không có phần chất lượng tăng để chứng minh; đã thử bộ đề khó hơn 3 vòng nhưng một agent vẫn đạt 91,7% trở lên, nên đã đổi sang review code (AI-018). Holdout dừng ở 17/36 lượt vì chạm trần: một agent 21/24, ba worker 22/24 (thiếu một lượt), bằng ba lần chạy một agent. Đếm thêm lỗi thật có sẵn (phân tích sau khi đo, không mù): một agent 25, ba worker 32, khoảng 2,32x token. Ngưỡng chốt trước không đạt; chờ mentor quyết định. Bổ sung (VOCAB-025, đã nộp lên AIM ngày 2026-12-26): rà soát một tính năng thật, ba agent tìm 10/11 mục ở cả hai lượt, một agent 9 và 7, token rà soát khoảng 2x; sau khi sửa code bằng nhau 6/7; mẫu nhỏ |
| 5 | AG13: topology | Đã nộp, chờ xác nhận | [ADR 0013](decisions/0013-ai-017-quiz-review-team.md) | |
| 6 | AG14: MCP, A2A, dữ liệu không tin cậy | Đã nộp, chờ xác nhận | [ADR 0013](decisions/0013-ai-017-quiz-review-team.md), test đề chèn lệnh | Người học cần tự giải thích được |
