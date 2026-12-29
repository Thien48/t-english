# AI-016: chạy tiếp sau khi bị ngắt (A02) và nén ngữ cảnh (A05)

Lượt chạy thật ngày 2026-12-28 (giờ Việt Nam; log ghi giờ UTC) · claude-sonnet-5-6 · effort low. Bổ sung cho 10 kịch bản trước, vì các kịch bản đó luôn chạy một mạch và chưa lần nào kích hoạt nén.

## A02: dừng giữa chừng rồi chạy tiếp

Tiến trình bị giết bằng `SIGKILL`, sau đó một tiến trình mới (pid khác) gọi `resume` từ `state.json`.

| Ca | Bị giết lúc nào | Khi mở lại | Kết quả |
| --- | --- | --- | --- |
| `multiple` | Sau checkpoint lượt 3, đã tra 2/3 từ | Làm tiếp từ thứ ba, không tra lại hai từ đầu | `completed` ở lượt 5 |
| `save-approved` | Đã ghi từ vào danh sách, **chưa** kịp ghi checkpoint | Thấy `pendingSave`, dùng lại khoá idempotency cũ | `completed` ở lượt 4, từ chỉ có một lần, không hỏi duyệt lại |

- `multiple`: [log](multiple.jsonl) · [kế hoạch và trạng thái lúc bị giết](multiple-state-when-killed.json) · [trạng thái cuối](multiple-state-final.json)
- `save-approved`: [log](save-approved.jsonl) · [lúc bị giết](save-approved-state-when-killed.json) · [cuối](save-approved-state-final.json)

Giới hạn: mỗi ca chạy một lần, hai thời điểm ngắt. Chưa có khoá chống hai tiến trình cùng `resume`.

## A05: số token trước và sau khi dọn ngữ cảnh

> Số đo dưới đây là của cách nén cũ (ngân sách tính bằng ký tự). Từ 2026-12-29 ngân sách tính bằng token (mặc định 16.000) và dòng rút gọn giữ phiên âm, từ loại, cấp độ, nghĩa ngắn. **Chưa đo lại bằng model thật**; chạy lại ba nhánh `context:` sẽ ghi đè các log này.

Cùng một bài (tra 7 từ, 9 lượt), mỗi nhánh chạy 2 lần. Token vào = `inputTokens + cacheReadTokens + cacheWriteTokens` do CLI báo, gồm cả phần system và phần CLI tự thêm.

| Lượt | Không nén (lần 1 / 2) | Có nén (lần 1 / 2) | Kết quả tool đã rút gọn |
| ---: | ---: | ---: | ---: |
| 1 | 3.740 / 3.741 | 3.740 / 3.740 | 0 |
| 2 | 4.341 / 4.316 | 4.316 / 4.311 | 0 |
| 3 | 5.084 / 5.058 | 5.059 / 5.052 | 0 |
| 4 | 5.701 / 5.676 | 5.676 / 5.669 | 0 |
| 5 | 6.151 / 6.124 | 5.418 / 5.412 | 1 |
| 6 | 6.763 / 6.737 | 5.444 / 5.439 | 2 |
| 7 | 7.045 / 7.018 | 5.301 / 5.296 | 3 |
| 8 | 7.317 / 7.291 | 4.993 / 4.985 | 4 |
| 9 | 7.573 / 7.547 | 4.987 / 4.980 | 5 |
| **Tổng** | **53.715 / 53.508** | **44.934 / 44.884** | |

Trung bình giảm **16%** cả lượt chạy và **34%** ở lượt cuối. Log: [không nén](context-full.jsonl) · [có nén](context-compact.jsonl) · [ngân sách mặc định](context-default.jsonl)

Đọc cho đúng:

- **Nén chỉ kích hoạt vì ngân sách được hạ xuống 6.000 ký tự cho phép đo.** Với mặc định 24.000 ký tự, prompt của bài này cao nhất khoảng 8.100 ký tự nên không nén lần nào (54.007 / 54.258 token).
- **Nén làm mất thông tin.** Cả 6 lượt chạy đều `completed` và tra đủ 7/7 từ. Nhưng ở nhánh có nén, bảng ôn cuối thiếu phiên âm và cấp độ của 5 từ đầu, vì dòng rút gọn của `find_word` chỉ giữ tên từ. Agent có nói rõ chỗ thiếu.
- Vì vậy chưa nên hạ ngân sách mặc định. Muốn hạ thì dòng rút gọn phải giữ thêm phiên âm, cấp độ và nghĩa, rồi đo lại.
- Không kết luận về chi phí: tiền phụ thuộc cache và chênh nhau giữa hai lần chạy cùng nhánh.

Quyết định quan trọng (kế hoạch, bước đã xong, từ bị từ chối lưu, kết quả tool đầy đủ) luôn nằm trong `state.json`; nén chỉ đổi phần gửi cho model.

## Chạy lại

```bash
cd FE
for p in start:multiple resume:multiple start:save-approved resume:save-approved context:full context:compact context:default; do
  AI_LIVE_RECOVERY=$p npx vitest run tests/unit/ai-agent-recovery-live.test.ts
done
```

Hai lệnh `start:` báo lỗi worker thoát là đúng: tiến trình bị giết có chủ đích. Tổng chi phí CLI báo cho đợt này: khoảng 0,85 USD.
