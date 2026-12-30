import { ArrowDown, ArrowRight, CircleAlert, Layers3, RotateCcw, ExternalLink } from "lucide-react";
import styles from "./topic-diagram.module.css";
import { DiagramViewer } from "./diagram-viewer";
import { DiagramStopNotes } from "./concept-glossary";
import agentDiagrams from "./agent-topic-diagrams.json";
import topicArchify from "./topic-archify-diagrams.json";
import hotspotData from "./diagram-hotspots.json";
import type { DiagramNode } from "./diagram-node-overlay";
import { TechnicalText, TechnicalParagraphs } from "./technical-text";
const hotspots: Record<string,DiagramNode[]> = hotspotData;
const allTopics: Record<string,{assetId:string;title:string;alt:string;width:number;height:number}> = topicArchify;

export type DiagramData = {
  code: string;
  title: string;
  caption: string;
  stages: { label: string; mode: string; nodes: { title: string; detail: string }[] }[];
  branch: string;
};

const budgetBefore = [
  { label: "Chỉ dẫn", count: 1000, kind: "fixed" },
  { label: "Lịch sử cũ", count: 5000, kind: "old" },
  { label: "Lượt gần đây", count: 1000, kind: "recent" },
  { label: "Dự trữ output", count: 1000, kind: "reserve" },
];
const budgetAfter = [
  { label: "Chỉ dẫn", count: 1000, kind: "fixed" },
  { label: "Summary", count: 1000, kind: "summary" },
  { label: "Lượt gần đây", count: 1000, kind: "recent" },
  { label: "Evidence truy hồi", count: 1000, kind: "evidence" },
  { label: "Còn trống", count: 3000, kind: "free" },
  { label: "Dự trữ output", count: 1000, kind: "reserve" },
];

function BudgetBar({ title, parts }: { title: string; parts: typeof budgetBefore }) {
  return <div className={styles.budgetCard}>
    <div className={styles.budgetHeading}><strong>{title}</strong><span>8.000 token</span></div>
    <div className={styles.budgetBar} aria-hidden="true">
      {parts.map(part => <span key={part.label} data-kind={part.kind} style={{ flexGrow: part.count }} />)}
    </div>
    <ul className={styles.budgetLegend}>{parts.map(part => <li key={part.label}><span className={styles.swatch} data-kind={part.kind} aria-hidden="true" /><span>{part.label}</span><strong>{part.count.toLocaleString("vi-VN")}</strong></li>)}</ul>
  </div>;
}

function CompactionVisual() {
  return <section className={styles.compact} aria-labelledby="compact-illustration">
    <h4 id="compact-illustration">Ví dụ trực quan: trước và sau compact</h4>
    <p>Ngân sách chung 8.000 token dưới đây là giả định để học; con số thật và cách tính phụ thuộc model/provider.</p>
    <div className={styles.budgetPair}>
      <BudgetBar title="Trước compact" parts={budgetBefore} />
      <BudgetBar title="Sau compact + truy hồi" parts={budgetAfter} />
    </div>
    <div className={styles.compactFlow}>
      <div className={styles.compareCard}><span className={styles.eyebrow}>Lịch sử gốc / tài liệu</span><strong>Hàng chính hãng được bảo hành 12 tháng.</strong><p>Hàng xách tay không áp dụng.</p></div>
      <div className={styles.compareArrow}><ArrowRight className={styles.arrowHorizontal} aria-hidden="true" size={20}/><ArrowDown className={styles.arrowVertical} aria-hidden="true" size={20}/><span>Rút gọn</span></div>
      <div className={styles.compareCard}><span className={styles.eyebrow}>Summary có thể bị thiếu</span><strong>Được bảo hành 12 tháng.</strong><div className={styles.missing}><CircleAlert size={16} aria-hidden="true" /><span>Mất điều kiện “hàng chính hãng”; mất ngoại lệ “hàng xách tay”.</span></div></div>
    </div>
    <div className={styles.recovery}><RotateCcw aria-hidden="true" size={20}/><div><strong>Khôi phục chi tiết từ nguồn gốc</strong><p>Context manager lấy đúng đoạn chính sách được phép đọc, kèm version/ID, rồi đưa vào context mới. Nếu không tìm được thì hỏi lại hoặc báo chưa đủ dữ liệu. Không xem summary là nguồn sự thật.</p></div></div>
    <p>Minh họa compact bằng bản tóm tắt do ứng dụng tự tạo. Một số API managed compaction trả về trạng thái nén dạng opaque, không phải một summary người dùng đọc được; dù vậy vẫn nên lưu state, điều kiện quan trọng và evidence gốc ở ngoài context.</p>
  </section>;
}

function getTopicVisual(data: DiagramData, moduleId: string, topic: number) {
  const agent = moduleId === "G4" ? agentDiagrams[data.code as keyof typeof agentDiagrams] : undefined;
  return agent ? {...agent,assetId:data.code} : allTopics[`${moduleId}/${topic}`];
}

// Reuse the exact same Archify asset and hotspot metadata as the detailed
// operation panel. The theory view deliberately omits the long trace and gates.
export function TheoryDiagramPreview({ data, moduleId, topic }: { data: DiagramData; moduleId: string; topic: number }) {
  const archify = getTopicVisual(data,moduleId,topic);
  const textProps = {moduleId,topic};
  return <figure className={styles.theoryDiagram} data-theory-diagram={`${moduleId}/${topic}`}>
    <figcaption className={styles.heading}>
      <div className={styles.kicker}><Layers3 size={17} aria-hidden /><span>Archify · Hình dung cơ chế</span></div>
      <strong>{data.title}</strong>
      <TechnicalParagraphs text={data.caption} {...textProps}/>
    </figcaption>
    <div className={styles.archifyCanvas}><DiagramViewer id={archify.assetId} diagram={archify} topic nodes={hotspots[archify.assetId]} regionLabel="Sơ đồ Archify trong lý thuyết" /></div>
  </figure>;
}

export function TopicDiagram({ data, moduleId, topic }: { data: DiagramData; moduleId: string; topic: number }) {
  const internal = moduleId === "00" && topic === 1;
  const compaction = moduleId === "00" && topic === 2;
  const archify = getTopicVisual(data,moduleId,topic);
  const textProps = {moduleId,topic};
  const isLoop = data.code === "F01" || data.code === "A01" || data.code === "H01" || data.code === "S06" || data.code === "O03";
  return <figure className={styles.diagram} aria-labelledby="topic-diagram-title">
    <figcaption className={styles.heading}>
      <div className={styles.kicker}><Layers3 size={18} aria-hidden="true" /><span>Archify · Sơ đồ chi tiết · {data.code}</span></div>
      <h4 id="topic-diagram-title">{data.title}</h4>
      <TechnicalParagraphs text={data.caption} {...textProps}/>
    </figcaption>
    <div className={styles.archifyCanvas}><DiagramViewer id={archify.assetId} diagram={archify} topic nodes={hotspots[archify.assetId]} /></div>
    <details className={styles.readingFlow}>
      <summary>Đọc luồng vận hành bằng văn bản</summary>
      <ol aria-label="Luồng vận hành của chủ đề">
        {data.stages.map(stage => <li key={stage.label}><strong>{stage.label}</strong><ul>{stage.nodes.map((node,i) => <li key={node.title+i}><strong>{node.title}:</strong><TechnicalParagraphs text={node.detail} {...textProps}/></li>)}</ul></li>)}
      </ol>
    </details>
    {compaction && <CompactionVisual />}
    {moduleId === "G3" && topic === 4 && <div className={styles.branch} data-mcp-compatibility-note><div className={styles.branchIcon}><CircleAlert size={20} aria-hidden /></div><div><strong>Deprecated · không áp dụng mới</strong><p><TechnicalText text="Roots, Sampling và Logging là ghi chú tương thích phiên bản, không phải bước trong luồng MRTR. Chúng chưa bị removed ở MCP 2026-07-28." {...textProps}/></p><ul>{data.stages[4].nodes.map(node=><li key={node.title}><strong>{node.title}:</strong><TechnicalParagraphs text={node.detail} {...textProps}/></li>)}</ul></div></div>}
    {(data.code === "A01" || data.code === "H01") && <DiagramStopNotes harness={data.code === "H01"} />}
    <div className={styles.branch}><div className={styles.branchIcon}>{isLoop ? <RotateCcw size={20} aria-hidden="true"/> : <CircleAlert size={20} aria-hidden="true"/>}</div><div><strong>{isLoop ? "Vòng lặp / điều kiện dừng" : "Nhánh lỗi hoặc điều kiện quan trọng"}</strong><TechnicalParagraphs text={data.branch} {...textProps}/></div></div>
    {internal && <p className={styles.source}><a href="https://huggingface.co/learn/llm-course/chapter1/5" target="_blank" rel="noreferrer">Hugging Face · Decoder-only Transformer <ExternalLink size={14} aria-hidden="true" /></a></p>}
    {compaction && <div className={styles.source}><a href="https://developers.openai.com/api/docs/guides/compaction" target="_blank" rel="noreferrer">OpenAI · Compaction <ExternalLink size={14} aria-hidden="true" /></a><a href="https://www.anthropic.com/research/effective-context-engineering-for-ai-agents" target="_blank" rel="noreferrer">Anthropic · Context engineering <ExternalLink size={14} aria-hidden="true" /></a></div>}
  </figure>;
}
