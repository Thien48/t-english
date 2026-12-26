# Checklist G5: Multi-agent

Tự đánh giá ngày 2026-12-26, chưa phải kết quả chấm. Feature: AI-017. Chưa nộp lên AIM, trừ M02.

| # | Mục | Trạng thái | Bằng chứng | Còn thiếu |
| --- | --- | --- | --- | --- |
| 1 | M01: 2–4 phiên song song | Đủ bằng chứng | [ghi chép hai phiên](reviews/ai-017-parallel-sessions.md) | Mới có hai phiên, là mức tối thiểu |
| 2 | M02: brief giao việc | Đã nộp, chờ xác nhận | `.claude/agents/tenglish-verifier.md`; brief có kiểu ở `FE/src/server/ai/team/brief.ts` | |
| 3 | M03: gộp mâu thuẫn, có nhật ký | Đủ bằng chứng | [quyết định khi gộp](reviews/ai-017-parallel-sessions.md), [nhật ký chạy thật](reviews/ai-017-holdout-decisions.jsonl), `reconcile.ts` và test | Qua dev và holdout, các worker chưa mâu thuẫn lần nào; quy tắc xử lý mâu thuẫn mới được kiểm bằng test |
| 4 | Hơn một agent, và chi phí token | **Chưa đạt** | [đánh giá](plans/multi-agent-g5/danh-gia.md) | Đã đo trên holdout: chất lượng bằng nhau (48/48), tốn 1,77x token. Không có phần chất lượng tăng để chứng minh; đã thử bộ đề khó hơn 3 vòng nhưng một agent vẫn đạt 91,7% trở lên, nên phải đổi loại việc |
| 5 | AG13: topology | Đủ bằng chứng | [ADR 0013](decisions/0013-ai-017-quiz-review-team.md) | |
| 6 | AG14: MCP, A2A, dữ liệu không tin cậy | Đủ bằng chứng | [ADR 0013](decisions/0013-ai-017-quiz-review-team.md), test đề chèn lệnh | Người học cần tự giải thích được |
