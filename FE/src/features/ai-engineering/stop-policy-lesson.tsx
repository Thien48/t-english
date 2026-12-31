"use client";
import { useState } from "react";
import { CircleCheck, CirclePause, CircleHelp, ExternalLink, ArrowRight } from "lucide-react";
import { GlossaryNote } from "./concept-note";
import { InlineTerms, ReadingRows, type Match } from "./technical-render";
import { DiagramViewer } from "./diagram-viewer";
import diagram from "./harness-stop-diagram.json";
import type { DiagramNode } from "./diagram-node-overlay";
import { stopConcepts } from "./stop-concepts";
import { scenarios, simulateStopPolicy, type ScenarioId } from "./stop-policy";
import styles from "./stop-policy.module.css";

const python = `# Pseudocode: controller owns counters and state
# Persist these fields across resume/compact.
while state.turns < MAX_ITERATIONS:
    if deadline_or_other_budget_exhausted(state):
        return incomplete("budget_exhausted", state)
    state.turns += 1  # before each model invocation
    action = model.decide(build_context(state))
    if denied(action):
        return blocked("permission_denied", state)
    # Tool action: authorize, execute and verify.
    # Finish candidate: evaluate against evidence.
    before = meaningful_state(state)
    observation = execute_or_validate(action, state)
    state = record_verified_observation(state, observation)
    if final_gate_passed(observation, state):
        return completed(state)  # even on last turn
    progressed = meaningful_state(state) != before
    state.stalls = 0 if progressed else state.stalls + 1
    checkpoint(state)
    if state.stalls >= NO_PROGRESS_LIMIT:
        return incomplete("no_progress", state)
return incomplete("max_iterations", state)`;

export function StopPolicyLesson({terms = [], nodes}: {terms?: Match[]; nodes: DiagramNode[]}) {
  const [selected,setSelected]=useState<ScenarioId>("stuck");
  const [max,setMax]=useState(10);
  const [stall,setStall]=useState(3);
  const scenario=scenarios[selected];
  const result=simulateStopPolicy(scenario.observations,max,stall);
  return <section id="ai-stop-policy" className={styles.lesson}>
    <p className={styles.kicker}>H01 · Controller và stop policy</p>
    <h3>Agent dừng vì điều gì?</h3>
    <ReadingRows terms={terms} text="Model chỉ đề xuất bước đi. Harness quyết định có được gọi model hoặc tool tiếp hay không, và có đủ bằng chứng để tuyên bố hoàn thành không. Max iterations và no progress là hai phép kiểm khác nhau."/>
    <div className={styles.compare}>
      {stopConcepts.map((concept,i)=><article className={styles.card} key={concept.term}>
        <span className={styles.eyebrow}>{i===0?"Hard limit · an toàn ngân sách":"Early stop · chất lượng tiến độ"}</span>
        <GlossaryNote concept={concept}/>
        <p><InlineTerms terms={terms} text={concept.definition}/></p><ReadingRows terms={terms} text={concept.mechanism}/>
      </article>)}
    </div>
    <div className={styles.callout}><strong>Thứ tự điều khiển</strong><ReadingRows terms={terms} text={"Trước mỗi lượt: kiểm budget/deadline và số lượt còn lại. Sau observation hoặc finish candidate: kiểm quyền/lỗi, cập nhật evidence, kiểm final gate, rồi cập nhật số lượt không tiến triển. Chỉ quay lại model nếu còn ngân sách và chưa bị stop policy chặn."} /><ReadingRows terms={terms} text={"Ví dụ này ưu tiên completed đã kiểm chứng, permission denied luôn blocked; khi cả hai điều kiện dừng cùng chạm, ghi no_progress và các giới hạn cùng chạm trong trace. Đây là policy thiết kế, không phải hành vi chung của tất cả SDK."} /></div>
    <h4>Luồng kiểm tra của Harness</h4>
    <DiagramViewer id="H01-stop" diagram={diagram} topic nodes={nodes} />
    <h4>Thử controller với dữ liệu giả lập</h4>
    <p className={styles.muted}>Chọn tình huống và thay đổi ngưỡng. Đây là mô phỏng xác định, không gọi LLM hay tool thật.</p>
    <div className={styles.options} aria-label="Tình huống mô phỏng">{(Object.keys(scenarios) as ScenarioId[]).map(id=><button key={id} type="button" aria-pressed={selected===id} onClick={()=>setSelected(id)}>{scenarios[id].label}</button>)}</div>
    <div className={styles.settings}>
      <fieldset><legend>Max iterations</legend><div className={styles.options}>{[5,10].map(value=><button key={value} type="button" aria-pressed={max===value} onClick={()=>setMax(value)}>{value} lượt</button>)}</div></fieldset>
      <fieldset><legend>No-progress limit liên tiếp</legend><div className={styles.options}>{[2,3].map(value=><button key={value} type="button" aria-pressed={stall===value} onClick={()=>setStall(value)}>{value} lượt kẹt</button>)}</div></fieldset>
    </div>
    <ReadingRows terms={terms} text={scenario.description}/>
    <div className={styles.result} data-status={result.status} role="status">
      {result.status==="completed"?<CircleCheck size={24} aria-hidden/>:<CirclePause size={24} aria-hidden/>}
      <div><strong>{result.status} · {result.reason}</strong><p>Đã dùng {result.rows.length}/{max} lượt · Evidence xác minh: {result.evidence.length}</p></div>
    </div>
    <ol className={styles.trace} aria-label="Trace mô phỏng">{result.rows.map(row=><li key={row.turn}>
      <div className={styles.rowHeader}><span>Lượt {row.turn}/{max}</span><code>{row.action}</code></div><p><InlineTerms terms={terms} text={row.finding}/></p>
      <div className={styles.rowMeta}><span data-progress={row.progressed}>{row.progressed?"Có tiến triển":"Không có tiến triển"}</span><span>stalls = {row.stalls}/{stall}</span>{row.reason&&<strong>{row.reason}</strong>}</div>
    </li>)}</ol>
    <h4>Đi sâu vào no-progress detection</h4>
    <ReadingRows terms={terms} text={"Không so byte thô của tool output: timestamp, thứ tự JSON hay request ID mới có thể khiến hash khác dù nghiệp vụ không đổi. Chuẩn hóa arguments và các trường có ý nghĩa, gắn evidence ID/version, phân biệt bằng chứng mới, giả thuyết đã loại trừ và milestone thực sự với câu model diễn đạt khác."} />
    <ReadingRows terms={terms} text={"Polling trạng thái unchanged có thể hợp lệ trong một khoảng chờ dự kiến; điều khiển bằng poll interval, deadline và số lần poll riêng. Không cho mọi tool cùng args được miễn stop. Với no-progress, có thể cho một lần replan từ dữ liệu thật có budget, rồi dừng nếu vẫn kẹt. Không tự tăng max iterations."} />
    <div className={styles.callout}><strong>Trạng thái FE nhận khi thiếu evidence</strong><pre>{JSON.stringify({status:"incomplete",stop_reason:"no_progress",turns_used:4,max_iterations:10,verified_facts:["Log L01: DB timeout"],missing_evidence:["Cấu hình DB đang dùng"],next_step:"Nhờ người có quyền xác minh config",trace_id:"demo-42"},null,2)}</pre><ReadingRows terms={terms} text={"Stop reason của API/model chỉ nói lần sinh kết thúc thế nào. Trạng thái nghiệp vụ là contract của application; không dùng end_turn hoặc câu “đã xong” làm bằng chứng completed."} /></div>
    <details className={styles.details}><summary>Đọc pseudocode Python của controller</summary><pre>{python}</pre><ReadingRows terms={terms} text={"Minh họa kiến trúc, không phải code SDK chạy độc lập. Với worker song song, phải reserve ngân sách nguyên tử và giới hạn child run riêng; persist counters khi checkpoint/resume. Không log secrets trong trace."} /></details>
    <div className={styles.question}><CircleHelp size={21} aria-hidden/><div><strong>Câu hỏi đào sâu</strong><ReadingRows terms={terms} text={"Max iterations = 10. Lượt 8–10 có cùng args nhưng evidence thay đổi thật ở lượt 9, lượt 10 đạt gate. Có nên dừng vì no progress không? Nếu lượt 10 thiếu bằng chứng thì sao?"} /><details><summary>Xem hướng giải</summary><ReadingRows terms={terms} text={"Không. Tiến triển ở lượt 9 reset stall; nếu gate ở lượt 10 pass thì completed, nếu fail và cần lượt 11 thì incomplete/max_iterations (hoặc lý do khác đã kích hoạt theo policy). Không kích hoạt model ngoài budget. Trace cần lưu counter, fingerprint, evidence mới, gate result và stop_reason."} /></details></div></div>
    <h4>Nguồn và giới hạn áp dụng</h4>
    <ReadingRows terms={terms} text={"Anthropic mô tả quan sát môi trường và điều kiện dừng; OpenAI Agents SDK Classic runner định nghĩa max_turns là lượt gọi model và có MaxTurnsExceeded khi cần vượt trần. No-progress là chính sách application tự thiết kế; không có một tên field hay thuật toán bắt buộc chung. LangGraph có giới hạn bước graph riêng, không đồng nhất với max_turns."} />
    <ul className={styles.sources}>
      <li><a href="https://www.anthropic.com/research/building-effective-agents" target="_blank" rel="noreferrer">Anthropic · Building effective agents <ExternalLink size={15} aria-hidden/></a></li>
      <li><a href="https://openai.github.io/openai-agents-python/running_agents/" target="_blank" rel="noreferrer">OpenAI Agents SDK · Run loop và max_turns <ExternalLink size={15} aria-hidden/></a></li>
      <li><a href="https://docs.langchain.com/oss/javascript/langgraph/errors/GRAPH_RECURSION_LIMIT" target="_blank" rel="noreferrer">LangGraph · Graph recursion limit <ExternalLink size={15} aria-hidden/></a></li>
    </ul>
    <a className={styles.link} href="#ai-theory">Quay lại sơ đồ Harness <ArrowRight size={16} aria-hidden/></a>
  </section>;
}
