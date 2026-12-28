# Cổng kiểm chứng kiến thức trước khi cập nhật cẩm nang

Lỗi MCP tháng 12/2026: test UI và cấu trúc bài học không kiểm tra factual freshness. Bản 2025-11-25 bị nhầm làm bản hiện hành dù revision 2026-07-28 đã phát hành.

Với mỗi thay đổi kiến thức phụ thuộc thời gian/phiên bản (MCP, SDK, API, tool capabilities, giới hạn model, bảo mật):
1. Tìm đặc tả/official release notes hiện hành và changelog. Phân biệt published, release candidate, draft và bản legacy. Mở nguồn thật trước khi khẳng định, không chỉ đọc snippet hoặc nhớ từ training.
2. So claim với revision trước đó; phân loại active/deprecated/removed, migration path, ngày hiệu lực, compatibility. Từ chối kết luận chưa có evidence.
3. Cập nhật lý thuyết dễ hiểu, chi tiết, ví dụ wire contract/SDK, sơ đồ, câu hỏi và source links cùng nhau. Kiểm lab version tương thích; không tự đổi dependency ngoài phạm vi.
4. Cập nhật file source-audit.json (chỉ khi đã thực sự review) với revision, nguồn, ngày kiểm và claim. Nếu không truy cập được source, ghi chưa xác minh thay vì giả định.
5. Chạy unit + browser regression. Unit test kiểm metadata và consistency, nhưng không biết source online đã thay đổi hay chưa; không được coi test pass là bằng chứng factual freshness. Xem ngày kiểm và xác minh lại ở lần sửa tiếp theo.
6. Chỉ publish khi source gate và code gate cùng đạt. Không sửa test để làm pass; lưu các lỗi phát hiện thành regression cases.

Các bài thực hành dùng SDK phiên bản cũ vẫn có giá trị để đọc dự án legacy, nhưng cần ghi đúng phiên bản và không mô tả là best practice của revision hiện hành.

## Knowledge Coverage Audit (bổ sung 2026-12-28)
- Bắt đầu từ danh sách các topic/DoD, lập inventory nguồn kỹ thuật chính thức (engineering bài viết, developer guides, limitations, troubleshooting, migration) và ghi phạm vi, phiên bản, ngày kiểm.
- Đọc theo từng nguồn, đối chiếu khái niệm với toàn bộ lý thuyết, ví dụ, sơ đồ, câu hỏi hiện hữu; phân loại đã có/thiếu/khác phạm vi/mâu thuẫn/chưa kiểm. Không dùng số nguồn hay số test UI để tuyên bố coverage tuyệt đối.
- Chỉ bổ sung khái niệm thiếu khi có nguồn gốc, flow, ví dụ độc lập, câu hỏi và cách thực hành kiểm chứng. Phân biệt nguyên lý chung với API/model/revision riêng.
- Nếu nguồn không đồng nhất với bài hiện tại, giữ nội dung cũ, mô tả chính xác sự khác biệt và hỏi người học xác nhận trước khi chỉnh claim. Nếu nguồn chưa truy cập được, ghi chưa kiểm.
- `anthropic-coverage.json` liệt kê 73 nguồn đã tải và phần kỹ thuật liên quan được rà soát: 29 bài bổ sung, 2 nguồn có khác biệt đã được người học xác nhận trình bày song song, 4 nguồn đọc thêm. Không phải toàn bộ website Anthropic hay tất cả model-specific/API reference.

## Production lab extension (2026-12-28)
- `production-labs.json`: original teaching scenarios based on public technical docs, keyed to existing lessons. Ten worked cases, synthetic fixtures and proposed acceptance tests. No partner-only course text, exam items, restricted quiz answers or results are included. Not official certification training and not evidence of model tests.
- Public source review includes Claude streaming and API errors (mid-stream failure/terminal event, retry headers and spend-cap distinctions), rate limits, OpenTelemetry content modes, evaluation reliability, Claude Code subagents/features, workload identity, and AWS ADRs. Dates are scoped to the lab source review, not changes to the MCP audit.
- The public Academy API course advertises upcoming retirement and four replacement courses. Link to its current description instead of promising a fixed curriculum or compatibility.

## Stop policy và glossary (2026-12-28)
- Giải thích trách nhiệm ở H01 (Harness); A01 ghi rõ controller kiểm max iterations/no progress và điều hướng sang H01. Các ngưỡng 10 và 3 chỉ là giả định bài học. Không đồng nhất turn count, token limit, tool count, Graph recursion limit hoặc timeout. Đối chiếu trực tiếp Anthropic Building effective agents, OpenAI Agents SDK Runner/running agents, LangGraph GRAPH_RECURSION_LIMIT ngày 2026-12-28. No-progress detection là policy ứng dụng minh họa chứ không phải tham số chung của SDK.
- Mô phỏng deterministic chạy fixture, không gọi model thật. Test chạm trần, dừng sớm, polling thật sự đổi trạng thái, hoàn tất lượt cuối, deny. H01 và A01 sơ đồ native Archify.
- 114 glossary notes theo 57 topic (khóa module/topic vì code H02+ trùng), definition → mechanism → synthetic example → nguồn; tái sử dụng nguồn đã review của topic, không coi là audit toàn bộ website mới. Nguồn bổ sung kiểm trực tiếp: Microsoft Transient fault handling/Circuit breaker, Temporal error handling, Amazon SQS standard queues, Hugging Face ASR metrics; thêm nguồn đọc sâu DLQ/compensation, OpenTelemetry traces và Google SRE cho SLO/canary. Không đổi ngày audit MCP.
- Khi thêm/cập nhật bài: inventory thuật ngữ vận hành và lỗi quan trọng, đặt nội dung gốc tại module sở hữu, cross-link chỗ sử dụng, thêm glossary note có cơ chế, ví dụ và nguồn, test hover/tap/keyboard và responsive.
