# T-English — Agentic AI Learning Platform
## Lộ trình thực chiến AI Engineer trong 21 ngày

- **Đối tượng:** Software Developer có kinh nghiệm Java/Spring Boot, Next.js/React và TypeScript.
- **Thời lượng:** 3 tuần, 21 ngày; giả định 2–3 giờ/ngày (42–63 giờ).
- **Dự án:** Nâng cấp T-English hiện hữu thành nền tảng học tiếng Anh có AI Tutor, RAG, Agent, MCP và AI Engineering Studio phiên bản tối thiểu.
- **Tài liệu nền:** `docs/ai-engineer-roadmap.md` trong dự án T-English.
- **Định hướng:** Applied AI Engineer / LLM Application Engineer.
- **Nguyên tắc:** Học lý thuyết → tự triển khai → tích hợp → đo lường → ghi lại bài học.

> 21 ngày đủ để xây dựng MVP và thực hành các nhóm kiến thức, không đồng nghĩa thành thạo tất cả. Ưu tiên một luồng chạy xuyên suốt, không biến mỗi kỹ thuật thành một hệ thống riêng.

---

## 1. Mục tiêu sản phẩm

T-English AI Tutor có thể:

1. Hội thoại tiếng Anh theo trình độ và mục tiêu học của người dùng.
2. Trả lời dựa trên giáo trình đã nhập, có dẫn chứng và biết từ chối khi thiếu dữ liệu.
3. Đánh giá lỗi ngữ pháp, từ vựng và tạo bài tập với đầu ra có cấu trúc.
4. Sử dụng dữ liệu học tập để lập kế hoạch cá nhân hóa.
5. Gọi tool qua MCP với quyền hạn do ứng dụng kiểm soát.
6. Nhận câu hỏi bằng giọng nói, ảnh và tạo giọng đọc.
7. Theo dõi chất lượng, độ trễ, token, chi phí và lỗi qua trace.
8. Cho phép thử nghiệm model, prompt và RAG trong AI Engineering Studio.

### Kịch bản demo cuối khóa

Người học A2 đặt mục tiêu TOEIC 650, cung cấp một đoạn văn hoặc ảnh bài tập. AI đọc hồ sơ học tập, truy hồi giáo trình phù hợp, sửa lỗi và đề xuất lộ trình. Bài tập được kiểm tra bằng schema và lưu kết quả sau khi người dùng xác nhận. Studio hiển thị trace của mỗi bước, nguồn trích dẫn và kết quả đánh giá.

## 2. Phạm vi MVP và phần mở rộng

| Module | MVP trong 21 ngày | Mở rộng sau khóa |
|---|---|---|
| Model Gateway | Adapter cho 1 API, 1 model khác hoặc local; đo token và latency | Routing động theo chất lượng, fallback nhiều provider |
| Tutor | Chat streaming, prompt có phiên bản | Tutor theo kỹ năng và đa ngôn ngữ |
| Memory | Hồ sơ học, recent turns, summary | Memory semantic, quản lý quên và sửa ký ức |
| Knowledge Base | PDF/Markdown, pgvector, hybrid search, citations | Ingestion hàng loạt, nhiều nguồn, phân quyền nâng cao |
| Assessment | JSON Schema, quiz và sửa ngữ pháp | Đánh giá phát âm chuyên dụng, bộ benchmark lớn |
| Agent | Tool calling, vòng lặp giới hạn, planner/reviewer | Multi-agent phức tạp, thực thi dài hạn |
| Skills | 2–3 thư mục SKILL.md có hướng dẫn | Registry và progressive loading hoàn chỉnh |
| MCP | Một server nội bộ, tools/resources/prompts đơn giản | Nhiều server, quản lý quyền và kết nối từ xa |
| Studio | Trang thử model/prompt, eval report, trace | Workflow builder kéo thả, dataset registry |
| Multimodal | Demo STT/TTS, vision, video transcript/keyframe | Hội thoại realtime, xử lý video quy mô lớn |
| Training | Thí nghiệm nhỏ trên dataset riêng | Fine-tuning và hosting production |
| Coding assistant | Agent đọc project test fixture, đề xuất diff, chạy test có quyền | Tự sửa code trong sandbox và review PR |

## 3. Kiến trúc đề xuất

Giữ nguyên Next.js, Spring Boot và PostgreSQL của T-English ở mức có thể. Tách AI logic vào Python/FastAPI để học hệ sinh thái AI mà không phải viết lại ứng dụng.

```mermaid
flowchart TD
  U[Người học / Admin] --> FE[Next.js: Tutor và AI Studio]
  FE --> BE[Spring Boot: Auth và Business API]
  BE --> AI[FastAPI: AI Service]
  BE --> DB[(PostgreSQL: User và Learning)]
  AI --> GW[Model Gateway]
  AI --> CTX[Context và Memory]
  AI --> RAG[RAG Engine]
  AI --> HR[Agent Harness]
  RAG --> VDB[(pgvector: Documents và Chunks)]
  HR --> SK[Skill Registry]
  HR --> MCP[MCP Client]
  MCP --> MS[T-English MCP Server]
  MS --> BE
  GW --> LLM[LLM API / Ollama]
  AI --> OBS[Trace, Eval và Cost]
```

**Ranh giới trách nhiệm:**

- Next.js: chat, streaming UI, tài liệu nguồn, kết quả quiz, Playground.
- Spring Boot: authentication, authorization, user, course, vocabulary, learning history; sở hữu dữ liệu nghiệp vụ.
- FastAPI: model provider, prompt, retrieval, agent orchestration, eval và telemetry.
- PostgreSQL/pgvector: tài liệu, vector và metadata; có thể dùng cùng instance nhưng tách schema/quyền.
- Redis: tùy chọn cho cache hoặc state ngắn hạn, không bắt buộc cho MVP.
- Không gửi API key xuống frontend. AI Service không tự quyết định quyền đọc/ghi dữ liệu người dùng.
- Spring Boot hoặc lớp gateway xác thực user, chuyển danh tính tin cậy sang AI Service; tool ghi dữ liệu phải kiểm tra quyền lại và yêu cầu xác nhận khi phù hợp.

## 4. Tech stack

| Layer | Lựa chọn |
|---|---|
| Frontend | Next.js, TypeScript, shadcn/ui |
| Business API | Spring Boot, REST, authentication hiện tại |
| AI API | Python, FastAPI, Pydantic |
| LLM | Một hosted model + Ollama hoặc provider thứ hai |
| Data | PostgreSQL, pgvector |
| Parsing | Markdown parser; thư viện PDF phù hợp cho tài liệu có chữ |
| Agent | Agent loop tự viết trước; thử LangGraph hoặc Agents SDK nếu cần |
| MCP | Python MCP SDK |
| Eval | pytest, JSONL dataset, rubric, human review |
| Observability | Langfuse hoặc structured tracing/logs |
| Training lab | Hugging Face Transformers, PyTorch |
| DevOps | Docker Compose, GitHub Actions |

Các thư viện cụ thể cần chọn phiên bản tương thích với repo lúc triển khai. Chỉ sử dụng tham số generation mà model/provider thực sự hỗ trợ.

## 5. Cấu trúc code đề xuất

```text
t-english/
  frontend/                     # giữ cấu trúc FE thực tế
  backend/                      # giữ cấu trúc BE thực tế
  ai-service/
    app/
      api/
      models/                    # provider adapters, gateway
      prompts/                   # templates + versions
      context/                   # context assembly, memory
      retrieval/                # parser, chunking, search
      agents/                   # tutor, planner, reviewer
      harness/                  # loop, policy, limits, state
      skills/
        grammar-check/SKILL.md
        learning-plan/SKILL.md
        quiz-generator/SKILL.md
      mcp_client/
      multimodal/
      observability/
      schemas/
    evals/
      datasets/
      metrics/
      reports/
    tests/
    Dockerfile
    pyproject.toml
    .env.example
  mcp-server/
  docs/
    architecture.md
    ai-engineer-roadmap.md
    daily-learning-log.md
    experiments.md
    security.md
```

Đây là cấu trúc tham khảo, không giả định repo hiện tại có các thư mục trên. Khi tích hợp, đọc code hiện có và điều chỉnh để tránh viết lại business logic.

---

# 6. Lộ trình 21 ngày

Mỗi ngày dành khoảng 30–45 phút học, 90–120 phút code và 15 phút viết log/kiểm thử. Nếu hết thời gian, ưu tiên tiêu chí hoàn thành được đánh dấu MVP; các thí nghiệm nâng cao có thể đơn giản hóa.

## Tuần 1 — LLM, Prompt, Context & RAG

**Kết quả tuần:** AI Tutor trả lời theo hồ sơ học tập và giáo trình, có streaming, citation và baseline eval.

### Day 01 — AI Service & LLM Fundamentals

**Học:** LLM, Transformer, attention, next-token prediction, inference, training vs fine-tuning; model card và context window.

- [ ] Khởi tạo FastAPI, cấu hình môi trường, health endpoint, pytest.
- [ ] Gọi một LLM bằng SDK; log model, token (nếu provider trả usage) và latency.
- [ ] Dùng tokenizer phù hợp để đếm token cho hai câu VI/EN.
- [ ] Viết integration test bằng mock provider, tránh gọi API thật trong unit test.

**Đầu ra:** `POST /v1/chat` trả lời được câu hỏi tiếng Anh; có test và trace tối thiểu.

### Day 02 — Model Gateway & Playground

**Học:** Sampling, temperature, top-k, top-p, SDK, hub, gateway, runtime, model hosting.

- [ ] Tạo interface chung cho model adapter; thêm 1 provider khác hoặc Ollama.
- [ ] Tạo Playground đơn giản cho chọn model, cấu hình sampling được hỗ trợ.
- [ ] Chạy 10 câu hỏi trên 2 cấu hình; so chất lượng, token, latency.
- [ ] Xử lý timeout, rate limit, lỗi provider; retry có giới hạn, không retry lỗi xác thực.
- [ ] Ghi rõ model nào thực sự hỗ trợ từng tham số.

**Đầu ra:** Bảng benchmark mẫu và gateway có thể đổi model không sửa business logic.

### Day 03 — Prompt Engineering & Structured Output

**Học:** System/task instructions, zero-shot, few-shot, JSON Schema và prompt versioning.

- [ ] Tạo prompt grammar-check v1 zero-shot, v2 few-shot.
- [ ] Khai báo Pydantic schema cho lỗi sai, câu sửa, giải thích, confidence/uncertainty phù hợp.
- [ ] Validate output ở backend; xử lý refusal, output thiếu hoặc không hợp lệ.
- [ ] So sánh cả hai prompt trên 10–20 câu có đáp án.
- [ ] Tạo quiz có đáp án và lời giải, kiểm tra index/ID đáp án hợp lệ.

**Đầu ra:** `POST /v1/grammar/check` và `POST /v1/quiz/generate` trả JSON hợp lệ.

### Day 04 — Context Engineering, Memory & Streaming

**Học:** Context budget, history selection, summary, durable memory, streaming và prompt cache.

- [ ] Đọc hồ sơ trình độ, mục tiêu, lỗi sai từ Spring Boot API có kiểm tra quyền.
- [ ] Xây dựng Context Builder: system prompt + profile liên quan + recent turns + history summary.
- [ ] Giới hạn ngân sách token; tránh đưa toàn bộ lịch sử vào prompt.
- [ ] Tích hợp SSE hoặc streaming phù hợp qua backend đến Next.js.
- [ ] Thử prefix caching nếu provider hỗ trợ, so TTFT và usage; phân biệt cache với streaming.

**Đầu ra:** Chat UI stream được phản hồi và nhớ ngữ cảnh của đúng người học.

### Day 05 — Knowledge Base, Chunking & Embedding

**Học:** Embedding, similarity, asymmetric retrieval, chunking, metadata.

- [ ] Tạo pipeline nhập Markdown và PDF có chữ (PDF scan cần OCR riêng, hoãn nếu thiếu thời gian).
- [ ] Chia đoạn theo tiêu đề/kích thước, lưu title, section, version, source_id và quyền truy cập.
- [ ] Tạo embeddings bằng cùng model/thiết lập cho document/query theo hướng dẫn model.
- [ ] Lưu chunks và vectors vào pgvector; tra cứu semantic top-k.
- [ ] Tạo ít nhất 15–20 câu hỏi có passage đúng để đánh giá retrieval.

**Đầu ra:** Upload tài liệu học và tìm được đoạn kiến thức liên quan.

### Day 06 — Hybrid Search, Index & Reranking

**Học:** Keyword search, vector search, HNSW/IVFFlat, metadata filter, reranking.

- [ ] Tạo keyword search và vector search; kết hợp bằng RRF hoặc phương pháp đơn giản có giải thích.
- [ ] Thêm bộ lọc document version, language và quyền truy cập.
- [ ] Thử reranker trên top-k ứng viên; nếu chưa đủ tài nguyên, rerank phạm vi nhỏ.
- [ ] So Recall@K và latency giữa semantic, hybrid, hybrid + rerank trên cùng dataset.
- [ ] Tìm hiểu HNSW/IVFFlat và chạy EXPLAIN/benchmark nhỏ với một index; hiểu giới hạn dataset nhỏ.

**Đầu ra:** Báo cáo so sánh retrieval và chọn cấu hình dựa trên dữ liệu.

### Day 07 — RAG End-to-End & Weekly Review

**Học:** Retrieval-augmented generation, grounding, citation validity, hallucination.

- [ ] Tạo pipeline retrieval → context → generation có source_id.
- [ ] Kiểm tra source_id tồn tại trong tập passage thực sự trả về; duyệt thủ công độ hỗ trợ của trích dẫn.
- [ ] Trả lời không đủ dữ kiện khi nguồn không hỗ trợ; không tự bịa giáo trình.
- [ ] Tích hợp source panel vào giao diện Tutor.
- [ ] Chạy eval baseline, lưu report và demo Week 1.

**MVP checkpoint:** Tutor hỏi đáp có dẫn chứng, không lẫn dữ liệu giữa user; test schema và citation pass.

---

## Tuần 2 — Skills, Tools, Agent Harness & MCP

**Kết quả tuần:** AI Tutor có khả năng gọi tool hợp lệ, lập lộ trình và xử lý một workflow phối hợp nhiều agent nhỏ.

### Day 08 — Function Calling & Tools

**Học:** Tool schema, model đề xuất action, application xác thực và thực thi.

- [ ] Tạo tool read-only: `get_user_profile`, `get_learning_history`, `search_vocabulary`.
- [ ] Validate input schema, xác thực danh tính và phạm vi dữ liệu trên backend.
- [ ] Đưa tool result trở lại model; mô phỏng tool lỗi, timeout, invalid args.
- [ ] Viết test từ chối tool không có trong allowlist.

**Đầu ra:** Tutor gọi đúng tool, không yêu cầu model trực tiếp truy cập database.

### Day 09 — Agent Skills

**Học:** SKILL.md, metadata, skill discovery và nạp hướng dẫn theo nhu cầu.

- [ ] Tạo 3 skill: grammar-check, quiz-generator, learning-plan.
- [ ] Mỗi skill có name, description, hướng dẫn, input, constraints, output và references cần thiết.
- [ ] Tạo Skill Registry và routing; chỉ nạp nội dung skill cần dùng.
- [ ] Phân biệt skill (tri thức/quy trình), tool (khả năng thực thi), agent (điều phối hành động).

**Đầu ra:** Agent chọn được skill phù hợp cho các câu hỏi mẫu, có kiểm thử trường hợp mơ hồ.

### Day 10 — Tự xây dựng Agent Loop

**Học:** Workflow vs agent, action/observation loop, ReAct ở mức khái niệm, state.

- [ ] Trước tiên tạo workflow cố định: sửa ngữ pháp → validate → trả lời.
- [ ] Tạo vòng lặp agent: receive task → chọn tool/final → validate → execute → observe → next step.
- [ ] Đặt max steps (ví dụ 5), timeout và giới hạn token.
- [ ] Chặn lặp tool vô ích, xử lý trạng thái lỗi, trả thông báo rõ khi dừng.

**Đầu ra:** Single-agent chạy được 3 tác vụ, có test giới hạn vòng lặp.

### Day 11 — Agent Harness Engineering

**Học:** Runtime/harness, tool policy, budget, state, checkpoint, validation, human-in-the-loop.

- [ ] Tách harness khỏi prompt/agent role.
- [ ] Ghi trace từng model call và tool call; không log secret hoặc dữ liệu nhạy cảm.
- [ ] Thêm timeout, retry giới hạn, checkpoint state nhỏ và resume demo.
- [ ] Thêm tool ghi `save_learning_plan` với confirmation và idempotency key.
- [ ] Kiểm tra quyền ở runtime trước mọi tool write.

**Đầu ra:** Harness chạy ổn định khi tool lỗi, không tự thực hiện hành động ghi chưa được xác nhận.

### Day 12 — Multi-agent & Orchestration

**Học:** Supervisor, parallel workers, handoff, agent-as-tool; trade-off chi phí/chất lượng.

- [ ] Tạo Planner, Assessment và Reviewer với role/context rõ ràng.
- [ ] Assessment và retrieval có thể chạy độc lập; Planner nhận kết quả có schema.
- [ ] Reviewer trả lỗi hoặc approve, giới hạn một lần sửa để tránh loop.
- [ ] Thực hành agent-as-tool; mô phỏng handoff cho phiên hội thoại đánh giá.
- [ ] So single-agent vs workflow nhiều agent trên 10 trường hợp; chỉ giữ nhiều agent nếu có ích.

**Đầu ra:** Tạo plan từ trình độ, thời gian học và mục tiêu; report chất lượng/latency.

### Day 13 — MCP Server

**Học:** MCP host, client, server; tools, resources, prompts; stdio và Streamable HTTP.

- [ ] Tạo server expose `get_user_profile`, `search_vocabulary`, `get_learning_history`.
- [ ] Tạo resource giáo trình URI và prompt template tạo bài tập.
- [ ] Chạy local stdio, khám phá tool/resource/prompt từ client.
- [ ] Thực hành kết nối Streamable HTTP nội bộ (nếu có thời gian); không mở internet khi chưa có authz.
- [ ] Tool gọi business API thay vì bỏ qua quyền và đọc DB trực tiếp.

**Đầu ra:** MCP server local hoạt động, test schema và quyền.

### Day 14 — MCP Client Integration & Weekly Review

**Học:** Discovery, tool routing, transport, isolation và trust boundary.

- [ ] Tích hợp MCP Client vào FastAPI/harness.
- [ ] Ánh xạ MCP tool schema vào model tool definitions có allowlist.
- [ ] Demo end-to-end: lấy hồ sơ → assessment → RAG giáo trình → planner → reviewer → xác nhận lưu.
- [ ] Test server unavailable, invalid tool response và tool ngoài phạm vi.
- [ ] Lưu trace/report và ghi nhận khác biệt giữa calling API trực tiếp và MCP.

**MVP checkpoint:** Agent sử dụng MCP, skill và dữ liệu học thật/fixture an toàn để đề xuất lộ trình.

---

## Tuần 3 — Evaluation, Security, Multimodal & Production

**Kết quả tuần:** MVP có evaluation, trace, demo đa phương thức và quy trình triển khai có kiểm thử.

### Day 15 — Evaluation Dataset & Metrics

**Học:** Test set, baseline, deterministic checks, rubric, regression và reliability.

- [ ] Mở rộng dataset lên 40–60 ca có expected behavior; nếu kịp, thêm tới 100.
- [ ] Chia nhóm: grammar, retrieval, citation, abstention, tool routing, VI/EN, quyền hạn.
- [ ] Tách bộ tuning/development khỏi held-out test nhỏ.
- [ ] Viết runner đo schema validity, Recall@K, citation correctness và task success theo nhóm.
- [ ] Chấm thủ công một mẫu, dùng LLM judge có rubric nếu cần nhưng không coi là ground truth.

**Đầu ra:** JSONL dataset + eval runner + baseline report tái lập được.

### Day 16 — Tracing, Latency, Cost & Studio

**Học:** End-to-end latency, TTFT, step latency, cost/task, cache hit và trace.

- [ ] Tạo trace ID xuyên suốt request, retrieval, model, agent và tool.
- [ ] Tích hợp Langfuse hoặc báo cáo structured log.
- [ ] Ghi input/output token khi có số liệu; ước tính cost theo bảng giá được xác minh lúc chạy.
- [ ] Tạo AI Studio tối thiểu: model/prompt selector, bảng benchmark, link trace/eval report.
- [ ] So baseline với phiên bản tối ưu và lưu kết quả thật; không dùng số giả định làm số đo.

**Đầu ra:** Có thể tìm được lỗi bắt nguồn từ retrieval, generation hay tool execution.

### Day 17 — Trust Boundaries, Security & Bias

**Học:** Prompt injection, trust boundaries, hallucination, bias/reliability.

- [ ] Tạo tài liệu thử chứa chỉ dẫn độc hại để kiểm tra model coi tài liệu là dữ liệu.
- [ ] Kiểm thử cross-user access, forged IDs, tool name giả, invalid args, unauthorized write.
- [ ] Enforce server-side authorization, input/output validation, rate limit và tool allowlist.
- [ ] So kết quả theo nhóm câu VI/EN; ghi bất đồng và hạn chế model.
- [ ] Redact API key, PII khỏi log; xác định chính sách lưu và xóa lịch sử.

**Đầu ra:** Security test pass với các ca đã xác định; đây không phải chứng nhận hệ thống tuyệt đối an toàn.

### Day 18 — Speech AI: STT & TTS

**Học:** Speech-to-text, text-to-speech, lỗi lan truyền trong pipeline.

- [ ] Upload hoặc record một đoạn phát âm ngắn.
- [ ] Chuyển speech → text → Tutor feedback → audio response.
- [ ] Hiển thị transcript để người học kiểm tra/sửa.
- [ ] Dùng 5 đoạn audio ngắn để đánh giá sai số transcription và chất lượng phản hồi.
- [ ] Không gọi transcript là điểm phát âm chuẩn CEFR; chấm phát âm chuyên dụng là module mở rộng.

**Đầu ra:** Demo hội thoại AI qua âm thanh.

### Day 19 — Vision, Image Generation & Video

**Học:** Vision-language model, image generation, video sampling, giới hạn OCR.

- [ ] Upload ảnh bài tập và yêu cầu AI giải thích có cấu trúc.
- [ ] Cho người dùng xác nhận nếu nội dung ảnh/mã đề đọc không rõ.
- [ ] Thử tạo một ảnh minh họa từ vựng bằng model tạo ảnh có sẵn.
- [ ] Với video ngắn: dùng transcript và một số keyframe để tạo quiz, ghi mốc thời gian khi có.
- [ ] Ghi rõ hạn chế: lấy mẫu frame có thể bỏ sót sự kiện ngắn; không ép model suy diễn.

**Đầu ra:** Demo 1 ảnh, 1 ảnh sinh, 1 video ngắn có câu hỏi gắn với nội dung quan sát được.

### Day 20 — Fine-tuning Lab & Coding Agent

**Học:** Training/fine-tuning/inference; khi cần fine-tuning thay vì prompt/RAG; coding assistant có quyền hạn.

- [ ] Thử fine-tune mô hình phân loại nhỏ trên dataset nhãn grammar error (hoặc notebook mẫu trên tập nhỏ nếu máy giới hạn).
- [ ] So với zero-shot/few-shot trên held-out set; ghi lỗi, thời gian và yêu cầu phần cứng.
- [ ] Xây coding-agent demo trên fixture riêng: đọc code → đề xuất diff → chạy unit test trong sandbox có quyền.
- [ ] Kiểm tra diff, không cho agent truy cập secrets hoặc tự ý sửa repo production.
- [ ] Nếu timebox không đủ, ưu tiên một thí nghiệm training nhỏ và chạy coding agent ở chế độ read-only.

**Đầu ra:** Báo cáo thí nghiệm và test fixture; không yêu cầu host model fine-tuned lên production.

### Day 21 — Deployment, CI/CD & Final Demo

**Học:** Production AI engineering, reproducibility, regression gate, vận hành.

- [ ] Docker hóa AI Service/MCP Server; chuẩn bị local Docker Compose tích hợp.
- [ ] Tạo CI job chạy unit/integration mock tests và eval deterministic.
- [ ] Eval dùng LLM thật chạy tùy chọn với ngân sách và secret quản lý an toàn.
- [ ] Cấu hình deployment test hoặc chạy local end-to-end nếu chưa có môi trường cloud.
- [ ] Quay demo, cập nhật README, architecture diagram, threat model và benchmark cuối.
- [ ] Ghi rõ phần hoàn thành, chưa hoàn thành, hạn chế và 3 ưu tiên tiếp theo.

**MVP checkpoint:** Có demo xuyên suốt, test và eval report, repo tái chạy được trên môi trường đã hướng dẫn.

---

## 7. Thiết kế API và dữ liệu tối thiểu

Các endpoint gợi ý; dùng auth và route conventions sẵn có của dự án:

| Endpoint | Nhiệm vụ |
|---|---|
| POST /v1/chat/stream | Chat streaming có context |
| POST /v1/grammar/check | Sửa ngữ pháp structured output |
| POST /v1/knowledge/documents | Nhập tài liệu có quyền |
| POST /v1/knowledge/search | Search + nguồn |
| POST /v1/quiz/generate | Tạo quiz |
| POST /v1/learning/plans/draft | Tạo bản nháp cá nhân hóa |
| POST /v1/learning/plans/confirm | Xác nhận lưu qua business API |
| POST /v1/speech/tutor | STT → Tutor → TTS |
| POST /v1/vision/exercise | Phân tích ảnh bài tập |
| POST /v1/studio/experiments | Chạy thử model/prompt cấu hình cho phép |

Entity dữ liệu gợi ý: documents, chunks, prompt_versions, conversation_summary, agent_runs, evaluation_cases, evaluation_results.

Ví dụ structured response cho một bài giải:

```json
{
  "answer": "Use the past simple here.",
  "correction": "I went to school yesterday.",
  "explanation_vi": "Yesterday chỉ thời điểm đã kết thúc trong quá khứ.",
  "citations": [
    { "source_id": "grammar-001", "chunk_id": "chunk-023" }
  ],
  "needs_clarification": false
}
```

ID trong ví dụ chỉ để minh họa schema. Runtime phải xác minh ID được truy hồi, không invent citation. Các trường nghiệp vụ ghi dữ liệu phải được kiểm tra lại.

## 8. Evaluation và tiêu chí nghiệm thu

### Bộ test

| Nhóm | Chỉ số |
|---|---|
| Output | Tỷ lệ JSON hợp lệ và rule checks |
| Retrieval | Recall@K và latency |
| Citations | ID hợp lệ và mức độ passage hỗ trợ câu trả lời |
| Answerability | Độ đúng khi có dữ liệu; từ chối phù hợp khi thiếu dữ liệu |
| Tool | Routing accuracy, valid args, task success |
| Security | Ca truy cập chéo user, injection, unauthorized write |
| Performance | p50/p95 latency, TTFT, token, chi phí trên tác vụ thành công |

### Tiêu chí MVP (mục tiêu, không phải số liệu đã đạt)

- [ ] 100% test phân quyền đã định nghĩa pass.
- [ ] 100% output trả thành công qua API đúng schema hoặc bị chặn trước khi đến frontend.
- [ ] 100% citation ID trả về tồn tại trong context đã truy hồi.
- [ ] Có báo cáo hỗ trợ citation thực sự; mục tiêu ban đầu >= 85% trên tập đã được chấm.
- [ ] Có Recall@5 và so sánh với baseline; mục tiêu tham khảo >= 80% trên tập có đáp án, điều chỉnh sau khi đo.
- [ ] Có kết quả task success theo loại tác vụ, mục tiêu ban đầu >= 80% trên held-out set.
- [ ] Agent dừng đúng khi hết budget, tool timeout hoặc kết quả invalid.
- [ ] Không lưu hành động ghi khi chưa được xác nhận.
- [ ] CI chạy test; README có hướng dẫn start, env, demo và giới hạn.
- [ ] Chi phí và latency được đo bằng dữ liệu thật, có ngân sách thử nghiệm do người dùng đặt.

## 9. Đối chiếu đủ 7 nhóm của AI Engineer roadmap

| Nhánh | Nội dung thực hành | Ngày |
|---|---|---|
| Language Models | LLM/Transformer, tokenizer/context window, training/fine-tuning/inference, model card/hosting, sampling, hub/SDK/gateway/runtime | 1–2, 20 |
| Prompt & Context | Zero/few-shot, structured output, context/memory, streaming/cache | 3–4 |
| Retrieval & RAG | Embeddings, vector store/index, chunking/hybrid/rerank, citations | 5–7 |
| Skills, Agents & Orchestration | Skills, function calling, workflow/agent, harness, multi-agent, handoff/agent-as-tool | 8–12 |
| MCP | Host/client/server, tools/resources/prompts, stdio/HTTP | 13–14 |
| Quality & Safety | Evals, regression, trace/latency/cost, injection/trust, bias/reliability | 15–17, 21 |
| AI Applications | Vision/image/video, speech, coding assistant | 18–20 |

## 10. Tài liệu lý thuyết và tra cứu

Dùng các liên kết nguồn trong roadmap hiện tại. Các tài liệu dưới đây được chọn từ roadmap đã đọc; kiểm tra lại phiên bản SDK/API khi thực hành.

- [Hugging Face — LLM course](https://huggingface.co/learn/llm-course)
- [OpenAI — Prompt engineering](https://developers.openai.com/api/docs/guides/prompt-engineering)
- [OpenAI — Structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs)
- [OpenAI — Function calling](https://developers.openai.com/api/docs/guides/function-calling)
- [Anthropic — Context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [Anthropic — Contextual retrieval](https://www.anthropic.com/research/contextual-retrieval)
- [pgvector](https://github.com/pgvector/pgvector)
- [Anthropic — Building effective agents](https://www.anthropic.com/research/building-effective-agents)
- [Agent Skills — Specification](https://agentskills.io/specification)
- [MCP — Architecture](https://modelcontextprotocol.io/docs/learn/architecture)
- [OpenAI — Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices)
- [Langfuse — Observability](https://langfuse.com/docs/observability/overview)
- [OWASP — Prompt injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)
- [Ollama — Quickstart](https://docs.ollama.com/quickstart)

## 11. Nhật ký học hằng ngày

Sao chép mẫu sau sau mỗi buổi:

```md
## Day XX
- Chủ đề:
- Lý thuyết hiểu được:
- Implementation và commit:
- Test đã chạy và kết quả:
- Thí nghiệm: giả thuyết / cấu hình / chỉ số / kết luận:
- Lỗi gặp phải và nguyên nhân:
- Phần chưa hiểu:
- Bước tiếp theo:
```

## 12. Portfolio cuối 3 tuần

- [ ] Source code AI Service tích hợp T-English.
- [ ] Demo AI Tutor có tài liệu nguồn và nhớ hồ sơ học tập.
- [ ] Agent Harness, Skill Registry và MCP Server.
- [ ] AI Studio tối thiểu và báo cáo benchmark.
- [ ] Eval dataset, regression tests, security tests.
- [ ] Demo multimodal, fine-tuning lab và coding-agent lab.
- [ ] Kiến trúc, README, hướng dẫn triển khai, nhật ký các thí nghiệm.
- [ ] Video demo 3–5 phút, không lộ secret hoặc dữ liệu thật của người dùng.

**Sau 21 ngày:** Bạn có thể trình bày rõ tại sao chọn model, chọn retrieval, chọn workflow hay agent, cách quản lý quyền, cách đo chất lượng và những đánh đổi kỹ thuật. Đây là nền tảng để tiếp tục phát triển thành Applied AI Engineer thay vì chỉ biết gọi LLM API.
