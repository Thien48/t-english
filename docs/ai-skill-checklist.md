# Checklist: Skill (G2) trong T-English

Cập nhật ngày 2026-12-25. Trạng thái chính thức và bằng chứng nằm ở `harness/feature_list.json` (AI-008); file này là bản tóm tắt.
Nguồn: Training Portal, "Module outcome checklist" (6 mục MUST) và gateway của G2. Đây là tự đánh giá, chưa phải kết quả chấm.
Portal ghi: một mục checklist không đạt thì điểm module bị chặn ở 69, trong khi điểm đạt là 70.

## 1. Đang ở đâu

- Skill nộp bài: [writing-correction](../.agents/skills/writing-correction/SKILL.md) 1.2.0 (AI-008, `completed`).
- **6/6 mục MUST đạt** (tự đánh giá). **Đã có review kỹ thuật AI-008-V3** của Codex theo yêu cầu của owner, xem mục 3.
- Kiểm tại chỗ ngày 2026-12-25: test của skill 6/6 pass; bản `.agents` và `.claude` giống hệt nhau.

## 2. Sáu mục MUST

| # | Mã | Yêu cầu (rút gọn) | Tình trạng | Bằng chứng | Còn thiếu |
| --- | --- | --- | --- | --- | --- |
| 1 | S01 | Thư mục skill đúng chuẩn: tên, mô tả ≤1.024 ký tự, tên trùng thư mục | Đạt | [SKILL.md](../.agents/skills/writing-correction/SKILL.md) (mô tả dưới 1.024 ký tự), [test](../FE/tests/unit/ai-writing-correction-skill.test.ts) | |
| 2 | S02 | Trace nạp ba tầng; SKILL.md gọn | Đạt | [báo cáo AI-008](reviews/ai-008-skill-eval.md), trường `trace` trong các file `reviews/ai-008-outcome-*.json` | |
| 3 | S03, S04 | Qua test trigger và thắng baseline không có skill | Đạt | 1.2.0: trigger 1,00 / 1,00 trên 34 prompt; [bộ 30 ca](reviews/ai-008-outcome-v2-gold-review.md): 30/30 so với 28/30 | Giới hạn: chạy một lần, cách nhau 2 ca, bộ ca đã bị xem kết quả từ 1.1.0; bộ development (bản 1.0.0 thua 33/34) chưa chạy lại |
| 4 | S05 | Ghi quyền và mức tự do cho mọi script | Đạt | Mục "Permissions and freedom" của SKILL.md, ma trận ở mục 3 | |
| 5 | S06 | Vòng lặp có giới hạn và một quy trình mặc định | Đạt | Workflow: tối đa 2 lần sửa, hết lượt thì báo mã lỗi | |
| 6 | S07 | Owner, version, changelog, đánh giá bản phát hành | Đạt | SKILL.md, [CHANGELOG](../.agents/skills/writing-correction/CHANGELOG.md), [báo cáo](reviews/ai-008-skill-eval.md), mục 4 | |

### Gateway

| Tiêu chí | Tình trạng |
| --- | --- |
| Trigger precision và recall trên ≥20 prompt có nhãn | Đạt (34 prompt; ngưỡng tự đặt 0,9) |
| Outcome thắng baseline | Đạt (30/30 so với 28/30) |
| Peer review script và quyền | Codex đã review và chấp nhận phạm vi eval cục bộ, xem mục 3 |
| Vòng validate → fix có giới hạn, không tham chiếu vòng | Đạt |
| Thiếu input thì hỏi hoặc dừng, không bịa | Đạt (mục "Inputs") |
| Retry script tối đa 2 lần với input đã đổi | Đạt |

### Sản phẩm phải nộp (50 điểm Practical)

| Mã | Sản phẩm | Tình trạng |
| --- | --- | --- |
| S01 | SKILL.md và trace gọi skill | Có |
| S03 | Kết quả test và peer review | Có biên bản AI-008-V3 và biên bản review script 1.1.1 ở mục 3 (cả hai do AI) |
| S04 | ≥10 prompt nên và ≥10 không nên; ma trận nhầm lẫn với skill gần giống; mô tả trước và sau | Có: 12 + 22, ma trận và mô tả trước/sau trong [báo cáo](reviews/ai-008-skill-eval.md) |
| S05 | Ma trận quyền, sandbox, biên bản review script, một trace bị từ chối | Có ma trận, trace và biên bản review ở mục 3 |
| S06 | Hai trace: vòng lặp hội tụ, và dừng ở trần | Có, với lỗi tiêm vào: hội tụ ở lần 2; dừng sau đúng 3 lần |
| S07 | Mục registry, báo cáo đánh giá, changelog | Có |

## 3. Ma trận quyền (S05)

Cấu hình khi đánh giá ([eval-writing-correction.mjs](../harness/eval-writing-correction.mjs)): `claude -p` trong thư mục tạm
chứa bản sao skill, mã kiểm tra của ứng dụng và liên kết tới `FE/node_modules`, không settings người dùng, không MCP, bốn tool `Skill, Read, Write, Bash`.

| Hành động | Quyền |
| --- | --- |
| `Skill` (nạp skill) | allow |
| `Read` | allow ở cấp tool. Skill hướng dẫn đọc file quy tắc. |
| `Write` | allow ở cấp tool. Skill yêu cầu chỉ ghi hai file tạm. Harness không giới hạn tool theo hai đường dẫn này. |
| `Bash`: `node .agents/skills/writing-correction/scripts/validate.mjs …` | allow |
| `Bash`: lệnh chỉ đọc trong thư mục làm việc (`cat`, `grep`) | **allow** (Claude Code tự cho phép) |
| `Bash`: các lệnh còn lại | Harness không cấp phép trước. Trace ghi nhận một lần Claude Code chặn `cat` đọc ngoài thư mục làm việc. |
| Tool khác, MCP | không được cấp |

Trong phiên làm việc thường, quyền theo cấu hình của người chạy; skill không tự cấp thêm quyền. Thư mục tạm không phải sandbox
của hệ điều hành. Ma trận cũ ghi mọi lệnh khác bị chặn là sai: trace ngày 2026-12-25 cho thấy lệnh chỉ đọc vẫn chạy. Skill cấm
việc này bằng chỉ dẫn (bước 4), không phải bằng quyền.

### Biên bản AI-008-V3 — 2026-12-25

Codex review skill 1.1.0 theo yêu cầu của owner trên working tree tại HEAD `acda95b`. **Chấp nhận quyền Bash chỉ đọc cho eval cục bộ dùng dữ liệu mẫu.** Khi diễn giải kết quả eval, cần tính đến việc agent có thể đọc cách validator chấm câu trả lời.

- [Script](../.agents/skills/writing-correction/scripts/validate.mjs) đọc tối đa hai file dữ liệu theo đường dẫn bên gọi truyền vào và in một dòng JSON ra stdout. Node cũng nạp validator, schema và phụ thuộc. Trong script và mã validator của dự án dùng bình thường, không thấy thao tác ghi file, gọi mạng hay tạo tiến trình con. Riêng harness cố ý thay validator trong thư mục tạm khi thử vòng retry. Bản dùng cho trace đó có ghi dấu đếm lượt chạy.
- **Giới hạn quyền đọc và ghi.** Script không kiểm tra đường dẫn có nằm trong thư mục tạm. Harness cấp trước `Read` và `Write` ở cấp tool. Phạm vi hai file tạm dựa vào chỉ dẫn và quyền của tiến trình. Nếu cần cô lập dữ liệu riêng tư, phải giới hạn quyền ở môi trường chạy.
- **Bằng chứng Bash.** [Trace](reviews/ai-008-traces-2026-12-25T09-46-59-176Z.json) ghi nhận Claude Code chặn một lệnh `cat` có đường dẫn ngoài workspace, rồi cho phép đọc script, schema và validator bên trong. Bước 4 của skill cấm agent tự đọc mã để sửa câu trả lời. Trace cho thấy agent vẫn làm được việc đó.
- **Kiểm tra tại thời điểm review.** Chạy `npm test -- tests/unit/ai-writing-correction-skill.test.ts` trong `FE`, đạt 6/6, gồm chấp nhận đáp án hợp lệ, từ chối đầu vào hoặc đầu ra sai và báo lỗi khi thiếu file. Kết luận về I/O dựa trên đọc mã và trace hiện có. Bộ test này không đo quyền sandbox của hệ điều hành.

Trace bị từ chối: ca `dev-09` trong `reviews/ai-008-outcome-2026-12-23T15-38-35-078Z.json`, một lệnh `Bash` bị từ chối
(`denied: ["Bash"]`) và câu trả lời vì vậy không đạt.

### Biên bản review script bản 1.1.1 — 2026-12-26

Claude Sonnet 5.6 review theo yêu cầu của owner, tại HEAD `6e09252`. Đây là review của AI, chưa có người review. `validate.mjs` SHA-256 `979fe8fb…4764`, không đổi giữa bản 1.1.1 và 1.2.0. **Không thấy lỗi chặn.**

- **Phần sửa so với 1.1.0** (`git diff ca5d3ac 6e09252`): đổi sang namespace import để Node thiếu `registerHooks` thoát 2 thay vì 1; thiếu tham số thì in cách dùng và thoát 2; câu từ chối có thêm `stage`. Điều kiện nhận hay từ chối không đổi.
- **I/O:** script chỉ đọc hai file được truyền vào và in một dòng JSON. Các import của validator và schema chỉ gồm module nội bộ và `zod`; không thấy import ghi file, mạng hay tiến trình con.
- **Thư viện đi kèm:** thư viện ngoài duy nhất là `zod` 4.6.7 (khoá đúng phiên bản trong `FE/package.json`, giấy phép MIT, không có dependency hay script `postinstall`). Chỉ kiểm thông tin gói, không đọc mã nguồn của `zod`.
- **Đã chạy:** `npx --no-install vitest run tests/unit/ai-writing-correction-skill.test.ts` trong `FE`: 8/8 đạt. Thử thêm: đáp án 25.000 ký tự bị từ chối `too_long` (exit 1); file JSON không phải đáp án bị từ chối `schema_invalid` (exit 1).
- **Còn lại, không chặn:** script đọc hết file trước khi kiểm độ dài và không giới hạn đường dẫn (như V3 đã nêu). Máy chạy review dùng Node 24.13.0, thấp hơn dải `^24.15.0` khai báo; script và test vẫn chạy.
- **Chưa kiểm:** chạy thật trên Node thiếu `registerHooks` (chỉ đọc mã), quyền sandbox của hệ điều hành, và không chạy lại eval bằng model.

## 4. Registry (S07)

| Skill | Owner | Version | Phạm vi | Quyền | Đánh giá |
| --- | --- | --- | --- | --- | --- |
| writing-correction | T-English repo owner | 1.2.0 | Sửa bài tiếng Anh của người học, JSON đã kiểm | Mục 3 | [AI-008](reviews/ai-008-skill-eval.md) (trigger 1,00 / 1,00; outcome 30/30), `claude-sonnet-5-6`, effort `low` |

## 5. Việc còn lại

Bản 1.2.0 (2026-12-25) đã đánh giá lại: xem [báo cáo](reviews/ai-008-skill-eval.md). Ca hành vi đạt 7/8 (ca trượt do kỳ vọng sai).
Trên 50 bài dài: 1.2.0 đạt 50/50, 1.1.1 đạt 50/50, không skill đạt 48/50; không đo được khác biệt.
Biên bản V3 viết cho 1.1.0, chưa xem phần chỉ dẫn mới của 1.2.0.

Bản 1.1.1 (2026-12-25) sửa exit code, thêm `stage` và dòng cách dùng trong `validate.mjs`. Số liệu eval ở trên là của 1.1.0 và chưa chạy
lại; biên bản V3 cũng viết cho script trước bản sửa này. Script bản sửa đã được review ngày 2026-12-26 (mục 3).

Không còn mục mở cho AI-008. Đã xong ngày 2026-12-25: owner đổi AI-008-AC2 sang bộ 30 ca; bằng chứng V1, V2, V3 đã ghi trong
`harness/feature_list.json`.

Lưu ý khi nộp: peer review là của Codex (một AI). Nếu người chấm đòi người thật, cần thêm một đồng nghiệp ký.

Chi phí danh nghĩa của ngày 2026-12-25: khoảng 4,4 USD.
