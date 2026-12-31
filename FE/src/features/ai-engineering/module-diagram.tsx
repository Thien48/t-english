import { ArrowDown, Maximize2 } from "lucide-react";
import { withNodeContracts } from "./node-contracts";
import { DiagramViewer } from "./diagram-viewer";
import diagrams from "./diagrams.json";
import specs from "./archify-specs.json";
import styles from "./guide.module.css";
import hotspotData from "./diagram-hotspots.json";
import type { DiagramNode } from "./diagram-node-overlay";
const hotspots: Record<string,DiagramNode[]> = hotspotData;

export function ModuleDiagram({ id, expanded }: { id: keyof typeof diagrams; expanded: boolean }) {
  const diagram = diagrams[id], spec = specs[id];
  const label = (nodeId: string) => spec.nodes.find(node => node.id === nodeId)?.label ?? nodeId;
  const mainEdges = new Set(spec.mainPath.slice(1).map((node, i) => `${spec.mainPath[i]}:${node}`));
  const otherEdges = spec.edges.filter(edge => !mainEdges.has(`${edge.from}:${edge.to}`));
  return <details className={styles.diagram} open={expanded}>
    <summary><span><strong>Sơ đồ toàn module</strong><span className={styles.diagramCaption}>Archify · Luồng chính và nhánh lỗi</span></span><span className={styles.diagramBadge}>SVG</span></summary>
    <figure className={styles.figure}>
      <DiagramViewer key={id} id={id} diagram={diagram} nodes={withNodeContracts(id,hotspots[id])} />
      <div className={styles.mobileGraph} aria-label="Luồng đọc trên điện thoại">
        <ol className={styles.graphPath}>
          {spec.mainPath.map((nodeId, i) => {
            const node = spec.nodes.find(n => n.id === nodeId);
            const edge = i > 0 ? spec.edges.find(e => e.from === spec.mainPath[i-1] && e.to === nodeId) : null;
            return <li key={nodeId}>{edge && <div className={styles.graphArrow}><ArrowDown size={17} aria-hidden />{edge.label}</div>}<div className={styles.graphNode}><span className={styles.graphNumber}>{i+1}</span><div><strong>{node?.label}</strong><span>{node?.sublabel}</span></div></div></li>;
          })}
        </ol>
        {otherEdges.length > 0 && <div className={styles.graphBranches}><strong>Nhánh bổ sung</strong><ul>{otherEdges.map(edge => <li key={edge.id}><b>{label(edge.from)} → {label(edge.to)}</b><span>{edge.label}</span></li>)}</ul></div>}
      </div>
      <figcaption><span><strong>{diagram.title}.</strong> {diagram.alt}</span><span className={styles.zoomHint}><Maximize2 size={15} aria-hidden /> Chạm vào sơ đồ để phóng to ngay trong bài học.</span></figcaption>
    </figure>
  </details>;
}
