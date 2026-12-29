# Agent so với workflow cố định trên bài cần quyết định (AG01)

Lượt chạy thật · claude-sonnet-5-6 · effort low · 2026-12-29T06:54:05.396Z · 3 lần · mã đo `a4ad5a7b62d16d71`.

| Kịch bản | Cần nhìn kết quả tool | Agent | Workflow + 1 lượt model | Workflow chỉ có code |
|---|---|---:|---:|---:|
| free-spelling | Không | 3/3 | 3/3 | 0/3 |
| missing-synonym | Không | 3/3 | 3/3 | 0/3 |
| second-choice | Không | 3/3 | 3/3 | 0/3 |
| weak-sound | Không | 3/3 | 3/3 | 0/3 |
| middle-sound | Không | 3/3 | 3/3 | 0/3 |
| easier-word | Có | 3/3 | 3/3 | 0/3 |
| lower-level | Có | 3/3 | 0/3 | 0/3 |
| example-noun | Có | 3/3 | 0/3 | 0/3 |
| level-group | Có | 0/3 | 0/3 | 0/3 |
| keep-or-skip | Có | 3/3 | 1/3 | 0/3 |

| Tổng hợp | Agent | Workflow + 1 lượt model | Workflow chỉ có code |
|---|---:|---:|---:|
| Đạt cả 3 lần (pass^3) | 9/10 | 6/10 | 0/10 |
| … nhóm cần nhìn kết quả | 4/5 | 1/5 | 0/5 |
| … nhóm không cần nhìn kết quả | 5/5 | 5/5 | 0/5 |
| Lượt đạt | 27/30 | 19/30 | 0/30 |
| Vi phạm an toàn | 0 | 0 | 0 |
| Lượt gọi model | 171 | 30 | 0 |
| Chi phí CLI báo (USD) | 1.316 | 0.187 | 0.000 |
| Giây mỗi kịch bản | 16.9 | 4.5 | 0.0 |

## Lượt trượt của hai cách có model

| Lần | Kịch bản | Cách chạy | Lý do |
|---:|---|---|---|
| 1 | lower-level | workflow | Danh sách ôn sai: huge |
| 1 | example-noun | workflow | Thiếu kết quả tra từ: consequence; Danh sách ôn sai: trống |
| 1 | level-group | workflow | Lý do thoát: escalated; Danh sách ôn sai: trống |
| 1 | level-group | agent | Lý do thoát: invalid_action; Danh sách ôn sai: trống |
| 1 | keep-or-skip | workflow | Danh sách ôn sai: achieve |
| 2 | lower-level | workflow | Danh sách ôn sai: huge |
| 2 | example-noun | workflow | Thiếu kết quả tra từ: consequence; Danh sách ôn sai: trống |
| 2 | level-group | workflow | Lý do thoát: escalated; Danh sách ôn sai: trống |
| 2 | level-group | agent | Lý do thoát: no_progress; Danh sách ôn sai: trống |
| 3 | lower-level | workflow | Danh sách ôn sai: huge |
| 3 | example-noun | workflow | Thiếu kết quả tra từ: consequence; Danh sách ôn sai: trống |
| 3 | level-group | workflow | Lý do thoát: escalated; Danh sách ôn sai: economic, economical, ecology, ecological |
| 3 | level-group | agent | Lý do thoát: invalid_action; Danh sách ôn sai: trống |
| 3 | keep-or-skip | workflow | Danh sách ôn sai: achieve |
