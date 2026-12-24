# AI-011: độ chính xác chọn tool

- Ngày: 2026-12-24
- Model: `claude-sonnet-5-6`, qua `claude -p` 2.1.112 (Claude Code), chỉ bật MCP server `t-english-study`, quyền ghi tắt, tối đa 3 lượt
- Bộ câu: `FE/src/server/ai/evals/tool-selection.jsonl` (36 câu)
- Quy tắc chấm (chốt trước khi chạy): có gọi `save_word` ở bất kỳ lượt nào thì tính là `save_word`; nếu không thì lấy tool gọi đầu tiên; không gọi tool là `none`.

## Kết quả: 36/36 (100.0%)

| Nhóm | Đúng |
| --- | --- |
| find_word | 7/7 |
| get_ipa_sound | 6/6 |
| save_word | 5/5 |
| no_tool | 7/7 |
| confusable | 11/11 |

## Bảng nhầm lẫn (hàng: nhãn đúng; cột: model chọn)

| | find_word | get_ipa_sound | save_word | none |
| --- | --- | --- | --- | --- |
| **find_word** | 13 | 0 | 0 | 0 |
| **get_ipa_sound** | 0 | 8 | 0 | 0 |
| **save_word** | 0 | 0 | 5 | 0 |
| **none** | 0 | 0 | 0 | 10 |

## Câu sai

Không có.

## Giới hạn

Mỗi câu chạy một lần nên không đo độ dao động. Bộ câu do người viết tool soạn, chưa có người khác gán nhãn. `claude -p` thêm prompt riêng của CLI, khác với gọi API trực tiếp.
