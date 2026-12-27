# Checklist G6: Orchestrator

Tự đánh giá ngày 2026-12-27, chưa phải kết quả chấm. Feature: AI-019. **Chưa nộp mục nào lên AIM.** Có mục "Chưa đạt" thì điểm module tối đa 69.

| # | Mục | Trạng thái | Bằng chứng | Còn thiếu |
| --- | --- | --- | --- | --- |
| 1 | O01: chọn routing hay orchestrator-workers, có lý do | Có đủ bằng chứng | [ADR 0014](decisions/0014-ai-019-writing-orchestrator.md), `router.ts`, [router đúng 30/30](reviews/ai-019-router.json) | Người học cần tự giải thích được |
| 2 | O02: trần thời gian, bước, token, chi phí, song song và đường lùi | Có đủ bằng chứng | Bảng trần trong [ADR 0014](decisions/0014-ai-019-writing-orchestrator.md), `run-budget.ts`, `ai-orchestrator-engine.test.ts` | |
| 3 | O03: evaluator theo rubric, vòng sửa có giới hạn | Có đủ bằng chứng | `evaluator.ts`, `optimize.ts`, `ai-orchestrator-evaluator.test.ts`, [3 vòng sửa với model thật](reviews/ai-019-revision-runs.json): điểm 2,10 → 4,80; 3,90 → 4,35; 4,25 → 4,35 | |
| 4 | Worker hỏng thì xuống cấp êm | Có đủ bằng chứng | [Chạy thật có gây lỗi giả lập](reviews/ai-019-build-log.md), `ai-orchestrator-regressions.test.ts` | |
| 5 | AG11: giới hạn song song, timeout và số lượt mỗi worker, tóm tắt ngắn, nêu tên phần hỏng | Có đủ bằng chứng | `workers.ts`, `aggregate.ts`, test "never runs more than three workers at once" | |
| 6 | AG12: hiệu chỉnh với 30–50 điểm người chấm, prompt khác, trả bản tốt nhất | Có đủ bằng chứng, kèm lưu ý | [40 điểm của người chấm IELTS 8.5](reviews/ai-019-calibration.md) theo xác nhận của chủ dự án: khớp 37/40, riêng 24 mẫu đo một lần khớp 24/24; prompt riêng; test giữ bản tốt nhất đạt | Bản ghi gốc của người chấm, vì 40 mẫu được lưu trong 4 phút 13 giây |

## Việc còn lại

- [x] Xác nhận nguồn của 40 điểm đã nhập
- [x] Chạy evaluator trên 40 mẫu và đối chiếu với Codex
- [x] Đối chiếu điểm evaluator đã lưu với 40 điểm đã nhập
- [x] Ghi lại vòng sửa với model thật
- [ ] Chạy A, B, C trên 8 bài holdout; chủ dự án chọn 8 cặp bản nâng cấp
- [ ] Review bảo mật và UI
- [ ] Chạy test server với PostgreSQL dùng một lần
- [ ] Ghi evidence vào harness
- [x] ADR 0014
- [x] Đo router trên 30 yêu cầu
- [x] Kiểm tra độ khó của bài viết: [một lượt gọi đã tìm được 94,8% lỗi](reviews/ai-019-compare.md), nên không so phần tìm lỗi
