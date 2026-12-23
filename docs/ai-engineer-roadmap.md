# AI Engineer · Bản đồ kiến thức / Knowledge map

[Mở roadmap tương tác / Open the interactive roadmap](assets/ai-engineer-knowledge.html)

Chọn một nhánh rồi nhấn vào tên chủ đề để đọc lý thuyết, ví dụ và nguồn. / Choose a branch, then expand a topic for the theory, example and sources. [roadmap.sh · AI Engineer](https://roadmap.sh/ai-engineer)

- [Mô hình ngôn ngữ / Language models](#branch-models)
- [Prompt và ngữ cảnh / Prompts and context](#branch-context)
- [Truy hồi và RAG / Retrieval and RAG](#branch-retrieval)
- [Skill, agent và điều phối / Skills, agents and orchestration](#branch-agents)
- [Giao thức MCP / Model Context Protocol](#branch-mcp)
- [Chất lượng và an toàn / Quality and safety](#branch-quality)
- [Ứng dụng AI / AI applications](#branch-apps)

<a id="branch-models"></a>

## Mô hình ngôn ngữ / Language models

<details>
<summary><strong>Kỹ sư AI xây gì? / What does an AI engineer build?</strong></summary>

Kỹ sư AI biến khả năng của mô hình thành hành vi có thể dùng trong một sản phẩm. Họ chọn mô hình, thiết kế dữ liệu đầu vào, kết nối công cụ và đo chất lượng đầu ra theo tác vụ thực tế.

**Ví dụ.** Một ứng dụng tìm đáp án trong sổ tay cần cả bộ tìm kiếm, mô hình trả lời và cách kiểm tra dẫn chứng.

**English.** An AI engineer turns model capabilities into usable product behavior. The work includes model selection, input design, tool integration and task-specific evaluation.

**Example.** A handbook assistant needs a search mechanism, an answer model and a way to check its citations.

[roadmap.sh · AI Engineer](https://roadmap.sh/ai-engineer)

</details>

<details>
<summary><strong>LLM và Transformer / LLMs and Transformers</strong></summary>

Mô hình ngôn ngữ học các quy luật thống kê từ chuỗi token. Trong mô hình sinh tự hồi quy, mỗi bước ước lượng phân phối của token kế tiếp dựa trên phần đã có. Cơ chế attention cho phép biểu diễn của một token phụ thuộc vào những token khác trong phạm vi ngữ cảnh cho phép.

**Ví dụ.** Cụm “ngân hàng” góp phần làm thay đổi cách mô hình diễn giải từ “lãi” ở cuối câu.

**English.** A language model learns statistical patterns in token sequences. An autoregressive generator predicts a distribution over the next token from the preceding sequence. Attention lets each token representation incorporate other tokens within its allowed context.

**Example.** The phrase “savings account” helps the model interpret “interest” later in a sentence.

[Hugging Face · Transformers](https://huggingface.co/learn/llm-course/chapter1/4)

</details>

<details>
<summary><strong>Token và cửa sổ ngữ cảnh / Tokens and context windows</strong></summary>

Tokenizer chuyển văn bản thành các ID. Một token có thể là một phần từ, dấu câu hoặc chuỗi ký tự khác. Cửa sổ ngữ cảnh giới hạn lượng token mô hình có thể xử lý trong một lượt. Lịch sử, tài liệu, mô tả tool và phần trả lời đều ảnh hưởng đến ngân sách.

**Ví dụ.** Hai bản dịch có cùng nghĩa có thể tiêu tốn số token khác nhau. Dùng tokenizer của đúng mô hình để đếm.

**English.** A tokenizer converts text into IDs. A token can represent part of a word, punctuation or another character sequence. A context window bounds what the model can process in one turn. History, documents, tool descriptions and the generated answer all affect the budget.

**Example.** Two translations of the same passage can have different token counts. Count with the selected model’s tokenizer.

[Hugging Face · Tokenizers](https://huggingface.co/docs/transformers/en/tokenizer_summary) · [Anthropic · Context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

</details>

<details>
<summary><strong>Huấn luyện, tinh chỉnh và suy luận / Training, fine-tuning and inference</strong></summary>

Huấn luyện cập nhật trọng số để giảm sai số theo một mục tiêu. Fine-tuning tiếp tục cập nhật mô hình trên dữ liệu cho tác vụ cụ thể. Khi suy luận, mô hình dùng trọng số hiện có để tạo kết quả. Đưa một quy định mới vào prompt chỉ cung cấp dữ kiện cho lượt xử lý đó.

**Ví dụ.** Tinh chỉnh bằng các nhãn yêu cầu hỗ trợ có thể thay đổi cách phân loại. Chính sách giá cập nhật hàng ngày có thể được lấy từ kho tài liệu khi trả lời.

**English.** Training updates weights to reduce an objective. Fine-tuning further adapts a pretrained model on task-specific data. Inference uses the current weights to produce output. Putting a new policy in the prompt supplies information for that invocation.

**Example.** Fine-tuning on labeled support requests can change classification behavior. A daily price policy can be retrieved from documents at answer time.

[Hugging Face · Transformers](https://huggingface.co/learn/llm-course/chapter1/4) · [Hugging Face · Fine-tuning](https://huggingface.co/learn/llm-course/chapter3/1)

</details>

<details>
<summary><strong>Chọn mô hình và nơi chạy / Model selection and hosting</strong></summary>

Model card mô tả mục đích, giới hạn, kết quả đánh giá và thông tin giấy phép khi tác giả cung cấp. API được quản lý và mô hình tự vận hành có yêu cầu khác nhau về phần cứng, vận hành và dữ liệu. Quyền tải trọng số phụ thuộc vào giấy phép cụ thể.

**Ví dụ.** Với trợ lý tiếng Việt, so khả năng đọc dấu, độ trễ và gọi công cụ trên cùng câu hỏi. Hugging Face Hub cung cấp model card, Ollama là một lựa chọn để chạy mô hình cục bộ.

**English.** A model card documents intended use, limitations, evaluations and available license information. Managed APIs and self-hosted models have different hardware, operations and data requirements. Access to weights is governed by the specific license.

**Example.** For a Vietnamese assistant, compare handling of diacritics, latency and tool use on identical questions. The Hugging Face Hub provides model cards, and Ollama is one local runtime option.

[Hugging Face · Model cards](https://huggingface.co/docs/hub/en/model-cards) · [Ollama · Quickstart](https://docs.ollama.com/quickstart)

</details>

<details>
<summary><strong>Temperature, top-k và top-p / Decoding and sampling</strong></summary>

Temperature điều chỉnh độ tập trung của phân phối xác suất trước khi lấy mẫu. Top-k giới hạn tập ứng viên ở k token có xác suất cao nhất. Top-p giữ tập token xác suất cao nhỏ nhất đạt ngưỡng tổng xác suất p. Hiệu lực và phạm vi tham số phụ thuộc mô hình và API.

**Ví dụ.** Với phân phối 0,55 / 0,30 / 0,15, top-p = 0,8 giữ hai token đầu. Giảm nhiệt độ không xác minh được một con số do mô hình đưa ra.

**English.** Temperature changes the concentration of probabilities before sampling. Top-k restricts candidates to the k highest-probability tokens. Top-p retains the smallest high-probability set whose cumulative probability reaches p. Support and parameter ranges depend on the model and API.

**Example.** Given probabilities 0.55 / 0.30 / 0.15, top-p of 0.8 retains the first two tokens. Lowering temperature cannot verify a generated number.

[Hugging Face · Generation parameters](https://huggingface.co/docs/transformers/en/main_classes/text_generation)

</details>

<details>
<summary><strong>Hub, SDK, gateway và runtime / Hubs, SDKs, gateways and runtimes</strong></summary>

Hub là nơi tìm model card và tệp mô hình. SDK cung cấp giao diện lập trình. Gateway định tuyến lời gọi tới nhà cung cấp, còn runtime thực hiện suy luận. API tương thích có thể dùng chung hình thức gửi yêu cầu nhưng vẫn khác về mô hình, giới hạn và tính năng.

**Ví dụ.** Ứng dụng có thể gọi một mô hình qua OpenRouter hoặc gọi server cục bộ của LM Studio. Transformers.js cũng có thể chạy các mô hình được hỗ trợ trực tiếp trong môi trường JavaScript.

**English.** A hub catalogs model cards and artifacts. An SDK exposes a programming interface. A gateway routes requests to providers, while a runtime executes inference. Compatible APIs can share a request shape yet differ in models, limits and features.

**Example.** An app can call a model through OpenRouter or use an LM Studio local server. Transformers.js can also execute supported models in a JavaScript environment.

[Hugging Face · Model cards](https://huggingface.co/docs/hub/en/model-cards) · [Hugging Face · Transformers.js](https://huggingface.co/docs/transformers.js/en/index) · [OpenRouter · Quickstart](https://openrouter.ai/docs/quickstart) · [LM Studio · Developer docs](https://lmstudio.ai/docs/developer)

</details>


<a id="branch-context"></a>

## Prompt và ngữ cảnh / Prompts and context

<details>
<summary><strong>Chỉ dẫn, zero-shot và few-shot / Instructions, zero-shot and few-shot</strong></summary>

Prompt xác định nhiệm vụ, dữ liệu, ràng buộc và hình thức câu trả lời. Zero-shot mô tả việc cần làm trực tiếp. Few-shot đưa thêm một số cặp đầu vào–đầu ra để minh họa quy tắc, nhất là ở những trường hợp dễ nhầm.

**Ví dụ.** Khi phân loại phiếu hỗ trợ, minh họa cả “quên mật khẩu” và “đăng nhập được nhưng thiếu quyền” để làm rõ ranh giới hai nhãn.

**English.** A prompt specifies a task, inputs, constraints and response form. Zero-shot prompting states the task directly. Few-shot prompting adds input–output examples to demonstrate the intended rule, particularly at ambiguous boundaries.

**Example.** For support triage, include both “forgot password” and “signed in but access denied” to clarify the label boundary.

[OpenAI · Prompt engineering](https://developers.openai.com/api/docs/guides/prompt-engineering)

</details>

<details>
<summary><strong>Đầu ra có cấu trúc / Structured outputs</strong></summary>

Schema mô tả trường, kiểu, giá trị hợp lệ và trường bắt buộc. Với API hỗ trợ đầu ra ràng buộc, ứng dụng có thể yêu cầu kết quả khớp schema và xử lý riêng lượt bị từ chối hoặc bị ngắt. Tính đúng của dữ kiện vẫn cần kiểm tra với nguồn.

**Ví dụ.** Trường “source_id” là chuỗi hợp lệ vẫn có thể chứa ID không tồn tại. Ứng dụng cần tra ID trong danh mục nguồn.

**English.** A schema declares fields, types, allowed values and required properties. A supporting API can constrain output to that schema. The application handles refusals and interruptions separately and checks factual values against evidence.

**Example.** A valid string in “source_id” can still name a nonexistent passage. Look it up in the source catalog.

[OpenAI · Structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs)

</details>

<details>
<summary><strong>Thiết kế ngữ cảnh và bộ nhớ / Context engineering and memory</strong></summary>

Thiết kế ngữ cảnh quyết định thông tin nào được đưa vào lượt suy luận hiện tại. Hệ thống có thể chọn lại vài lượt gần nhất, lưu một bản tóm tắt hoặc truy hồi dữ kiện từ kho ngoài. Bộ nhớ bền vững đòi hỏi cơ chế lưu, đọc và phân tách phạm vi dữ liệu.

**Ví dụ.** Khi người dùng nói “dùng bản đó”, lịch sử ngắn có thể xác định tên tài liệu. Nếu tóm tắt bỏ mất phiên bản, agent có thể đọc nhầm bản.

**English.** Context engineering chooses the information supplied to the current inference. A system may include recent turns, maintain a summary or retrieve external records. Persistent memory requires explicit storage, retrieval and scoping.

**Example.** When someone says “use that one”, recent history may resolve the document name. A summary that drops its revision can point the agent to the wrong text.

[Anthropic · Context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

</details>

<details>
<summary><strong>Streaming và prompt cache / Streaming and prompt caching</strong></summary>

Streaming gửi từng sự kiện khi đầu ra đang sinh, giúp ứng dụng hiển thị sớm. Prompt caching tái sử dụng phần tính toán cho tiền tố đầu vào trùng khớp theo điều kiện của nhà cung cấp. Hai cơ chế tác động vào các phần khác nhau của độ trễ.

**Ví dụ.** Một hướng dẫn dài dùng chung có thể tạo cache hit ở tiền tố. Mỗi câu hỏi vẫn có thể sinh câu trả lời riêng và truyền dần ra màn hình.

**English.** Streaming delivers events as output is generated, enabling early display. Prompt caching reuses computation for matching input prefixes under provider-specific rules. These mechanisms affect different parts of latency.

**Example.** A shared instruction block may yield a prefix cache hit. Each question can still generate its own streamed answer.

[OpenAI · Streaming](https://developers.openai.com/api/docs/guides/streaming-responses) · [OpenAI · Prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching)

</details>


<a id="branch-retrieval"></a>

## Truy hồi và RAG / Retrieval and RAG

<details>
<summary><strong>Embedding và tìm kiếm ngữ nghĩa / Embeddings and semantic search</strong></summary>

Mô hình embedding mã hóa văn bản thành vector. Mức gần nhau theo thước đo phù hợp với mô hình là tín hiệu về độ liên quan. Với tìm kiếm bất đối xứng, truy vấn và đoạn tài liệu có thể được mã hóa theo hai vai trò riêng.

**Ví dụ.** “Hủy gói ở đâu?” có thể tìm thấy “Cách ngừng đăng ký” dù ít từ trùng. Chất lượng tìm kiếm VI–EN phụ thuộc bộ mã hóa và dữ liệu đánh giá.

**English.** An embedding model encodes text into vectors. Proximity under the model’s intended similarity measure signals relevance. For asymmetric search, a query and a document passage may use different encoding roles.

**Example.** “How do I cancel my plan?” can retrieve “Ending a subscription” despite limited word overlap. VI–EN retrieval quality depends on the encoder and evaluation data.

[Sentence Transformers · Semantic search](https://www.sbert.net/examples/sentence_transformer/applications/semantic-search/README.html)

</details>

<details>
<summary><strong>Cơ sở dữ liệu vector và chỉ mục / Vector stores and indexes</strong></summary>

Kho vector liên kết vector với ID và metadata. Tìm chính xác so sánh theo thước đo đã chọn. Chỉ mục gần đúng như HNSW hoặc IVFFlat đánh đổi tài nguyên, tốc độ và khả năng tìm đủ hàng xóm đúng. Bộ lọc có thể thu hẹp kết quả theo phiên bản hoặc ngôn ngữ.

**Ví dụ.** Hai bản hướng dẫn có vector gần nhau. Lọc theo phiên bản đang có hiệu lực giúp tránh lấy nhầm giá cũ.

**English.** A vector store associates vectors with IDs and metadata. Exact search uses the chosen distance directly. Approximate indexes such as HNSW and IVFFlat trade resource usage and speed against recall. Filters can narrow results by revision or language.

**Example.** Two policy revisions may have similar vectors. A revision filter helps exclude an obsolete price.

[pgvector · Indexing and filtering](https://github.com/pgvector/pgvector)

</details>

<details>
<summary><strong>Chia đoạn, kết hợp tìm kiếm và xếp hạng lại / Chunking, hybrid search and reranking</strong></summary>

Chia đoạn quyết định đơn vị có thể truy hồi. Đoạn quá ngắn có thể tách mất điều kiện hoặc tiêu đề. Tìm kiếm kết hợp ghép tín hiệu từ khóa với tín hiệu ngữ nghĩa. Reranker chấm lại tập ứng viên dựa trên cặp truy vấn–đoạn văn.

**Ví dụ.** Tìm từ khóa giữ được mã lỗi E104, tìm ngữ nghĩa nhận ra cách diễn đạt “bị khóa”, còn reranker chọn đoạn có cả lỗi lẫn điều kiện xảy ra.

**English.** Chunking defines the unit of retrieval. An overly small chunk can lose its heading or a qualifying condition. Hybrid search combines lexical and semantic signals. A reranker scores candidate query–passage pairs again before selection.

**Example.** Lexical search preserves error code E104, semantic search matches “locked out”, and reranking can favor a passage that explains both.

[Anthropic · Contextual retrieval](https://www.anthropic.com/research/contextual-retrieval)

</details>

<details>
<summary><strong>RAG và kiểm chứng trích dẫn / Retrieval-augmented generation and citations</strong></summary>

RAG truy hồi bằng chứng từ nguồn ngoài rồi đưa bằng chứng vào ngữ cảnh khi sinh câu trả lời. Có hai điểm lỗi riêng: hệ thống có thể tìm sai đoạn, hoặc mô hình có thể diễn giải sai đoạn đúng. Một trích dẫn chỉ có giá trị khi đoạn được dẫn hỗ trợ đúng kết luận.

**Ví dụ.** Tài liệu nói “trả hàng trong 30 ngày” không đủ để kết luận “hoàn tiền trong 30 ngày”. Dẫn đúng trang vẫn có thể sai nghĩa.

**English.** RAG retrieves external evidence and includes it in the generation context. Retrieval can miss the relevant passage, and generation can misread a correct one. A citation is useful only if the cited text supports the particular claim.

**Example.** “Returns accepted within 30 days” does not establish “refunds issued within 30 days”. A real page reference can still support the wrong claim.

[Anthropic · Contextual retrieval](https://www.anthropic.com/research/contextual-retrieval) · [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices)

</details>


<a id="branch-agents"></a>

## Skill, agent và điều phối / Skills, agents and orchestration

<details>
<summary><strong>Skill đóng gói những gì? / What does a skill package?</strong></summary>

Theo Agent Skills, một skill là thư mục chứa SKILL.md có metadata và hướng dẫn. Nó có thể kèm script, tài liệu tham khảo hoặc tài nguyên. Host có thể dùng mô tả để chọn skill và nạp nội dung chi tiết khi nhiệm vụ cần.

**Ví dụ.** Skill “đọc hóa đơn” mô tả trường cần lấy và quy tắc xử lý. Quyền mở file hóa đơn do môi trường thực thi quản lý.

**English.** Under Agent Skills, a skill is a directory containing SKILL.md with metadata and instructions. It may also include scripts, references or assets. A host can use the description to select a skill and load detailed instructions on demand.

**Example.** An invoice-reading skill describes fields and handling rules. The runtime controls access to the invoice file.

[Agent Skills · Specification](https://agentskills.io/specification)

</details>

<details>
<summary><strong>Tool và function calling / Tools and function calling</strong></summary>

Tool cung cấp một khả năng với hợp đồng đầu vào và kết quả. Trong function calling, mô hình đề xuất tên hàm và đối số. Ứng dụng kiểm tra tham số, xác định quyền thực thi, gọi hàm rồi đưa kết quả về cho mô hình hoặc người dùng.

**Ví dụ.** Mô hình có thể yêu cầu “đọc đoạn 42”. Chỉ sau khi hàm đọc trả về văn bản, hệ thống mới có bằng chứng đoạn 42 chứa gì.

**English.** A tool exposes a capability with an input and result contract. With function calling, the model proposes a function name and arguments. The application validates arguments, checks permission, executes the function and returns the result.

**Example.** A model can request “read passage 42”. The passage contents become evidence only after the reader returns them.

[OpenAI · Function calling](https://developers.openai.com/api/docs/guides/function-calling)

</details>

<details>
<summary><strong>Workflow và agent / Workflows and agents</strong></summary>

Workflow có đường điều khiển do phần mềm xác định trước, có thể chứa bước dùng LLM. Với agent, mô hình có quyền chọn động bước tiếp theo và công cụ trong phạm vi runtime cho phép. Cả hai đều có thể dùng cùng skill và cùng tool.

**Ví dụ.** Dịch rồi kiểm tra thuật ngữ là một workflow hai bước. Nếu hệ thống tự chọn tra từ điển, hỏi lại hoặc trả lời dựa trên kết quả vừa nhận, đó là một quyết định của agent.

**English.** A workflow follows control paths defined in code and may include LLM calls. An agent dynamically selects its next step and tools within runtime constraints. Both can use the same skill and tool.

**Example.** Translate then check terminology is a two-step workflow. Choosing whether to consult a glossary, clarify or finish after seeing a result is an agent decision.

[Anthropic · Building effective agents](https://www.anthropic.com/research/building-effective-agents)

</details>

<details>
<summary><strong>Vòng lặp agent và harness / Agent loops and harnesses</strong></summary>

Một vòng lặp nhận mục tiêu và trạng thái, chọn hành động, nhận kết quả quan sát rồi quyết định tiếp tục hay kết thúc. Harness là phần mềm bao quanh mô hình để quản lý công cụ, trạng thái, ngân sách và điểm dừng. ReAct là một cách đan xen suy luận và hành động trong vòng lặp này.

**Ví dụ.** Nếu tìm lần đầu trả về phiên bản cũ, agent có thể chọn tìm lại có bộ lọc. Harness dừng lượt chạy khi đã hết số lần gọi cho phép.

**English.** An agent loop takes a goal and state, selects an action, observes the result and decides whether to continue. The harness is the surrounding software that manages tools, state, budgets and stopping. ReAct is an approach that interleaves reasoning and actions in such a loop.

**Example.** If search returns an old revision, the agent may try a filtered search. The harness stops the run once its tool-call budget is exhausted.

[Anthropic · Building effective agents](https://www.anthropic.com/research/building-effective-agents) · [Anthropic · Agent harnesses](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)

</details>

<details>
<summary><strong>Điều phối nhiều agent / Multi-agent orchestration</strong></summary>

Một hệ thống nhiều agent phân công công việc cho các vòng xử lý có vai trò hoặc ngữ cảnh riêng. Một bộ điều phối có thể chia các câu hỏi độc lập, chạy song song rồi tổng hợp kết quả. Chi phí phối hợp gồm token, độ trễ, dữ kiện trùng lặp và khả năng các kết luận mâu thuẫn.

**Ví dụ.** Một agent đọc tài liệu API, agent khác đọc ghi chú phát hành. Để tổng hợp, cả hai cần gửi phiên bản và đoạn trích cùng phát hiện của mình.

**English.** A multi-agent system delegates work to distinct agent loops with separate roles or contexts. A coordinator can split independent questions, run workers concurrently and synthesize results. Coordination adds token use, latency, duplicated evidence and possible disagreements.

**Example.** One worker reads API docs while another reads release notes. Both need to return revisions and excerpts with their findings.

[Anthropic · Multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) · [Anthropic · Building effective agents](https://www.anthropic.com/research/building-effective-agents)

</details>

<details>
<summary><strong>Bàn giao hay gọi agent như công cụ? / Handoffs and agents as tools</strong></summary>

Handoff chuyển quyền xử lý phần tiếp theo của cuộc hội thoại cho một agent khác. Khi agent được gọi như một tool, agent điều phối nhận kết quả và tiếp tục sở hữu câu trả lời cuối. Phạm vi ngữ cảnh được chuyển cần được xác định rõ.

**Ví dụ.** Chuyển hẳn cuộc trao đổi cho agent thanh toán là handoff. Nhờ agent thanh toán tra một điều khoản rồi trả lại cho trợ lý chính là gọi như tool.

**English.** A handoff transfers responsibility for the next part of a conversation to another agent. With an agent exposed as a tool, the coordinator receives its result and retains ownership of the final answer. The context passed across either boundary needs an explicit scope.

**Example.** Transferring the conversation to billing is a handoff. Asking a billing agent to look up one clause and report back is an agent-as-tool call.

[OpenAI Agents SDK · Handoffs](https://openai.github.io/openai-agents-js/guides/handoffs/) · [OpenAI Agents SDK · Orchestration](https://openai.github.io/openai-agents-js/guides/multi-agent/)

</details>


<a id="branch-mcp"></a>

## Giao thức MCP / Model Context Protocol

<details>
<summary><strong>Host, client và server / Host, client and server</strong></summary>

MCP chuẩn hóa cách ứng dụng AI trao đổi với dịch vụ cung cấp ngữ cảnh và công cụ. Host điều phối trải nghiệm và quản lý client. Mỗi client duy trì kết nối với một server. Server công bố khả năng mà client có thể khám phá và sử dụng.

**Ví dụ.** Một trình soạn thảo có thể là host, với hai client riêng kết nối server tài liệu và server quản lý công việc.

**English.** MCP standardizes how AI applications communicate with services that expose context and capabilities. The host coordinates the experience and manages clients. Each client connects to one server, which advertises capabilities the client can discover and use.

**Example.** An editor can be the host, with separate clients for a documentation server and a task-management server.

[MCP · Architecture](https://modelcontextprotocol.io/docs/learn/architecture)

</details>

<details>
<summary><strong>Tools, resources và prompts / Tools, resources and prompts</strong></summary>

Tool biểu diễn thao tác có thể gọi với đối số. Resource biểu diễn nội dung có địa chỉ URI để ứng dụng đọc làm ngữ cảnh. Prompt là mẫu tương tác có tham số mà server cung cấp. Một server có thể chỉ cung cấp một phần các khả năng này.

**Ví dụ.** Tra theo từ khóa là một tool, nội dung một tài liệu theo URI là resource và mẫu “tóm tắt tài liệu này” là prompt.

**English.** A tool represents an operation callable with arguments. A resource represents URI-addressed content that an application can read as context. A prompt is a parameterized interaction template supplied by a server. A server can expose a subset of these capabilities.

**Example.** Keyword lookup can be a tool, a document at a URI a resource, and “summarize this document” a prompt template.

[MCP · Architecture](https://modelcontextprotocol.io/docs/learn/architecture)

</details>

<details>
<summary><strong>Kết nối cục bộ và từ xa / Local and remote transports</strong></summary>

Với stdio, client khởi chạy server dưới dạng tiến trình con và trao đổi thông điệp qua các luồng chuẩn. Streamable HTTP dùng một endpoint HTTP và có thể dùng SSE để truyền nhiều thông điệp từ server. Transport mô tả cách chuyên chở thông điệp, còn quyền gọi tool phụ thuộc cấu hình và kiểm soát truy cập.

**Ví dụ.** Một server chạy trên cùng máy có thể dùng HTTP qua loopback. “Dùng HTTP” không đồng nghĩa với “công khai trên Internet”.

**English.** With stdio, a client starts a server subprocess and exchanges messages through standard streams. Streamable HTTP uses an HTTP endpoint and may use SSE to stream server messages. Transport defines message delivery, while permission to invoke tools depends on access controls.

**Example.** A local server can speak HTTP over loopback. Using HTTP does not imply public Internet exposure.

[MCP · Transports](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)

</details>


<a id="branch-quality"></a>

## Chất lượng và an toàn / Quality and safety

<details>
<summary><strong>Đánh giá và kiểm thử hồi quy / Evaluations and regression testing</strong></summary>

Một bộ eval gồm đầu vào đại diện, hành vi kỳ vọng và cách chấm. Kiểm tra tất định phù hợp với schema và ID. Các tiêu chí như tính đầy đủ hoặc mức độ được nguồn hỗ trợ thường cần người chấm hoặc một bộ chấm đã hiệu chỉnh. Chạy lại cùng bộ sau thay đổi cho thấy tiến bộ và hồi quy.

**Ví dụ.** Báo điểm riêng cho câu có đáp án và câu thiếu dữ kiện. Một hệ thống luôn từ chối có thể đạt điểm cao giả tạo nếu chỉ đo tỷ lệ tránh phát biểu sai.

**English.** An evaluation set pairs representative inputs with expected behaviors and scoring methods. Deterministic checks suit schemas and IDs. Completeness and evidential support often require a reviewer or a calibrated judge. Repeating the same set after a change reveals gains and regressions.

**Example.** Score answerable and unanswerable questions separately. A system that always abstains can look deceptively good on a metric that only counts false claims.

[OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices)

</details>

<details>
<summary><strong>Trace, độ trễ và chi phí / Tracing, latency and cost</strong></summary>

Trace ghi các bước trong một yêu cầu, như truy hồi, gọi mô hình và gọi tool. Thời gian và kết quả từng bước giúp định vị lỗi. Độ trễ toàn lượt, thời gian tới token đầu tiên và chi phí trên tác vụ thành công trả lời những câu hỏi vận hành khác nhau.

**Ví dụ.** Nếu truy hồi trả đúng đoạn nhưng câu trả lời dẫn sai phiên bản, trace giúp tách lỗi tạo câu trả lời khỏi lỗi tìm kiếm.

**English.** A trace records the steps in one request, such as retrieval, a model call and tool execution. Per-step timings and results help localize failures. End-to-end latency, time to first token and cost per successful task answer different operational questions.

**Example.** If retrieval returned the right passage but the answer cites the wrong revision, the trace separates generation failure from search failure.

[Langfuse · Tracing](https://langfuse.com/docs/observability/overview)

</details>

<details>
<summary><strong>Prompt injection và ranh giới tin cậy / Prompt injection and trust boundaries</strong></summary>

Prompt injection xuất hiện khi nội dung không đáng tin có thể làm lệch hành vi của mô hình. Đường biên quan trọng nằm giữa dữ liệu đọc được, lời đề xuất của mô hình và quyền thực thi thật. Ứng dụng kiểm soát quyền ở lớp thực thi và giới hạn dữ liệu đưa vào ngữ cảnh.

**Ví dụ.** Một câu trong tài liệu được truy hồi có thể trông như chỉ dẫn quản trị. Nó vẫn chỉ là nội dung của tài liệu khi hệ thống quyết định quyền mở công cụ.

**English.** Prompt injection occurs when untrusted content can redirect model behavior. Important boundaries separate data being read, the model’s proposed action and actual execution authority. The application enforces permissions at execution time and limits the data admitted to context.

**Example.** A retrieved passage can resemble an administrator instruction. It remains document content when the application decides whether to authorize a tool.

[OWASP · Prompt injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)

</details>

<details>
<summary><strong>Thiên lệch và độ tin cậy / Bias and reliability</strong></summary>

Điểm trung bình có thể che giấu sai khác theo ngôn ngữ, vùng miền hoặc cách diễn đạt. Model card giúp xác định phạm vi dự kiến và giới hạn đã biết. Đánh giá theo từng nhóm câu hỏi giúp nhận ra nhóm nào đang nhận kết quả kém hơn.

**Ví dụ.** Nếu dịch hai bộ câu hỏi tương đương, hãy xem lỗi thực tế ở từng ngôn ngữ trước khi quy chênh lệch điểm cho mô hình. Bản dịch cũng có thể đã đổi nghĩa.

**English.** An aggregate score can hide differences across languages, dialects or phrasing. A model card helps identify intended uses and known limitations. Evaluating question slices can reveal which groups receive poorer results.

**Example.** With parallel question sets, inspect errors by language before attributing a score gap to the model. A translation may have changed the meaning.

[Hugging Face · Model cards](https://huggingface.co/docs/hub/en/model-cards) · [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices)

</details>


<a id="branch-apps"></a>

## Ứng dụng AI / AI applications

<details>
<summary><strong>Đọc ảnh, tạo ảnh và hiểu video / Image understanding, generation and video</strong></summary>

Mô hình thị giác–ngôn ngữ có thể dùng ảnh làm đầu vào để mô tả hoặc trả lời. Tạo ảnh sinh một ảnh mới theo điều kiện đầu vào. Với video, cách lấy mẫu khung hình và thông tin âm thanh ảnh hưởng đến sự kiện mà hệ thống có thể nhận ra.

**Ví dụ.** Một thông báo lỗi chỉ lóe lên giữa hai khung được lấy mẫu có thể bị bỏ sót. Khi cần đọc mã lỗi chính xác, ảnh gốc đúng thời điểm là bằng chứng tốt hơn.

**English.** Vision-language models can take an image as input to describe it or answer questions. Image generation synthesizes new visual output from a condition. For video, frame sampling and available audio affect which events can be recognized.

**Example.** An error message flashing between sampled frames can be missed. A screenshot taken at the right moment provides stronger evidence for its exact code.

[OpenAI · Images and vision](https://developers.openai.com/api/docs/guides/images-vision) · [Google · Video understanding](https://ai.google.dev/gemini-api/docs/video-understanding)

</details>

<details>
<summary><strong>Nhận dạng và tổng hợp giọng nói / Speech recognition and synthesis</strong></summary>

Speech-to-text chuyển âm thanh thành văn bản, có thể kèm mốc thời gian tùy hệ thống. Text-to-speech chuyển văn bản thành giọng nói. Nếu một ứng dụng nối nhận dạng, suy luận và tổng hợp, lỗi tên riêng ở bước đầu có thể truyền qua toàn bộ chuỗi.

**Ví dụ.** Một bản ghi nói “MCP” có thể bị phiên âm nhầm trước khi mô hình trả lời. So bản ghi với transcript giúp xác định đúng điểm sai.

**English.** Speech-to-text transcribes audio, optionally with timing information. Text-to-speech synthesizes audio from text. In a pipeline that chains recognition, inference and synthesis, a misheard name can propagate through every subsequent stage.

**Example.** An utterance containing “MCP” may be mistranscribed before the model answers. Comparing the recording with its transcript locates the error.

[OpenAI · Transcription](https://developers.openai.com/api/docs/guides/speech-to-text) · [OpenAI · Speech synthesis](https://developers.openai.com/api/docs/guides/text-to-speech)

</details>

<details>
<summary><strong>Trợ lý lập trình / AI coding assistants</strong></summary>

Một trợ lý lập trình có thể đọc ngữ cảnh dự án, đề xuất sửa đổi và dùng công cụ được cấp quyền để chạy kiểm tra. Phạm vi file, quyền ghi và kết quả test quyết định mức độ có thể kiểm chứng một thay đổi được đề xuất.

**Ví dụ.** Một bản sửa chạy được với dữ liệu mới vẫn có thể làm hỏng dữ liệu cũ. Diff và một ca kiểm thử hồi quy cung cấp hai loại bằng chứng khác nhau.

**English.** A coding assistant may read project context, propose edits and use authorized tools to run checks. File scope, write permissions and test results determine how a proposed change can be verified.

**Example.** A patch that works for new data can still break older records. The diff and a regression case provide different kinds of evidence.

[Claude Code · Overview](https://code.claude.com/docs/en/overview)

</details>
