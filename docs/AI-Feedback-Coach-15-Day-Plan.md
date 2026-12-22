# T-English · AI Feedback Coach + Content Studio (thu nhỏ)

Kế hoạch 15 ngày, bám lịch chương trình L2c → L3a (thứ Hai 4/1 → thứ Sáu 22/1). Thay thế hướng FastAPI trong [T-English-AI-Engineer-21-Day-Plan.md](T-English-AI-Engineer-21-Day-Plan.md), file đó được giữ nguyên.

Kiến thức nền: [l2c-l3a-ai-roadmap.md](l2c-l3a-ai-roadmap.md).

## 0. Chế độ chạy: chỉ local, dùng `claude -p`

Đã chốt: dự án này **chỉ để luyện tập trên máy bạn**, không phục vụ nhiều người dùng. Provider thật là Claude Code ở chế độ không tương tác (`claude -p`), dùng đăng nhập gói Claude sẵn có của bạn. Hệ quả:

- **Không cần API key, SDK hay Anthropic Console.** Ngân sách 200.000 VND không còn là ràng buộc; thay bằng giới hạn sử dụng của gói thuê bao (chia chung với việc bạn dùng Claude Code).
- **Không bật được ở production.** Cấu hình AI từ chối chạy khi `NODE_ENV=production` hoặc khi provider là CLI mà môi trường không phải máy dev. Đây là ranh giới điều khoản: đăng nhập gói thuê bao chỉ dùng cho việc cá nhân.
- **Ledger chỉ là ước lượng.** `claude -p` không cho đặt `max_tokens` từng lần gọi. Chi phí lấy từ `total_cost_usd` trong kết quả JSON (với gói thuê bao là số danh nghĩa), cộng `--max-budget-usd` mỗi lần gọi và timeout/kill process để chặn chạy quá.
- **Nội dung học viên đi vào một agent có công cụ**, nên adapter phải khoá chặt: `--tools ""`, `--no-session-persistence`, `--disable-slash-commands`, `--strict-mcp-config` (không cấp MCP), `--setting-sources` rỗng để không nạp hooks/CLAUDE.md của repo, chạy ở thư mục tạm, truyền prompt qua stdin, không qua shell, và lọc biến môi trường. Không dùng `--bare` vì nó chỉ nhận API key.
- **Vẫn giữ nguyên interface `AiProvider`** của AI-001; adapter API (SDK) để lại làm sau, chỉ khi có nhu cầu thật.

## 1. Hướng đã chốt

**Hướng C:** tính năng cho học viên là trọng tâm; công cụ nội dung phía dev dùng lại cùng hạ tầng và chỉ làm nếu còn thời gian.

| Phần | Người dùng | Nội dung | Ưu tiên |
|---|---|---|---|
| **AI Feedback Coach · Writing** | Học viên | Học viên viết đoạn văn → lỗi + câu sửa + giải thích ngắn bằng ngôn ngữ giao diện + gợi ý cải thiện kèm bài học liên quan | Chính |
| **AI Feedback Coach · Speaking** | Học viên | Từ transcript và điểm phát âm → nhận xét cụ thể + bài luyện gợi ý | Phụ thuộc IPA-003 (mục 2) |
| **Content Studio (mini)** | Dev | Pipeline sinh và duyệt câu hỏi: Generator + 4 reviewer song song + Integrator, người duyệt cuối | Nếu còn thời gian |

Ba trọng tâm học tập: **harness** (hạn mức, ngân sách, retry, trace, kill switch), **multi-agent** (Corrector / Verifier / Coach, và reviewer song song ở Studio), **RAG** (bài học và option-notes có sẵn làm nguồn).

## 2. Ràng buộc từ repo (đã đối chiếu)

- **Backend nằm trong Next.** Spring `BE/` đã bị bỏ ở ARCH-007, nên AI viết bằng TypeScript trong `FE/src/server/ai/`, không dùng FastAPI. Tái dùng auth, session, rate-limit, zod, pino.
- **Chế độ STRICT** (dữ liệu cá nhân, chi phí, kiến trúc mới): cần plan rõ, ADR, test User A với User B, security review. Mỗi lúc chỉ một feature `in_progress`.
- **WRITING-002 đang `blocked`** chỉ vì chưa duyệt chi phí và provider. Hai tiêu chí của nó là yêu cầu cứng:
  - AC1: sửa lỗi kèm giải thích bằng ngôn ngữ giao diện, **gắn nhãn "AI feedback"**.
  - AC2: đi qua backend, có **hạn mức theo từng người dùng và giới hạn chi phí**, **không lưu văn bản nếu người dùng chưa đồng ý**.
- **Speaking dùng Azure để chấm, Claude để diễn giải.** Claude API nhận text, ảnh và tài liệu, không nhận âm thanh, nên không chấm phát âm trực tiếp từ bản ghi được. Giữ Azure Pronunciation Assessment (đã chốt trong [ADR 0003](decisions/0003-ipa-003-pronunciation-feedback.md), mở lại ngày 13/12, dùng tầng miễn phí F0) để đo âm thanh; Claude chỉ nhận điểm theo từ và theo âm vị (dạng text) rồi viết nhận xét và bài luyện. Âm thanh không đi tới Claude.
- **Trạng thái IPA-003 chưa khớp.** ADR ghi đã mở lại, nhưng `feature_list.json` vẫn để `blocked` với lý do cũ *"not needed currently"*, và code Azure chưa commit. SPEAKING-002 phụ thuộc IPA-003 nên cần làm rõ trước (mục 8).
- **Chế độ `/guest` không có danh tính**, nên AI phải tắt hoàn toàn ở đó để không bị lạm dụng chi phí.
- **Dependency:** hướng `claude -p` không cần SDK. Commit `@anthropic-ai/sdk` đã có trên nhánh `wip/ai-001` hiện chưa được code nào dùng; giữ hoặc bỏ do bạn quyết (mục 8).
- **Working tree đang bẩn** và nhiều feature chờ review. Theo AGENTS.md, không bắt đầu feature mới chồng lên thay đổi chưa commit nếu bạn chưa chọn rõ (mục 8).

## 3. Kiến trúc

```
FE/src/server/ai/
  providers/   adapter `claude -p` (spawn process) + fake provider (ghi/phát lại response cho test)
  harness/     loop controller, budget ledger, retry table, kill switch, trace
  agents/      corrector, verifier, coach (và reviewer của Studio)
  rag/         chỉ mục BM25 trong bộ nhớ, dựng từ JSON tĩnh của app
  prompts/     file prompt có version, render nghiêm ngặt
  evals/       dataset JSONL, runner, báo cáo
```

**Luồng Writing**

```
Request (đã đăng nhập, không phải guest)
  → kiểm tra CSRF, quota người dùng, ngân sách còn lại, kill switch
  → Corrector (Haiku): lỗi + câu sửa, theo schema zod
  → Verifier (Haiku): bắt "sửa nhầm câu đúng", giải thích sai, sai cấp độ
  → Coach (Sonnet, có RAG): gợi ý cải thiện + trỏ tới bài học trong app
  → validate schema, gắn nhãn AI feedback, trả về
  → ghi nhận chi phí vào ledger; bài viết không lưu nếu chưa có đồng ý
```

**RAG bằng BM25 trong bộ nhớ.** Corpus (bài ngữ pháp, từ vựng theo CEFR, option-notes) là JSON tĩnh. Dựng chỉ mục lúc khởi động, **không cần migration hay pgvector**. Chỉ thêm vector khi eval cho thấy BM25 chưa đủ.

**Quy tắc nội dung.** Giải thích theo `option-feedback` (nói vì sao sai, vì sao đúng), `phonetics-ipa` và `ai-tutor-design`. Phản hồi phải có đủ EN/VI/ES và đi qua UI rules của repo.

## 4. Chi phí (cập nhật theo mục 0)

**Chạy bằng `claude -p` trên gói thuê bao: không có hóa đơn API, ngân sách 200.000 VND không dùng tới.** Bảng dưới là ước tính cũ nếu sau này chuyển sang API; giữ lại để so sánh. Ràng buộc thật khi chạy local là giới hạn sử dụng của gói và độ trễ (mỗi lệnh `claude -p` mang theo system prompt của Claude Code, chậm hơn gọi API trực tiếp), nên eval và so sánh multi-agent cần đo số lần gọi và thời gian thay vì chỉ đo token.

| Hạng mục | Cách làm | Ước tính |
|---|---|---|
| Phát triển harness | Test dùng fake provider; khoảng 300 lần chạy thật bằng Haiku | 1,5 USD |
| Eval Corrector và Verifier | 60 ca × k=3 × 3 vòng, Haiku, Batch API | 1,4 USD |
| So multi-agent với một agent | 20 ca mỗi bên | 1,5 USD |
| Demo thật (Writing; Studio nếu có) | Cấu hình kết hợp, Batch | 0,8 USD |
| RAG | BM25 cục bộ | 0 USD |
| Dự phòng | Chạy lại, lỗi | 2,4 USD |

Giá tham chiếu (USD/1 triệu token): Haiku 5.5 là 0,10 input / 0,50 output; Sonnet 5.5 là 2 / 10. Một lượt góp ý Writing khoảng 1.000 token, chi phí cỡ 0,0003 USD với Haiku. **Mọi con số là ước tính; đo token thật ở tuần 1 rồi tính lại.**

**Chốt chặn (local):** sổ chi tiêu trong harness (giới hạn mỗi run và tổng, tính trên `total_cost_usd` danh nghĩa), `--max-budget-usd` mỗi lần gọi, timeout kill process, giới hạn số lần gọi mỗi run, và kill switch. Nếu chuyển sang API: thêm spend limit khoảng 8 USD trên Anthropic Console.

## 5. Lịch 15 ngày

| Ngày | Module chương trình | Làm cho dự án | Thi |
|---|---|---|---|
| D1 · 4/1 | Prompting | Schema zod cho kết quả sửa lỗi; prompt Corrector v1 (zero-shot) và v2 (few-shot); fake provider; bộ eval 30 câu có lỗi đã biết (có holdout) | G1 |
| D2 · 5/1 | Skill | Đóng gói quy tắc sửa lỗi và quy tắc giải thích thành file có version; trigger test (nên dùng / không nên dùng) | |
| D3 · 6/1 | Skill | Vòng validate → sửa có giới hạn (tối đa 2); test từ chối đầu vào xấu | G2 |
| D4 · 7/1 | Tool/MCP | Tool read-only: `search_lessons`, `get_missed_items`; thiết kế schema tool; test tham số sai | |
| D5 · 8/1 | Tool/MCP | Phân quyền và quota theo người dùng; test User A với User B; (tuỳ chọn) MCP server cho dev | G3 |
| D6 · 11/1 | Agent | Loop controller xử lý đủ stop reason; budget ledger; chống lặp | |
| D7 · 12/1 | Agent | Bảng retry (lỗi tạm thời, lỗi output, lỗi vĩnh viễn); trace theo run; redact dữ liệu nhạy cảm | |
| D8 · 13/1 | Agent | Eval pass@k và pass^k trên bộ 60 ca | G4 |
| D9 · 14/1 | Multi-agent | Tách Corrector / Verifier / Coach, mỗi vai có context và hợp đồng riêng | |
| D10 · 15/1 | Multi-agent | Reconcile khi Corrector và Verifier bất đồng; so với một agent (chất lượng, token, chi phí) | G5 |
| D11 · 18/1 | Orchestrator | Ngân sách chung toàn run; circuit breaker; fallback | |
| D12 · 19/1 | Orchestrator | Evaluator-optimizer có giới hạn 2 vòng; kill switch | G6 |
| D13 · 20/1 | RAG + Harness | BM25 trên corpus; trích dẫn bài học; **abstain** khi không có nguồn; recall@k | G8, G9 |
| D14 · 21/1 | Workflow | Nối vào màn Writing: nhãn AI, quota hiển thị, đồng ý lưu, EN/VI/ES, trạng thái lỗi và hết quota | |
| D15 · 22/1 | Wrap-up | Demo; báo cáo chi phí mỗi lượt; ghi rõ phần chưa làm | G7 |

**Nếu còn thời gian:** Content Studio mini (Generator + 4 reviewer song song + Integrator) từ D9–D12 dùng lại harness; Speaking nếu IPA-003 được lên lịch lại.

## 6. Tiêu chí hoàn thành (mục tiêu, chưa phải số đã đạt)

- 100% test quyền User A/User B, CSRF và guest bị chặn pass.
- 100% output đúng schema hoặc bị chặn trước khi tới UI.
- Verifier bắt được phần lớn lỗi "sửa nhầm câu đúng" trên các ca được cài sẵn; ngưỡng đặt sau khi đo baseline.
- Ít nhất 10% ca eval là ca không có lỗi hoặc không có nguồn, để kiểm tra abstain.
- Chạm ngân sách hoặc kill switch thì dừng đúng và trả về trạng thái rõ ràng, không đoán.
- Bài viết không được lưu khi chưa có đồng ý; log không chứa văn bản học viên hay secret.
- Có báo cáo chi phí mỗi lượt từ số liệu thật.

## 7. Tách feature trong backlog (đề xuất, chưa tạo)

| ID đề xuất | Nội dung | Chế độ |
|---|---|---|
| AI-001 | Nền tảng AI: hợp đồng provider, sổ chi tiêu có đặt chỗ, kill switch, retry, trace, ADR (đã code, đã qua review nội bộ, chưa commit) | STRICT |
| AI-002 | RAG BM25 trên corpus của app và bộ eval | STANDARD |
| AI-003 | Adapter `claude -p` (local-only): spawn an toàn, parse JSON, chặn production, test bằng process giả | STRICT |
| WRITING-002 | Mở lại, dùng AI-001 và AI-002; thêm dependency vào `dependencies` | STRICT |
| SPEAKING-002 | Chỉ sau khi IPA-003 được lên lịch lại | STRICT |
| AI-004 | Content Studio mini (offline, phía dev) | STANDARD |

## 8. Những điều cần bạn quyết định

1. **Commit `@anthropic-ai/sdk`:** giữ (dành cho adapter API về sau) hay bỏ khỏi nhánh vì hướng local không dùng.
2. **Mở lại WRITING-002**: xác nhận provider là `claude -p` chạy local, không có chi phí API.
3. **Speaking:** xác nhận IPA-003 đã mở lại (cập nhật trạng thái trong backlog và commit phần Azure đang dở), hay để Speaking sang giai đoạn sau và chỉ làm Writing trước.
4. **Working tree:** chọn cách bắt đầu, ví dụ tạo nhánh `wip/ai-001` từ trạng thái hiện tại, hoặc checkpoint các feature đang chờ review trước.
5. **Tự làm phía bạn:** chỉ cần `claude` đã đăng nhập trên máy (kiểm tra bằng `claude -p "ping"`). Không cần API key.
