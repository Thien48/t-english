import Image from "next/image";
import { ArrowDown, Maximize2 } from "lucide-react";
import diagrams from "./diagrams.json";
import specs from "./archify-specs.json";
import styles from "./guide.module.css";

export function ModuleDiagram({ id, expanded }: { id: keyof typeof diagrams; expanded: boolean }) {
  const diagram = diagrams[id], spec = specs[id];
  const label = (nodeId: string) => spec.nodes.find(node => node.id === nodeId)?.label ?? nodeId;
  const mainEdges = new Set(spec.mainPath.slice(1).map((node, i) => `${spec.mainPath[i]}:${node}`));
  const otherEdges = spec.edges.filter(edge => !mainEdges.has(`${edge.from}:${edge.to}`));
  return <details className={styles.diagram} open={expanded}>
    <summary><span><strong>Sơ đồ toàn module</strong><span className={styles.diagramCaption}>Archify · Luồng chính và nhánh lỗi</span></span><span className={styles.diagramBadge}>SVG</span></summary>
    <figure className={styles.figure}>
      <div className={styles.diagramScroll} tabIndex={0} role="region" aria-label="Sơ đồ toàn module">
        {(["light", "dark"] as const).map(theme => <a key={theme} className={theme === "light" ? styles.lightDiagram : styles.darkDiagram} href={`/ai-engineering/diagrams/${id}-${theme}.svg`} target="_blank" rel="noreferrer" aria-label={`Mở sơ đồ ${diagram.title} ở kích thước lớn`}>
          <Image src={`/ai-engineering/diagrams/${id}-${theme}.svg`} width={diagram.width} height={diagram.height} alt={diagram.alt} unoptimized loading="lazy" />
          <span className={styles.diagramOpen}><Maximize2 size={16} aria-hidden /> Mở sơ đồ Archify</span>
        </a>)}
      </div>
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
      <figcaption><span><strong>{diagram.title}.</strong> {diagram.alt}</span><span className={styles.zoomHint}><Maximize2 size={15} aria-hidden /> Chạm vào sơ đồ để xem kích thước lớn.</span></figcaption>
    </figure>
  </details>;
}
