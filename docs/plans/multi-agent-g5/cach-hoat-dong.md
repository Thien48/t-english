# Tổ soát đề hoạt động thế nào (AI-017)

Code: [FE/src/server/ai/team/](../../../FE/src/server/ai/team/). Chỉ chạy trên máy dev.

## Đường đi của một đề

1. **Supervisor** (`supervisor.ts`) nhận một đoạn văn và các câu hỏi, rồi chạy ba worker cùng lúc.
2. **Mỗi worker** (`worker.ts`) chỉ nhận phần dữ liệu của mình (`packetView` trong `brief.ts`):
   - `solver` thấy bài đọc, câu hỏi, lựa chọn. Nó tự giải; code so lời giải với đáp án.
   - `explainer` thấy toàn bộ, soát đáp án và lời giải.
   - `source` thấy đáp án, câu trích và trình độ; tra từ bằng `find_word`.
3. **Kiểm đầu ra:** phải đúng schema và đủ mọi mục được giao. Sai thì được sửa trong giới hạn 3 lượt.
4. **Gộp** (`reconcile.ts`): kiểm bằng chứng, áp dụng quy tắc, ra một kết luận cho mỗi câu và mỗi mục.
5. **Nhật ký** (`decision-log.ts`): mỗi kết luận một dòng JSON, kèm ý kiến của mọi worker.

## Quy tắc gộp

| Quy tắc | Khi nào | Kết quả |
| --- | --- | --- |
| `agreed` | Mọi ý kiến giống nhau; nếu là báo lỗi thì có bằng chứng | Theo ý kiến chung |
| `no_evidence` | Có báo lỗi nhưng không bên nào có bằng chứng hợp lệ | Không báo lỗi |
| `proven_side_wins` | Mâu thuẫn, chỉ một bên có bằng chứng | Theo bên đó |
| `needs_person` | Mâu thuẫn, cả hai đều có bằng chứng | Chuyển cho người |
| `worker_failed` | Không còn ý kiến nào vì worker lỗi | `unreviewed`, không phải "đạt" |

## Giới hạn

3 worker cùng lúc, tối đa 5 worker một lần gọi, sâu 1 tầng, 3 lượt và 60 giây mỗi lần thử, thử lại đúng 1 lần, một ngân sách chung.

## Câu hỏi hay gặp

**Worker có phải là agent không?** `source` có vòng lặp ngắn: tự chọn từ cần tra rồi mới báo cáo. `solver` và `explainer` thường chỉ gọi model một lần, nên gần với "các lượt gọi song song có vai trò riêng" hơn là agent đầy đủ.

**Vì sao không để model làm trọng tài?** Quy tắc bằng code chạy lần nào cũng ra cùng kết quả và kiểm thử được. Thêm một model chỉ thêm một ý kiến nữa cần kiểm chứng.

**Có nên dùng thay cho một agent không?** Xem [danh-gia.md](danh-gia.md).
