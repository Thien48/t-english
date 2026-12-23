# Lộ trình L2c → L3a · AI Augmented Engineer

Tổng hợp kiến thức và lộ trình từ hai nguồn, viết lại ngắn gọn bằng tiếng Việt (giữ thuật ngữ tiếng Anh):

- **Training Portal** (claude.ai artifact `RbYifGenW2kZayaVdxDuHG`): lịch 15 ngày, bài lab, bài thi, đội agent hỗ trợ.
- **Roadmap — Knowledge Flow** (<https://roadmap-knowledge-flow.vercel.app/>): 9 module, checkpoint, evaluation gateway, cùng 3 bộ cheatsheet AI Agents, RAG, Prompt Engineering.

Hai nguồn ghi rằng chúng dựa trên *GIF.NTG L2c → L3a Technical Roadmap v1.1* và *The Production Cheatsheets* (PracticalAI). Các checkpoint bổ sung là hướng dẫn đề xuất, **không phải** tiêu chí chứng chỉ chính thức của Anthropic. Phần [Nguồn tham khảo ngoài](#10-nguồn-tham-khảo-ngoài) dẫn tới tài liệu gốc để đọc sâu.

Mục lục

1. [Bức tranh tổng thể](#1-bức-tranh-tổng-thể)
2. [Lịch 15 ngày và cách đánh giá](#2-lịch-15-ngày-và-cách-đánh-giá)
3. [Nguyên tắc kiến trúc](#3-nguyên-tắc-kiến-trúc)
4. [Building blocks: Prompting · Skill · Tool/MCP · RAG](#4-building-blocks)
5. [Runtime patterns: Agent · Multi-agent · Orchestrator · Workflow](#5-runtime-patterns)
6. [Infrastructure: Harness](#6-infrastructure-harness)
7. [Evaluation gateway chung](#7-evaluation-gateway-chung-cho-mọi-module)
8. [Cheatsheet bổ sung](#8-cheatsheet-bổ-sung)
9. [Phần nguồn còn thiếu](#9-phần-nguồn-còn-thiếu)
10. [Nguồn tham khảo ngoài](#10-nguồn-tham-khảo-ngoài)
11. [Liên hệ với t-english](#11-liên-hệ-với-t-english)

---

## 1. Bức tranh tổng thể

**Mục tiêu.** Học viên đi từ mức L2c (biết dùng model) lên L3a: tự xây được một giải pháp GenAI chạy thật, có đánh giá, giới hạn và giám sát.

**Ba nhóm kiến thức.** Đây là ba nhóm khái niệm, không phải một pipeline mà request nào cũng phải đi qua đủ:

| Nhóm | Module | Vai trò |
|---|---|---|
| Building blocks | 1 Prompting · 2 Skill · 3 Tool Calling/MCP · 9 RAG | Chỉ dẫn, quy trình, năng lực, bằng chứng |
| Runtime patterns | 4 Agent · 5 Multi-agent · 6 Orchestrator · 7 Workflow | Vòng lặp, ủy quyền, điều phối, các bước cố định |
| Infrastructure | 8 Harness | Môi trường chạy bao quanh mọi pattern |

**Thứ tự học (số checkpoint):** L2c Baseline (3) → Prompting (3) → Skill (6) → Tool Calling/MCP (3) → Agent (8) → Multi-agent (3) → Orchestrator (3) → Workflow (3) → Harness (2) → RAG (2). Sau đó đến kiến trúc end-to-end và chuẩn evaluation gateway chung.

```
Baseline → Prompting → Skill → Tool/MCP → Agent → Multi-agent → Orchestrator → Workflow → Harness → RAG → L3a
```

## 2. Lịch 15 ngày và cách đánh giá

Bắt đầu thứ Hai 4/1, kết thúc thứ Sáu 22/1. Thời lượng chia theo tỉ lệ 20% / 60% / 20%.

| Tuần | Ngày | Nội dung | Thi |
|---|---|---|---|
| 1 · Prompting → Tools | D1 (4/1) | Kick-off, L2c baseline self-check, P01–P03 Prompting | ✔ G1 |
| | D2 (5/1) | Skill anatomy, triggers & runtime | |
| | D3 (6/1) | Skill workflows, testing & release | ✔ G2 |
| | D4 (7/1) | Tool schemas & MCP | |
| | D5 (8/1) | MCP permissions | ✔ G3 |
| 2 · Agent + Multi-agent | D6 (11/1) | Agent loop, state & runtime (A01, A02, A04) | quiz |
| | D7 (12/1) | Context, guardrails & subagents | |
| | D8 (13/1) | Agent evaluation & observability | ✔ G4 |
| | D9 (14/1) | Parallel agents & delegation | |
| | D10 (15/1) | Result reconciliation | ✔ G5 |
| 3 · Orchestrator → wrap-up | D11 (18/1) | Orchestration & budgets | |
| | D12 (19/1) | Evaluator & aggregation | ✔ G6 |
| | D13 (20/1) | RAG & Harness | ✔ G8, G9 |
| | D14 (21/1) | Wrap-up: workflows & capstone build | |
| | D15 (22/1) | Wrap-up: shipped solution & demo | ✔ G7 (thi + demo trực tiếp) |

**Nhịp một ngày:** 09:00 stand-up · 09:15 học khái niệm · 10:30 lab · 13:30 lab cùng AI tutor · 16:30 quiz hoặc thi · 17:00 commit, mở PR, cập nhật progress sheet.

**Mỗi ngày nộp một sản phẩm lab.** Ví dụ D1 nộp các prompt mẫu có version và output đã kiểm tra, kết quả so trên holdout set, và ma trận test injection. D6 nộp một agent loop có giới hạn, xử lý đủ mọi stop reason, kèm danh sách tool có xếp hạng rủi ro và một recovery trace.

**Cách đánh giá.**

- Có 9 module G1–G9, mỗi module có checklist đầu ra và một evaluation gateway (xem mục 4–7).
- Học viên upload bài thi lên Google Drive, đặt tên theo dạng `TraineeID_FullName_G1`…`G9`. Portal quét thư mục, Claude chấm theo rubric của module, người review lại trước khi lưu. Điểm sát ngưỡng được đánh dấu để xem lại.
- Portal theo dõi trainees, daily reports, scores, checklist, pass rate theo module.

**Đội agent hỗ trợ.** Mỗi agent là một "brief" để dán vào chat Claude, chứa checkpoint, checklist và tiêu chí gateway của module:

- `mentor-lead`: lên kế hoạch trong ngày, theo dõi tiến độ, chuẩn bị review thứ Sáu.
- `tutor-<module>` (một tutor cho mỗi module): giảng, ra quiz, gợi ý khi làm lab.
- `exam-grader`: chấm bài thi theo rubric.
- Một auditor để kiểm tra lại.

## 3. Nguyên tắc kiến trúc

**Nguyên tắc của architect**

1. **Đơn giản trước.** Đi theo thứ tự single call → workflow → agent → multi-agent, và chỉ lên bậc khi eval chứng minh được lợi ích.
2. **Bao quanh phần xác suất bằng phần tất định.** Model chỉ *đề xuất*. Code mới là bên validate, giới hạn, cấp quyền và quyết định khi nào dừng.
3. **Phát triển dựa trên eval.** Viết eval trước khi viết tính năng, và mỗi lỗi production trở thành một test.
4. **Thất bại thì dừng và báo rõ.** Khi nghi ngờ, hỏi người hoặc trả về trạng thái partial một cách tường minh, không đoán một cách tự tin.
5. **Phòng thủ nhiều lớp.** Prompt, schema, permission, hook, sandbox và review mỗi thứ bắt được một loại lỗi khác nhau.
6. **Đo đánh đổi.** Mỗi quyết định thiết kế báo cáo cùng lúc chất lượng, chi phí, độ trễ và rủi ro.

**Ranh giới giữa các khái niệm**

| Cặp | Phân biệt |
|---|---|
| Harness bao mọi thứ | Model đề xuất; harness thực thi, giới hạn và ghi log |
| Skill vs Tool | Skill là chỉ dẫn nạp vào context; tool là thao tác do harness thực thi |
| Agent vs Workflow | Agent tự chọn bước tiếp theo; workflow đi theo luồng định sẵn có gate |
| Multi-agent vs Orchestrator | Multi-agent là "đôi tay": worker làm việc độc lập. Orchestrator là "người quản lý": lập kế hoạch, giao việc, quản ngân sách, tổng hợp |
| RAG vs System prompt | RAG lấy bằng chứng cho tri thức bên ngoài hoặc hay thay đổi; quy tắc phải luôn áp dụng thì đặt trong system prompt, SKILL.md hoặc code |

**Taxonomy pattern** (theo Anthropic, *Building Effective Agents*): prompt chaining, routing, parallelisation (sectioning hoặc voting), orchestrator-workers, evaluator-optimizer, autonomous agent.

**Các mức tự chủ (autonomy dial)**

| Mức | Mô tả | Vai trò của người |
|---|---|---|
| L0 Assist | Người tự làm | Làm |
| L1 Workflow | Code quyết định luồng | Thiết kế luồng |
| L2 Tool agent | Model chạy vòng lặp ngắn | Duyệt hành động rủi ro |
| L3 Task agent | Vòng lặp dài trong sandbox | Review PR |
| L4 Background | Chạy theo sự kiện | Audit kết quả |

**Nên làm agent khi** đường đi phụ thuộc kết quả trung gian, kết quả kiểm chứng được, lỗi rẻ và hoàn tác được, và bài toán đáng để tốn gấp 10–100 lần token.
**Không nên làm agent khi** một pipeline cố định đã phủ khoảng 90% trường hợp, độ trễ cho phép dưới khoảng 2 giây, hành động không hoàn tác được mà không ai duyệt, hoặc chưa có eval set.

**Sơ đồ chọn pattern:** bắt đầu từ một lần gọi model có prompt tốt cộng retrieval. Chỉ thêm chain, rồi router, rồi loop khi eval cho thấy thiết kế đơn giản hơn không đạt.

---

## 4. Building blocks

### 4.1 Module 1 · Prompting: chỉ dẫn đáng tin cậy và vững trước tấn công

| Mã | Chủ đề | Ý chính | Kiến thức cốt lõi |
|---|---|---|---|
| P01 | Instruction & context design | Task, context, ràng buộc và format đầu ra dẫn hướng model. Ví dụ: trích acceptance criteria ra JSON | Tách system prompt và user turn; dùng XML tag tách instruction, context, data; tài liệu dài đặt trước, câu hỏi đặt cuối; nêu *lý do* của mỗi ràng buộc; viết "hãy làm X" thay vì chỉ cấm |
| P02 | Few-shot examples | Ví dụ truyền đạt hành vi mong muốn; so sánh các bản prompt trên bộ eval cố định | 3–5 ví dụ đa dạng trong thẻ `<example>`, đúng format đầu ra, tách khỏi instruction; có holdout set |
| P03 | Prompt robustness | Văn bản không tin cậy không được ghi đè chỉ dẫn tin cậy | Injection trực tiếp và gián tiếp; jailbreak khác injection; **lethal trifecta** = dữ liệu riêng tư + nội dung không tin cậy + kênh gửi ra ngoài; allow-list và validate đầu ra |

**Gateway.** Ít nhất 90% output hợp lệ theo schema trên eval set, và bản prompt mới phải tốt hơn bản cũ trên holdout. Khi validate lỗi chỉ re-prompt 1–2 lần, kèm đúng thông báo lỗi; không gửi lại y hệt prompt cũ. Prompt phải cho phép trả lời "unknown / không có trong context", và eval phải có câu không có đáp án.

**Ý chính của architect:** *prompt là code*. Prompt cần có version, được review, có eval và gắn với một model cố định. Luật bảo mật nằm trong code và permission, không nằm trong lời văn của prompt.

### 4.2 Module 2 · Skill: năng lực tái sử dụng cho agent

| Mã | Chủ đề | Ý chính |
|---|---|---|
| S01 | Anatomy | `SKILL.md` = frontmatter + quy trình. `name` dài 1–64 ký tự, chỉ gồm a–z, 0–9 và `-`, không có gạch nối ở đầu, cuối hay hai gạch liền nhau, và **trùng tên thư mục**. `description` dài tối đa 1.024 ký tự, nói skill làm gì và khi nào dùng |
| S02 | Three-tier loading | Metadata luôn nằm trong context → body nạp khi skill được kích hoạt → file phụ nạp khi cần (nguồn chỉ có tên mục, không có nội dung chi tiết) |
| S03 | Testing & safety | Eval-driven: đo baseline khi chưa có skill → viết skill tối thiểu → đo → lặp lại. Có trigger eval (nên kích hoạt / không nên kích hoạt), outcome eval, và review chuỗi cung ứng của script |
| S04 | Description & trigger | Description chính là tín hiệu định tuyến. Công thức: *làm gì + khi nào dùng (loại file, động từ, danh từ miền, cách người dùng hay nói) + khi nào KHÔNG dùng* |
| S05 | Runtime & permissions | Skill không tự chạy: agent đọc skill rồi chạy script bằng tool sẵn có, nên quyền của skill bằng quyền của agent. Chọn mức tự do: cao (văn xuôi) cho việc cần phán đoán, trung bình (pseudocode) cho cách làm ưu tiên, thấp (script cố định) cho thao tác dễ vỡ hoặc phá hủy |
| S06 | Workflows & feedback loops | Checklist có thứ tự; vòng validate → fix → validate lại **có giới hạn cứng** (ví dụ tối đa 3 vòng); template trong `assets/`; ví dụ input → output |
| S07 | Distribution & lifecycle | Mỗi skill có owner, semver, changelog, kết quả eval cho từng bản phát hành và chính sách deprecate. Đi qua PR review |

**Cấu trúc thư mục:** `SKILL.md` (bắt buộc) · `scripts/` (chỉ output đi vào context, không phải source) · `references/` (nạp khi cần, sâu một cấp) · `assets/`.

**Skill đứng ở đâu giữa các thành phần khác**

| Thành phần | Khi nào nạp | Dùng cho |
|---|---|---|
| Skill | Metadata luôn có, body khi kích hoạt | Quy trình tái sử dụng |
| CLAUDE.md / AGENTS.md | Mọi session | Quy ước cho mọi task trong repo |
| Slash command | Khi người dùng gõ | Prompt lặp lại |
| Subagent | Khi được giao việc | Context riêng, chạy song song, review |
| MCP server | Khi model gọi tool | Truy cập hệ thống ngoài |
| Hook | Theo sự kiện, không nằm trong context | Ép luật: chặn, validate, log |
| Plugin | Khi cài | Đóng gói skill, command, agent, hook và MCP cho cả team |

**Quy tắc ngón tay cái.** Là kiến thức hoặc quy trình → dùng Skill. Cần truy cập một hệ thống → MCP hoặc tool. Việc *bắt buộc luôn xảy ra* → Hook, không viết thành lời dặn. Áp dụng cho mọi task → CLAUDE.md. Cần context sạch hoặc chạy song song → Subagent.

**Gateway.** Trigger precision và recall đạt ngưỡng trên ít nhất 20 prompt đã gán nhãn; outcome tốt hơn baseline; script và permission đã được peer review. Skill phải dặn agent hỏi lại hoặc dừng khi thiếu input ("không bịa endpoint hay tên field"). Script lỗi được retry tối đa 2 lần với input đã đổi; script phá hủy **không bao giờ** tự retry.

**Ý chính của architect:** skill = prompt + code chạy bằng quyền của agent, nên review cả hai mặt. Skill nhỏ nhất mà vẫn thắng baseline là skill tốt nhất.

### 4.3 Module 3 · Tool Calling & MCP: tích hợp tool ngoài một cách an toàn

| Mã | Chủ đề | Kiến thức cốt lõi |
|---|---|---|
| T01 | Tool schemas | Chu trình `tool_use` → `tool_result`; `stop_reason: tool_use`; `tool_choice` (auto / any / tool cụ thể / none); gọi tool song song; `is_error`; strict schema |
| T02 | MCP architecture | Ba vai host / client / server; JSON-RPC 2.0; transport stdio (local) và Streamable HTTP (remote); server cung cấp tools, resources, prompts; client cung cấp sampling, roots, elicitation; thương lượng capability khi khởi tạo |
| T03 | MCP permissions | OAuth 2.1 cho server HTTP remote; token gắn audience, **không chuyển tiếp token**; rủi ro confused-deputy; scope theo từng tool; luật allow / ask / deny ở host |

**Quy tắc hợp đồng tool:** mỗi `tool_use` phải có `tool_result` cùng id ngay trong message kế tiếp, và kết quả của các lệnh song song gộp vào một message. Lỗi tool trả về `is_error` kèm thông báo đủ rõ để model sửa. Validate input trước khi chạy. Thiết kế mỗi tool cho một ý định của người dùng, output có phân trang hoặc cắt gọn, ID dễ đọc, có idempotency key cho mọi thao tác ghi. Description của tool cũng là prompt: nói tool làm gì, khi nào dùng, khi nào không, trả về gì, và kết quả rỗng nghĩa là gì.

> Trên Claude Opus 5.5 và Sonnet 5.5, forced `tool_choice` (any hoặc chỉ định tool) bị từ chối. Thay vào đó dùng `auto` kèm chỉ dẫn rõ ràng và `strict: true`.

**Gateway.** Độ chính xác khi chọn tool và tính hợp lệ của tham số đạt ngưỡng; test gọi tool không được phép bị từ chối đúng; không có credential nào lọt vào trace. Lỗi tạm thời (429, 529, 5xx, timeout) dùng backoff có jitter, tôn trọng `retry-after`, tối đa 3 lần. Lỗi validate được sửa 1–2 lần. Lỗi xác thực không retry mà chuyển lên người.

**Ý chính của architect:** tool là API của agent. Thiết kế tool cho dễ dùng với model, kiểm quyền phía server, và coi mọi response của tool là input không tin cậy.

### 4.4 Module 9 · RAG: retrieve, cite, abstain

**RAG là gì.** Lấy những *đoạn* liên quan nhất từ tài liệu tin cậy (retrieve), ghép vào prompt (augment), rồi sinh câu trả lời chỉ dựa trên các đoạn đó, có trích dẫn (generate). Giống thi được mở sách.

- Gửi cả kho tài liệu thì không phải RAG. Kho chỉ là *corpus*; nó thành RAG khi mỗi câu hỏi đi lấy đúng đoạn cần thiết.
- Câu trả lời không thể tốt hơn những gì lấy được, nên phần lớn công sức RAG nằm ở tài liệu tốt, chunk tốt và tìm kiếm tốt.
- Luật bắt buộc (bảo mật, chuẩn code, format) **không đặt trong RAG**, vì retrieval có thể bỏ sót chunk.

**Thuật ngữ:** corpus · chunk (đoạn + ID nguồn) · embedding · index (vector cho nghĩa, keyword cho từ chính xác) · retriever · top-k · reranker · augmented prompt · grounding/citation · abstain ("không có trong tài liệu").

**Hai dạng:** *Classic RAG* là code luôn retrieve một lần rồi gọi model, hợp với Q&A và câu hỏi dễ đoán trước. *Agentic RAG* coi search là một tool: agent tự gọi, viết lại query và tìm lại khi cần, hợp với câu hỏi nhiều bước.
Trong skill: corpus nhỏ thì để file trong `references/`; corpus lớn hơn thì viết một script search trả về top chunk kèm ID. Trong agent: cung cấp một tool `search_x(query, top_k)` trả về `{id, text}`.

| Mã | Chủ đề | Kiến thức cốt lõi |
|---|---|---|
| R01 | Retrieval pipeline | Chiến lược chunking (kích thước, overlap, theo cấu trúc); hybrid dense + BM25; contextual chunk enrichment; rerank; top-k; metadata filter |
| R02 | Groundedness evaluation | Đánh giá retrieval và câu trả lời riêng. Retrieval: recall@k, precision@k, MRR. Generation: faithfulness, answer relevance, citation accuracy, tỉ lệ abstain trên câu không có đáp án |

Chi tiết kỹ thuật xem [8.3 RAG](#83-rag).

---

## 5. Runtime patterns

### 5.1 Module 4 · Agent: tự chủ nhưng có giới hạn

| Mã | Chủ đề | Ý chính |
|---|---|---|
| A01 | Agent loop | Gửi messages + tools → nếu `stop_reason == tool_use` thì chạy tool, nối `tool_result` → lặp đến `end_turn` hoặc chạm giới hạn. Xử lý rõ `max_tokens`, `pause_turn`, `refusal`. Chu trình: thu thập context → hành động → kiểm chứng |
| A02 | Planning & state | Context window là ngân sách hữu hạn; compaction; xóa tool result cũ; ghi chú có cấu trúc (progress file, TODO); dùng git commit làm checkpoint |
| A03 | Agent evaluation | Các khái niệm task, trial, grader (code / model / người), transcript, outcome. Phân biệt capability eval và regression eval. **pass@k** = thành công ít nhất 1 lần trong k lần; **pass^k** = thành công cả k lần |
| A04 | Runtime & tool belt | Agent = model + system prompt + tools + loop controller + permissions + state. Chỉ cấp bộ tool nhỏ nhất đủ dùng, mặc định read-only, tách chế độ lập kế hoạch khỏi chế độ thực thi |
| A05 | Context engineering & memory | Retrieval đúng lúc (giữ path/ID, chỉ nạp khi cần); compaction khi đầy khoảng 70–80%; ghi các quyết định lâu dài ra file; nhắc lại mục tiêu sau compaction |
| A06 | Guardrails | Luật allow / ask / deny; hook `PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `Stop`, `SubagentStop`, `PreCompact`, `SessionStart`. Khi các hook mâu thuẫn: deny > ask > allow. Có sandbox. Việc không hoàn tác được hoặc có tác động ra ngoài phải được người duyệt |
| A07 | Subagents | Context riêng, prompt riêng, tool riêng; trả về bản tóm tắt chứ không trả cả transcript. Description hẹp, tool tối thiểu, format đầu ra rõ, độ sâu ủy quyền nông |
| A08 | Observability | Mỗi run có trace ID; span ghi prompt version, model ID, tool, tham số, độ trễ, token, stop reason. Phân loại lỗi: loop không tiến triển, bịa tool hoặc tham số, bịa sự kiện, chọn sai tool, kết thúc sớm, bị từ chối quyền, hết ngân sách, injection |

**Xử lý từng stop reason**

| stop_reason | Cách xử lý |
|---|---|
| `tool_use` | Validate tham số → chạy (song song nếu độc lập) → nối `tool_result` |
| `end_turn` | Chạy completion gate (test, rubric); nếu chưa đạt thì phản hồi lại trong giới hạn |
| `max_tokens` | **Không** coi là thành công và không parse JSON dở dang; chạy tiếp hoặc tăng giới hạn |
| `pause_turn` | Gửi response lại để model chạy tiếp |
| `refusal` | Dừng, ghi log, chuyển cho người; không tự diễn đạt lại rồi thử lại |

**Giá trị mặc định ban đầu** (điều chỉnh theo eval): `MAX_TURNS=25` (chat khoảng 15, job nền từ 100 trở lên) · `MAX_TOOL_RETRIES=2` · `REPEAT_LIMIT=3` (cùng tool và cùng tham số 3 lần thì dừng) · deadline 60 giây cho chat, 15–30 phút cho job · ngân sách theo task, ví dụ $0.50.

**Ba tầng retry, không cộng dồn:** retry ở tầng API (lỗi tạm thời, tối đa 3), retry ở tầng tool (tối đa 2, chỉ khi idempotent), làm lại cả task (tối đa 1, với kế hoạch đã thay đổi).

**Gateway.** pass^k đạt mức đã thống nhất; bộ regression xanh; **0** hành động không hoàn tác được mà chưa có người duyệt; chi phí và độ trễ trong ngân sách. Completion gate kiểm chứng các khẳng định bằng test hoặc bằng chứng từ tool. "Tôi không kiểm chứng được" là một kết quả hợp lệ.

**Ý chính của architect:** bắt đầu bằng vòng lặp đơn giản nhất, chỉ thêm tự chủ ở chỗ đo được lợi ích. Luồng điều khiển, giới hạn và an toàn nằm trong harness; model chỉ đề xuất.

### 5.2 Module 5 · Multi-agent: song song và cô lập

| Mã | Chủ đề | Ý chính |
|---|---|---|
| M01 | Multiplexing | 2–4 session chạy song song, mỗi session một context, một git worktree hoặc branch riêng; người làm điều phối, có lịch merge và định nghĩa "xong" |
| M02 | Delegation contracts | Brief giao việc gồm mục tiêu, phạm vi và ngoài phạm vi, input, tool được dùng, format đầu ra, ngân sách công sức, điều kiện dừng. Worker trả về kết quả cô đọng |
| M03 | Reconciliation | Ba loại xung đột: textual merge, semantic (build được nhưng hành vi mâu thuẫn), mâu thuẫn về sự kiện. Giải bằng test, chất lượng bằng chứng, hoặc một người quyết định có tên rõ ràng |

**Gateway.** Kết quả sau khi gộp phải pass bộ test chung, và chất lượng tăng so với baseline một agent phải đủ bù chi phí token và review. Giới hạn fan-out và độ sâu (1–2) trong code; worker không được giao ngược lại cho parent. Worker thất bại được retry 1 lần với brief đã sửa, sau đó giao người khác hoặc chuyển lên người.

**Ý chính của architect:** chạy song song nhân cả chi phí lẫn khối lượng review. Chỉ dùng cho việc thật sự độc lập, và giữ **một** người chịu trách nhiệm tích hợp.

### 5.3 Module 6 · Orchestrator: điều phối và tổng hợp

| Mã | Chủ đề | Ý chính |
|---|---|---|
| O01 | Routing & orchestrator-workers | Routing đi theo các nhánh đã biết; orchestrator tự chia việc động. Nên bắt đầu bằng routing đơn giản |
| O02 | Retries & budgets | Lỗi tạm thời (429, 529, 5xx, timeout) và lỗi vĩnh viễn (400, 401/403, 404); backoff có jitter; idempotency key; circuit breaker (closed / open / half-open); ngân sách theo token, chi phí, thời gian, số bước, fan-out |
| O03 | Evaluator & aggregation | Vòng evaluator-optimizer; rubric có trọng số; ngưỡng chấp nhận; evaluator độc lập (khác prompt, context hoặc model); luôn giữ bản tốt nhất đến hiện tại |

Worker trả về bản tóm tắt 1–2k token. Fan-out tối đa khoảng 5, mỗi worker có timeout riêng, và subtask thất bại phải được nêu tên trong phần tổng hợp. Song song hóa việc đọc; việc ghi thì chạy tuần tự hoặc chia vùng.

**Gateway.** Hệ có orchestrator phải tốt hơn phương án đơn giản hơn trong cùng ngân sách, và test cố ý gây lỗi phải cho thấy fallback hoặc escalate đúng. Ngân sách toàn cục dùng chung cho mọi worker; evaluator tối đa 3 vòng và dừng khi không còn cải thiện; ngân sách retry chiếm khoảng 10–20% số call thêm.

**Ý chính của architect:** orchestrator là một hệ phân tán. Thiết kế cho lỗi một phần, back-pressure và khả năng quan sát trước, sự khéo léo sau.

### 5.4 Module 7 · Workflow: từ chuỗi bước đến sản phẩm chạy thật

| Mã | Chủ đề | Ý chính |
|---|---|---|
| W01 | Chaining & routing | Có gate kiểm tra bằng code giữa các bước; router có ngưỡng tin cậy, nhánh fallback và nhánh "khác / không chắc"; prompt caching cho phần prefix lặp lại |
| W02 | Parallel & evaluator | Sectioning (chia subtask khác nhau) và voting (lấy mẫu cùng một task nhiều lần); gộp kết quả bằng merge, rank, vote hoặc judge |
| W03 | Shipped solution | Yêu cầu phi chức năng: độ trễ, chi phí mỗi task, availability, data residency. Có observability, rollback, pin model version, vòng phản hồi từ người dùng |
| W04 | Vận hành | Chạy trên stack đã duyệt, có quản lý secret, tracing và báo cáo chi phí (nguồn chỉ nêu trong checklist) |

**Gateway (production readiness).** Có eval suite, SLO, monitoring, runbook, **kill switch**, model version được pin, và đã qua security review. Đồ thị workflow không có chu trình, hoặc mỗi chu trình có bộ đếm; có timeout end-to-end; item vượt giới hạn đi vào dead-letter queue.

**Ý chính của architect:** khi đường đi đã biết thì ưu tiên workflow dự đoán được hơn agent. Độ tin cậy, chi phí và khả năng vận hành đều là tính năng của sản phẩm.

---

## 6. Infrastructure: Harness

**Harness** là phần code bao quanh model, biến một lần gọi model thành một skill hoặc agent làm việc được. Model quyết định *làm gì*; harness quyết định *chạy thế nào*. Có thể so với test harness (driver, stub, runner, reporter) bao quanh hệ thống đang được test.

Có harness dựng sẵn (Claude Code, Claude Agent SDK) và harness tự viết (vài chục dòng loop quanh Messages API). Cần phân biệt *agent harness* (chạy việc thật) với *evaluation harness* (chạy nhiều lần trên test set rồi chấm điểm).

**Các bộ phận:** loop controller · tool registry và executor · context manager (trim, compact) · skill loader · permissions và hooks · limits (lượt, thời gian, token, chi phí, phát hiện lặp) · state và memory · tracer.

| Mã | Chủ đề | Ý chính |
|---|---|---|
| H01 | Harness basics | Request → model trả text hoặc tool call → harness validate và chạy → nối kết quả thật → lặp đến khi xong hoặc chạm giới hạn. Giới hạn và quyền nằm trong code của harness, không nằm trong prompt. Nên dùng harness dựng sẵn trước khi tự viết |
| H02 | Skill trong harness | Harness quét thư mục skill và đưa name, description vào context → model chọn skill → harness nạp `SKILL.md` → model đọc file hoặc chạy script qua tool của harness. Một skill không làm được nhiều hơn tool và quyền mà harness cho phép |

---

## 7. Evaluation gateway chung cho mọi module

| Rủi ro | Biện pháp kiểm soát | Giá trị mặc định | Bằng chứng cần có |
|---|---|---|---|
| Vòng lặp vô hạn | Max turns, ngân sách token và chi phí, timeout, phát hiện không tiến triển và dao động A→B→A, giới hạn độ sâu và fan-out, trạng thái thoát rõ ràng | 20–50 lượt tùy loại task; cùng call 3 lần thì dừng; evaluator tối đa 3 vòng; subagent sâu 1–2; fan-out 3–5 | File config, trace chạm từng giới hạn, rule cảnh báo |
| Hallucination | Grounding vào kết quả tool hoặc nguồn; trích dẫn cho mỗi khẳng định; cho phép "không tìm thấy"; validate schema; kiểm chứng tất định (test, compiler, linter); evaluator độc lập; trích dẫn trước rồi mới trả lời | Ít nhất 10% eval set là câu không có đáp án; 100% tool call được validate schema | Điểm groundedness và abstain, số tool bị bịa, log kiểm chứng thất bại |
| Retry | Phân loại lỗi trước; chỉ retry lỗi tạm thời; backoff có jitter; idempotency key; mỗi đường call chỉ một bên chịu trách nhiệm retry; circuit breaker | API 3 · tool 2 · re-prompt output 1–2 · lập kế hoạch lại 1 · thêm tối đa 10–20% số call | Bảng chính sách retry, test cố ý gây lỗi, không có side effect bị lặp |
| Ngân sách và độ trễ | Giới hạn token và chi phí theo run và theo ngày; prompt caching; chia tầng model (model nhỏ cho routing và chấm điểm) | SLO do team đặt | Báo cáo chi phí mỗi task so với baseline |
| An toàn | Tool với quyền tối thiểu; allow / ask / deny; pre-action hook; người duyệt hành động không hoàn tác được; sandbox; test injection; cắt bỏ một trong ba chân của lethal trifecta | Mọi thao tác write, delete, deploy, send mặc định là ask hoặc deny | Log duyệt, log từ chối, ma trận test injection |
| Observability | Trace ID cho mỗi run; span ghi prompt version và model ID; phân loại lỗi; có thể replay | 100% run được trace ở môi trường non-prod, lấy mẫu ở prod | Mẫu trace, dashboard lỗi, một bản RCA |

**Bảng quyết định retry**

| Loại lỗi | Có retry không | Cách làm |
|---|---|---|
| Lỗi tạm thời của nền tảng (429, 529, 5xx, timeout) | Có, có giới hạn | Backoff có jitter, tôn trọng `retry-after`; sau đó dùng model dự phòng, xếp hàng hoặc chuyển lên người |
| Output sai (lệch schema, thiếu field, JSON bị cắt) | 1–2 lần, với input đã đổi | Re-prompt kèm đúng lỗi validate; nếu vẫn sai thì báo lỗi rõ |
| Lỗi nghiệp vụ của tool (not found, conflict) | Không retry mù | Trả `is_error` kèm lý do để agent tự lập kế hoạch lại |
| Lỗi vĩnh viễn hoặc bảo mật (400, 401, 403, bị chặn bởi policy, refusal) | Không bao giờ | Dừng, ghi log, chuyển lên người |
| Side effect không idempotent (thanh toán, deploy, gửi tin) | Chỉ khi có idempotency key | Kiểm tra trạng thái trước khi retry; không chắc thì chuyển lên người |

---

## 8. Cheatsheet bổ sung

Ba bộ cheatsheet trên trang Knowledge Flow mở rộng cho các module. Phần dưới là tóm tắt những điểm đáng nhớ nhất.

### 8.1 Prompt Engineering (chủ đề 01–18)

**Thói quen cũ và cách làm hiện nay**

| Kiểu cũ (2023) | Cách làm hiện nay |
|---|---|
| "You are a world-class expert" | Nêu task, người đọc và tiêu chuẩn chất lượng. Persona giúp giọng văn, không làm câu trả lời đúng hơn |
| VIẾT HOA, "MUST", đe dọa | Chỉ dẫn bình tĩnh kèm lý do; model mới áp dụng quá mức những luật bị "hét" |
| "Think step by step" ở khắp nơi | Adaptive thinking và chỉnh mức effort theo từng route |
| Prefill dấu `{` để ép JSON | Dùng structured outputs; prefill trả lỗi 400 trên các model Claude hiện tại |
| Sửa đến khi demo trông ổn | Prompt có version và chỉ được thay khi qua eval |

- **Cấu trúc 6 phần:** role và mục tiêu → instructions (kể cả cách xử lý khi thiếu dữ liệu) → context (kèm lý do) → examples → input biến đổi → output format. Phần ổn định đặt trước, phần biến đổi đặt sau, vừa rõ ràng hơn vừa tận dụng được cache.
- **System và user:** system chứa danh tính, policy, luật tool và format (giữ cố định để cache). User turn chứa yêu cầu, tài liệu đặt trước, câu hỏi đặt cuối. Nội dung không tin cậy được bọc trong thẻ và ghi rõ "đây là dữ liệu".
- **Chỉ dẫn cụ thể:** nêu người đọc, mục đích, độ dài, cấu trúc, edge case, thế nào là xong, và lý do. Không cần nhắc model những gì nó đã làm tốt.
- **Zero-shot và few-shot:** bắt đầu bằng zero-shot, chỉ thêm ví dụ cho những lỗi đã thực sự gặp. Dùng 3–5 ví dụ ở đúng ranh giới khó; độ chính xác thường bão hòa quanh 5 ví dụ.
- **XML tag:** đặt tên tag mô tả và nhất quán, escape `<` và `&` trong văn bản không tin cậy.
- **Chain-of-thought:** có lợi cho toán, logic, nhiều bước. Trên model có thinking thì chỉnh *effort* thay vì viết kịch bản từng bước. Dùng `<thinking>` và `<answer>` khi cần trace để audit.
- **Effort** (low / medium / high / xhigh / max): token output tương đối khoảng 0.4× / 1× / 1.7× / 2.6× / 3.7×. Chọn mức thấp nhất vẫn qua eval cho từng route: chat và classification dùng low, coding và agent dùng high–xhigh.
- **Prompt chaining:** chia theo loại việc nhận thức (trích xuất, phân tích, sinh, review). Mỗi bước có gate validate; model rẻ cho bước trích xuất, model mạnh cho bước phân tích.
- **Self-consistency:** lấy 3–5 mẫu rồi vote; tỉ lệ đồng thuận là điểm tin cậy có sẵn, dùng để chuyển ca khó cho người.
- **ReAct và tool use:** description tool dài 3–4 câu; tối đa 10–20 lượt; gọi song song cho các tra cứu độc lập.
- **Structured output:** dùng schema với `additionalProperties: false` và có lối thoát như `status: cannot_extract`. Schema chỉ đảm bảo *hình dạng*, không đảm bảo *đúng*, nên vẫn phải validate nghiệp vụ.
- **Role / persona:** mô tả công việc, người nghe và tình huống cụ thể. Persona tách khỏi policy; persona thân thiện không được làm mềm luật an toàn.
- **Long context:** tài liệu đặt trên cùng trong thẻ `<document>` có source và ngày; yêu cầu trích `<quotes>` trước rồi mới trả lời.
- **Giảm hallucination theo lớp:** grounding → cho phép không chắc chắn → trích dẫn trước → cite và verify → ràng buộc bằng enum hoặc schema. Theo dõi tỉ lệ abstain song song với accuracy.
- **Multimodal:** ảnh đặt trước câu hỏi và có nhãn; yêu cầu mô tả hoặc chép lại trước khi phân tích; có quy ước như `[illegible]` cho vùng không đọc được.
- **Prompt templates:** mỗi template một file có version; render nghiêm ngặt (thiếu biến thì báo lỗi); escape biến của người dùng; ghi template id, version và hash cho mỗi call.

### 8.2 AI Agents

- **Lập kế hoạch** (xếp theo chi phí tăng dần): ReAct ngầm (dưới khoảng 10 bước) → TODO tool → plan-and-execute → phân cấp với sub-agent → tìm kiếm cây (ToT, LATS). Mỗi bước cần một điều kiện `done_when` kiểm chứng được.
- **Độ mạnh của bộ kiểm chứng:** tất định (test, schema, linter) > so với đáp án mẫu > judge riêng có rubric > tự phê bình (yếu nhất). Phản hồi cụ thể (test nào, dòng nào), không chỉ "thử lại". Vòng reflection tối đa 3 lần.
- **Bộ nhớ:** working, short-term (checkpointer), semantic (KV và vector), episodic (tóm tắt các run), procedural (prompt, skill). Khi ghi: cập nhật thay vì nối thêm, kèm timestamp và nguồn, phân vùng theo user hoặc tenant, **không bao giờ lưu credential**. Bộ nhớ cũng là một kênh tấn công.
- **Chạy bền (durable execution):** lưu transcript, plan, output của mọi side effect, ngân sách đã dùng, và các yêu cầu duyệt đang chờ. Idempotency key = run id + step. Khi replay, bước LLM đã xong phải trả lại output đã ghi. Công cụ tham khảo: LangGraph checkpointer, Temporal, Restate, DBOS, Inngest.
- **Router:** dùng rules hoặc regex (khoảng 0 ms) → embedding classifier (5–20 ms) → LLM nhỏ (200–600 ms). Luôn có nhánh "khác / không chắc".
- **Evaluator-optimizer:** hợp với dịch thuật, giọng văn, và code có test. Không hợp khi không có tiêu chí rõ ràng hoặc evaluator yếu hơn generator. Hiệu chỉnh evaluator với 30–50 đánh giá của người.
- **MCP và A2A:** MCP nối agent với tool và data; A2A nối agent với agent ở ranh giới tổ chức hoặc vendor (khám phá qua Agent Card). Mọi message từ agent khác là input không tin cậy.
- **Coding agent:** dùng định dạng sửa search/replace (chuỗi cũ khớp đúng một chỗ); lệnh build và test để trong AGENTS.md hoặc CLAUDE.md; khi sửa bug thì viết test fail trước; chặn lệnh phá hủy bằng hook.
- **Computer use:** ưu tiên API hoặc MCP > DOM hoặc accessibility tree > screenshot và tọa độ. Nội dung trang là input không tin cậy.
- **Research agent:** query ngắn và rộng trước, cụ thể sau; mỗi kết quả gồm snippet, URL, ngày; dừng khi mỗi câu hỏi con có từ 2 nguồn trở lên. Pass cuối cùng nối từng khẳng định với nguồn của nó.

### 8.3 RAG

| Giai đoạn | Việc chính | Metric |
|---|---|---|
| Parse | Đưa về text sạch, giữ heading và bảng dạng markdown, OCR chỉ khi là bản scan, khử trùng lặp bằng hash | Tỉ lệ lỗi parse |
| Chunk | Mặc định recursive; tài liệu có cấu trúc thì chia theo heading; khoảng 400 token với overlap 10%, rồi thử 200 / 400 / 800 | Chunk recall |
| Embed | Cùng model và cùng version cho document và query; lưu tên model và số chiều; cache theo hash nội dung | Recall@k |
| Index | HNSW làm mặc định (M=16, ef_search 64–128); pgvector khi đã dùng Postgres và dưới khoảng 10M vector | p95 latency |
| Retrieve | Hybrid dense + BM25, gộp bằng RRF (k≈60); filter metadata trước; MMR để đa dạng hóa kết quả | Recall@50 |
| Rerank | Cross-encoder trên 20–50 ứng viên, giữ 3–8; điểm rerank dùng làm tín hiệu để abstain | nDCG@5 |
| Generate | Instruction trước, bằng chứng sau, câu hỏi cuối; cite dạng `[n]`; có câu "không tìm thấy" cố định | Faithfulness |

- **Metadata của chunk:** id ổn định, doc_id, text, embed_text (text kèm header ngữ cảnh), source_url, title, section_path, updated_at, acl, content_hash.
- **Contextual retrieval:** thêm 1–2 câu đặt chunk vào ngữ cảnh của cả tài liệu trước khi embed hoặc đánh chỉ mục BM25, nhưng vẫn đưa chunk gốc cho model đọc.
- **Biến đổi query:** condense (gộp lịch sử hội thoại), multi-query, HyDE, decomposition, step-back, routing. Bỏ qua bước này khi query đã đủ cụ thể.
- **Phân quyền:** áp ACL ở cả lúc index lẫn lúc query, ngay *bên trong* bước search. Không dựa vào prompt để giấu dữ liệu.
- **Nâng cao:** parent-child, sentence window, summary index; GraphRAG cho câu hỏi về quan hệ hoặc cần tổng hợp toàn bộ corpus; agentic RAG (router, CRAG, Self-RAG, deep research) có giới hạn số bước và vẫn giữ một đường nhanh không dùng agent.
- **Khi nào dùng gì:** RAG cho tri thức lớn, hay đổi, riêng tư và cần trích dẫn. Long context cho phân tích một lần trên ít tài liệu. Fine-tune cho giọng văn và format, không dùng để nạp sự kiện.

---

## 9. Phần nguồn còn thiếu

- Module Skill nhắc **S02** (three-tier loading trace) và module Workflow nhắc **W04** trong checklist, nhưng không có nội dung chi tiết.
- Cheatsheet AI Agents chỉ có một phần chủ đề; phần production (chủ đề 22–29) không có trong nguồn.
- Cheatsheet RAG chỉ có chủ đề 01–18. Còn thiếu: multimodal, eval (20–21), latency và cost, freshness, observability, security, debugging playbook.
- Cheatsheet Prompt Engineering chỉ có chủ đề 01–18. Còn thiếu: meta-prompting, sampling, prompt caching, cost, injection và jailbreak, đánh giá prompt, LLM-as-judge và A/B test, versioning, migrate prompt giữa các model, anti-pattern, thư viện pattern.

Các tài liệu ở mục 10 bù được phần lớn những chỗ trống này.

## 10. Nguồn tham khảo ngoài

| Chủ đề | Nguồn |
|---|---|
| Pattern agent và workflow | [Anthropic · Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) |
| Context engineering (A02, A05) | [Anthropic · Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) |
| Thiết kế tool (T01) | [Anthropic · Writing effective tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents) |
| Eval cho agent (A03) | [Anthropic · Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) |
| Contextual retrieval (R01) | [Anthropic · Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval) |
| Prompt engineering | [Claude Docs · Prompt engineering overview](https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview) |
| Agent Skills (S01–S07) | [Claude Docs · Agent Skills](https://docs.claude.com/en/docs/agents-and-tools/agent-skills/overview) · [Agent Skills specification](https://agentskills.io/specification) |
| MCP (T02, T03) | [Model Context Protocol · Specification](https://modelcontextprotocol.io/specification/latest) |
| A2A | [A2A Protocol](https://a2a-protocol.org/latest/) |
| Prompt injection (P03) | [Simon Willison · The lethal trifecta](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/) · [OWASP Top 10 for LLM Applications](https://owasp.org/www-project-top-10-for-large-language-model-applications/) |
| Lộ trình tổng quát | [roadmap.sh · AI Engineer](https://roadmap.sh/ai-engineer) · bản đồ kiến thức trong repo: [ai-engineer-roadmap.md](ai-engineer-roadmap.md) |

## 11. Liên hệ với t-english

| Module | Repo đã có | Chưa có |
|---|---|---|
| Prompting, Skill | 27 skill trong `.agents/skills/` | Trigger eval (nên kích hoạt / không nên kích hoạt), owner và version cho từng skill |
| Agent, Multi-agent | Subagent trong `.claude/agents/` (implementer, verifier, reviewer) | Brief giao việc có ngân sách và điều kiện dừng ghi rõ |
| Harness | `harness/` (feature_list, verify.mjs, evidence) | Đây là harness để *phát triển*, chưa phải harness chạy AI trong sản phẩm |
| Tool/MCP, RAG, Workflow | Chưa có | Sản phẩm chưa có tính năng LLM; hiện chỉ dùng Azure Speech để chấm phát âm |

Bản đồ này có thể dùng làm checklist khi t-english thêm tính năng AI, ví dụ chấm Writing, giải thích lỗi bằng RAG trên dữ liệu bài học, hay luyện hội thoại Speaking. Mỗi tính năng như vậy cần qua gateway ở mục 7 và các skill `ai-tutor-design` cùng `security-review` của repo.
