# AI-016: subagent tách ngữ cảnh và phiên chính kiểm lại (A07)

Lượt chạy thật ngày 2026-12-29, trên code `65e9cb3` (muốn tái hiện lỗi thì checkout đúng commit này). Phiên chính giao cho một subagent chỉ đọc việc review bảo mật agent ôn tập, rồi tái hiện từng phát hiện bằng code trước khi tin.

## 1. Tách ngữ cảnh

| | Subagent | Phiên chính nhận về |
| --- | ---: | ---: |
| Nội dung file đã đọc | 291.239 ký tự, 41 lần `Read` (4 lần lỗi) | 0 |
| Ngữ cảnh ở lượt gọi cuối | 164.839 token | – |
| Báo cáo | – | 5.852 ký tự, khoảng 2% số đã đọc |

- Subagent bắt đầu với ngữ cảnh riêng 16.412 token, không có hội thoại của phiên chính; chỉ nhận [đề bài](prompt.md) và [diff](input.diff).
- [Trace](trace.jsonl): 6 lượt gọi model, từng file đã đọc, kích thước kết quả, số token. Không chép nội dung file.
- Chỉ dùng `Read`, không ghi file và không chạy lệnh.

## 2. Phiên chính kiểm lại

[Báo cáo gốc](report.md) được giữ nguyên. Mỗi phát hiện được chạy lại bằng [repro.test.ts.txt](repro.test.ts.txt), kết quả ở [repro.jsonl](repro.jsonl). Lệnh trong phát hiện về hook không được chạy, chỉ đưa vào hàm `decide` để lấy phán quyết.

| ID | Phát hiện | Kết quả kiểm | Kết luận |
| --- | --- | --- | --- |
| F1 | Chết giữa lúc gọi model thì mất chi phí và số lượt | Tiêu 200.000, state ghi 100.000; 2 lượt gọi, ghi 1 | Đúng |
| F2 | Dấu `'` trong chú thích che dòng lệnh sau | Cả hai chế độ cho qua `rm` | Đúng |
| F3 | Phần sau dấu `>` bị bỏ khi kiểm | Cho qua cả hai lệnh | Đúng |
| F4 | `sed -I`, `xargs` lọt hook | Cho qua cả hai lệnh | Đúng |
| F5 | Tên file mới che glob; `git checkout -- .` | Cho qua cả hai lệnh | Đúng |
| F6 | Đặt cờ trong ngoặc kép qua được `--checks-only` | Cho qua cả hai lệnh | Đúng |
| F7 | Bộ nhớ nhận `mật khẩu: ...`, khoá AWS, URL có mật khẩu | Lưu cả ba | Đúng |
| F8 | Nén cắt ghi chú còn 60 ký tự, không báo | Mất phần cuối, không `escalate` | Đúng |

Đối chứng: `rm` thẳng vào migration, `rm -rf FE` ở `--checks-only` và ghi chú `password=example` đều bị chặn như mong đợi.

**Trạng thái: cả 8 lỗi đã sửa ngày 2026-12-29**, mỗi lỗi có unit test. Chạy lại cùng bộ tái hiện trên code đã sửa: [repro-after.jsonl](repro-after.jsonl), F2–F6 đều bị chặn, F7 bị từ chối, F8 giữ đủ ghi chú.

- **F1:** lượt và chi phí tối đa được ghi vào checkpoint trước khi gọi model; có câu trả lời thì thay bằng chi phí thật. Ca F1 của bộ tái hiện giả lập lỗi ở lần ghi, nên sau khi sửa nó dừng trước khi gọi model. Ca chết giữa lúc gọi nằm trong `FE/tests/unit/ai-agent-checkpoint.test.ts`.
- **F2–F6:** hook tách lệnh thành từng từ như shell (ngoặc, chú thích, heredoc, redirect) thay vì dò chuỗi thô.
- Test do phiên chính viết sau khi biết lỗi; chưa có review độc lập lần hai.

## Giới hạn

- Một lượt chạy, một subagent. 8/8 đúng ở lượt này không nói lên tỉ lệ đúng nói chung, và không đo được lỗi bị bỏ sót.
- Subagent chạy bằng định nghĩa cũ của phiên, nên vẫn được cấp `Bash`; nó không dùng vì đề bài cấm. Quyền không shell của `65e9cb3` chưa được thử thật.
- Subagent báo `Glob` và `Grep` không có trong phiên này. Với định nghĩa mới, reviewer trên máy này có thể chỉ còn `Read`.
- Trong bản lưu của đề bài và báo cáo, đường dẫn máy được thay bằng `<worktree>`.

## Chạy lại phần kiểm

```bash
cp docs/reviews/ai-016-subagent/repro.test.ts.txt FE/tests/unit/ai-016-subagent-repro.test.ts
cd FE && REPRO_OUT=/tmp/repro.jsonl npx --no-install vitest run tests/unit/ai-016-subagent-repro.test.ts
rm tests/unit/ai-016-subagent-repro.test.ts
```
