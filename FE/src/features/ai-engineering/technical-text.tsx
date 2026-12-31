import type { Concept } from "./concept-note";
import glossaries from "./concept-glossary.json";
import { stopConcepts } from "./stop-concepts";
import { InlineTerms, ReadingRows, type Match } from "./technical-render";
export { segmentTechnicalText, splitReadingPassage } from "./technical-render";

const stopReasonSource = {
  title: "Claude Platform Docs · Stop reasons and fallback",
  url: "https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons",
};
const contextSource = {
  title: "Claude Platform Docs · Context windows",
  url: "https://platform.claude.com/docs/en/build-with-claude/context-windows",
};
const resumableSource = {
  title: "Claude Platform Docs · Resumable Messages requests and limits",
  url: "https://platform.claude.com/docs/en/build-with-claude/resumption-requests",
};
const schemaSource = {
  title: "Claude Platform Docs · Troubleshooting structured outputs",
  url: "https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting",
};

// Provider-specific explanations, directly checked 2026-12-28. Do not treat
// these wire values as universal LLM stop reasons or application states.
export const claudeReasons: Concept[] = [
  {
    term: "stop_reason",
    definition: "Trường của Messages API cho biết tại sao Claude ngừng sinh ở response này; không phải kết quả nghiệp vụ cuối.",
    mechanism: "Ứng dụng đọc giá trị trả về, chọn nhánh tiếp tục, chạy tool hợp lệ, xử lý lỗi hoặc kiểm final gate trước khi đánh dấu hoàn thành.",
    example: "API trả end_turn nhưng hồ sơ còn thiếu số hợp đồng: giữ incomplete, không ghi thành công.",
    source: stopReasonSource,
  },
  {
    term: "tool_use",
    definition: "Trong Claude Messages API, model yêu cầu gọi tool; đây chưa phải lời xác nhận tool đã chạy.",
    mechanism: "Kiểm schema, quyền và policy trước thực thi client tool; trả tool_result tương ứng với ID của tool call. Server tools do API điều phối.",
    example: "Model đề xuất read_logs: ứng dụng kiểm scope rồi mới truy vấn, đưa kết quả vào lượt tiếp theo.",
    source: stopReasonSource,
  },
  {
    term: "end_turn",
    definition: "Claude đã kết thúc lượt sinh tự nhiên; output có thể rỗng hoặc thiếu dữ liệu nghiệp vụ.",
    mechanism: "Kiểm nội dung và final gate, gồm schema, bằng chứng và các tiêu chí hoàn thành trước khi quyết định state cuối.",
    example: "Model kết thúc với 2/3 trường bảo hiểm: ứng dụng yêu cầu bổ sung nếu được phép hoặc báo incomplete.",
    source: stopReasonSource,
  },
  {
    term: "max_tokens",
    definition: "Ở Claude, giới hạn lượng output của một request. Khi stop_reason có giá trị này, response có thể bị cắt.",
    mechanism: "Kiểm stop_reason trước parse. Chỉ tăng ngân sách hoặc tiếp tục khi hợp lệ; nếu bật Resumable Messages beta, xử lý theo hợp đồng resumption.",
    example: "Đang sinh JSON thì hết ngân sách output: không parse hay commit JSON dở. Thử lại trong budget hoặc báo chưa hoàn tất.",
    source: stopReasonSource,
  },
  {
    term: "model_context_window_exceeded",
    definition: "Tổng ngữ cảnh mà Claude đang xử lý đã chạm giới hạn của model trong lúc sinh output. Khác max_tokens, vốn giới hạn output.",
    mechanism: "Xem response là chưa hoàn chỉnh. Kiểm token input, giảm dữ liệu hoặc compact có bảo toàn bằng chứng, rồi gọi lại với ngữ cảnh phù hợp. Nếu riêng input đã vượt context, API có thể trả HTTP 400; cách báo stop còn tùy model.",
    example: "Giả sử cửa sổ 8.000 token: input chiếm gần hết, model không còn đủ chỗ sinh câu trả lời dù max_tokens còn cao.",
    source: contextSource,
  },
  {
    term: "pause_turn",
    definition: "Claude tạm dừng lượt khi vòng xử lý server tool chạm giới hạn riêng của API.",
    mechanism: "Tiếp tục lượt theo giao thức Messages đang sử dụng: gửi lại content cần thiết hoặc token resumption nếu API cung cấp. Không tự chạy server tool như client tool.",
    example: "Web search server tool tạm dừng trước khi hoàn tất: ứng dụng tiếp tục có giới hạn, chưa kết luận completed.",
    source: stopReasonSource,
  },
  {
    term: "refusal",
    definition: "Claude từ chối tạo một phần hoặc toàn bộ output; không phải bằng chứng thành công của tác vụ.",
    mechanism: "Đọc stop details và áp dụng policy của ứng dụng. Không đưa nội dung bị từ chối hoặc JSON dở vào side effect hay tìm cách lách guardrail.",
    example: "Một request xuất dữ liệu ngoài scope bị từ chối: giữ trace, giải thích giới hạn và yêu cầu đầu vào hợp lệ.",
    source: stopReasonSource,
  },
  {
    term: "schema_enforcement_failed",
    definition: "Trên model Claude có hỗ trợ giá trị này, output hoặc strict tool input không đáp ứng schema dù request hợp lệ.",
    mechanism: "Bỏ response, không thực thi các client tool call trong response đó. Kiểm prompt/schema, cân nhắc retry có giới hạn và ghi log nếu còn lỗi; server tool có thể đã chạy.",
    example: "Hồ sơ thanh toán không thỏa schema: không ghi database từ response này; kiểm nguyên nhân hoặc chuyển người duyệt.",
    source: schemaSource,
  },
  {
    term: "stop_sequence",
    definition: "Claude ngừng sinh do gặp chuỗi dừng tùy chọn trong cấu hình stop_sequences.",
    mechanism: "Đọc stop_sequence trả về để biết chuỗi nào đã kích hoạt. Kiểm nội dung có hoàn chỉnh theo contract chưa, không chỉ dựa vào dấu kết thúc.",
    example: "Cấu hình chuỗi END: output có END trước khi đủ trường bắt buộc vẫn không qua final gate.",
    source: stopReasonSource,
  },
  {
    term: "server_timeout",
    definition: "Stop reason của Resumable Messages (beta) khi API dừng request vì giới hạn thời gian xử lý phía server.",
    mechanism: "Xem output là chưa hoàn chỉnh; chỉ resume bằng token khi stop_details.resumption báo available. Nếu không có token, theo nhánh xử lý không thể resume của API; không giả lập token hay đánh dấu thành công.",
    example: "Request phân tích dài dừng vì timeout, HTTP 200: kiểm resumption trước khi tiếp tục theo budget; chưa có kết quả cuối.",
    source: resumableSource,
  },
];

const glossary: Record<string, Concept[]> = glossaries;
const plan: Concept = {
  term: "Plan",
  definition: "Kế hoạch chia mục tiêu lớn thành phần việc có thể thực hiện và kiểm chứng độc lập.",
  mechanism: "Xác định thứ tự và phụ thuộc giữa việc nhỏ, điều kiện hoàn thành từng việc; cập nhật kế hoạch khi có observation mới. Ghi tiến độ thực tế ra durable state để khôi phục, không chỉ giữ trong chat.",
  example: "Điều tra lỗi HTTP 500: thu log từng service, đối chiếu mốc thời gian, rồi xác nhận nguyên nhân; chỉ đánh dấu xong khi có bằng chứng.",
  source: {title:"Anthropic · Effective harnesses for long-running agents",url:"https://www.anthropic.com/research/effective-harnesses-for-long-running-agents"},
};
const aliases: Record<string, string[]> = {
  "Top-p / Top-k": ["top-p", "top-k", "top_p", "top_k"],
  "Tool result / observation": ["tool result", "tool_result", "observation"],
  "MCP host / client / server": ["MCP host", "MCP client", "MCP server"],
  "MRTR (multi-round-trip request)": ["MRTR", "multi-round-trip request"],
  "Trace / span": ["trace", "span"],
  "Metadata / provenance": ["metadata", "provenance"],
  "STT / TTS": ["STT", "TTS"],
  "Word error rate (WER)": ["WER", "word error rate"],
  "Max iterations": ["max_iterations", "max_turns"],
  "No progress": ["no-progress", "no_progress"],
  "Parent Agent": ["Parent"],
};

export function getLessonTerms(moduleId: string, topic: number, claude = false): Match[] {
  const specific = glossary[`${moduleId}/${topic}`] ?? [];
  const linked = moduleId === "G4" && topic === 2 ? [plan, ...glossary["G8/1"].filter(concept => concept.term === "Durable state")] :
    moduleId === "G5" ? glossary["G4/7"].filter(concept=>["Parent Agent","Subagent","Delegation","Context"].includes(concept.term)&&!specific.some(item=>item.term===concept.term)) : [];
  const includeStop = (moduleId === "G4" || moduleId === "G8") && topic === 1;
  return [
    ...[...specific, ...linked, ...(includeStop ? stopConcepts : [])].map(concept => ({
      concept, names: [concept.term, ...(aliases[concept.term] ?? [])],
    })),
    ...(claude ? claudeReasons.map(concept => ({
      concept,
      names: [concept.term, ...(concept.term === "stop_reason" ? ["stop reason"] : [])],
      code: true,
    })) : []),
  ];
}


export function TechnicalText({ text, moduleId, topic, claude = false, attentionNote, termMatches }: {
  text: string; moduleId?: string; topic?: number; claude?: boolean; attentionNote?: string; termMatches?: Match[];
}) {
  return <InlineTerms text={text} terms={termMatches ?? getLessonTerms(moduleId ?? "", topic ?? 0, claude)} attentionNote={attentionNote}/>;
}

export function TechnicalParagraphs({ text, moduleId, topic, attentionNote, className, claude = false, termMatches }: {
  text: string; moduleId?: string; topic?: number; attentionNote?: string; className?: string; claude?: boolean; termMatches?: Match[];
}) {
  return <ReadingRows text={text} terms={termMatches ?? getLessonTerms(moduleId ?? "", topic ?? 0, claude)} attentionNote={attentionNote} className={className}/>;
}
