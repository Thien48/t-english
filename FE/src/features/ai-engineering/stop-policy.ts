// Synthetic controller fixture; this is NOT an SDK implementation or model evaluation.
export type StopObservation = { action: string; finding: string; evidence?: string; milestone?: string; validated?: boolean; denied?: boolean };
export type StopReason = "completed" | "max_iterations" | "no_progress" | "permission_denied" | "fixture_exhausted";
export type StopRow = StopObservation & { turn: number; progressed: boolean; stalls: number; reason?: StopReason };

export const scenarios = {
  stuck: {
    label: "Lặp lại log",
    description: "Lượt đầu có log L01. Những lượt sau trả đúng chứng cứ cũ, không tiến gần DoD.",
    observations: [{action:"read_logs",finding:"Timeout DB",evidence:"L01"}, ...Array.from({length:10},()=>({action:"read_logs",finding:"Cùng log L01",evidence:"L01"}))]
  },
  limit: {
    label: "Có tiến triển nhưng chưa đủ",
    description: "Mỗi lượt có evidence mới nhưng thiếu kết quả kiểm cấu hình. Dù không kẹt, phải dừng ở hard limit.",
    observations: Array.from({length:10},(_,i)=>({action:"inspect_evidence",finding:"Thêm evidence L"+(i+1),evidence:"L"+(i+1)}))
  },
  polling: {
    label: "Polling có tiến triển",
    description: "Cùng tool và job_id nhưng trạng thái nghiệp vụ thay đổi. Không đếm là lặp vô ích.",
    observations: [
      {action:"poll_job(42)",finding:"queued",milestone:"queued"},
      {action:"poll_job(42)",finding:"running",milestone:"running"},
      {action:"poll_job(42)",finding:"verifying",milestone:"verifying"},
      {action:"poll_job(42)",finding:"ready + receipt",evidence:"receipt-42",milestone:"ready",validated:true}
    ]
  },
  boundary: {
    label: "Đạt gate ở lượt cuối",
    description: "Chọn trần 5 để thấy lượt 5 hợp lệ vẫn được completed. Không dừng trước khi xét kết quả lượt cuối.",
    observations: Array.from({length:5},(_,i)=>({action:"inspect_evidence",finding:i===4?"Đủ evidence, gate pass":"Thêm evidence L"+(i+1),evidence:"L"+(i+1),validated:i===4}))
  },
  denied: {
    label: "Bị từ chối quyền",
    description: "Nếu tool bị deny, không gọi lại để lách quyền dù còn budget.",
    observations: [{action:"read_logs",finding:"Timeout DB",evidence:"L01"},{action:"read_config",finding:"Không có quyền đọc cấu hình",denied:true}]
  }
} satisfies Record<string, {label:string; description:string; observations:StopObservation[]}>;

export type ScenarioId = keyof typeof scenarios;

export function simulateStopPolicy(observations: StopObservation[], maxIterations: number, noProgressLimit: number) {
  const evidence = new Set<string>(), milestones = new Set<string>();
  const rows: StopRow[] = [];
  let stalls = 0;
  if (!Number.isInteger(maxIterations) || maxIterations < 1 || !Number.isInteger(noProgressLimit) || noProgressLimit < 1) throw new Error("Limits must be positive integers");
  for (let i=0;i<Math.min(maxIterations, observations.length);i++) {
    const obs = observations[i];
    const progressed = !obs.denied && Boolean((obs.evidence && !evidence.has(obs.evidence)) || (obs.milestone && !milestones.has(obs.milestone)));
    if (!obs.denied && obs.evidence) evidence.add(obs.evidence);
    if (!obs.denied && obs.milestone) milestones.add(obs.milestone);
    stalls = progressed ? 0 : stalls+1;
    // Deterministic precedence; an already validated final result at the boundary can succeed.
    const reason: StopReason | undefined = obs.denied ? "permission_denied" :
      obs.validated ? "completed" : stalls >= noProgressLimit ? "no_progress" :
      i+1 >= maxIterations ? "max_iterations" : undefined;
    rows.push({...obs, turn:i+1, progressed, stalls, reason});
    if(reason) return {rows,reason,evidence:[...evidence],status:reason==="completed"?"completed":reason==="permission_denied"?"blocked":"incomplete"};
  }
  return {rows,reason:"fixture_exhausted" as const,evidence:[...evidence],status:"incomplete"};
}
