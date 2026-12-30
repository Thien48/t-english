"use client";

import Image from "next/image";
import { Maximize2, Minus, Plus, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import styles from "./guide.module.css";
import { DiagramNodeOverlay, type DiagramNode } from "./diagram-node-overlay";

type Diagram = { title: string; alt: string; width: number; height: number };
const MIN_ZOOM = 15;
const MAX_ZOOM = 250;

export function DiagramViewer({ id, diagram, topic = false, nodes = [], regionLabel }: { id: string; diagram: Diagram; topic?: boolean; nodes?: DiagramNode[]; regionLabel?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const hintId = useId();
  const [open, setOpen] = useState(false);
  const [portalContainer,setPortalContainer]=useState<HTMLDialogElement|null>(null);
  const [zoom, setZoom] = useState(100);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  function show(event: MouseEvent<HTMLButtonElement>, selectedTheme: "light" | "dark") {
    trigger.current = event.currentTarget;
    setTheme(selectedTheme);
    setZoom(100);
    setPortalContainer(dialog.current);
    setOpen(true);
    dialog.current?.showModal();
    if (viewport.current) {
      viewport.current.scrollLeft = 0;
      viewport.current.scrollTop = 0;
    }
    closeButton.current?.focus();
  }
  function close() {
    dialog.current?.close();
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  function changeZoom(next: number) {
    const bounded = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, next));
    setZoom(bounded);
  }
  function fit() {
    const available = viewport.current ? viewport.current.clientWidth - 24 : diagram.width;
    changeZoom(Math.floor(available / diagram.width * 100));
    if (viewport.current) {
      viewport.current.scrollLeft = 0;
      viewport.current.scrollTop = 0;
    }
  }

  const hasNodes = nodes.length > 0;
  const canInspect = hasNodes && nodes.every(node=>node.width * zoom / 100 >= 44 && node.height * zoom / 100 >= 44);
  return <>
    <div className={styles.diagramScroll} role="region" aria-label={regionLabel ?? (topic ? "Sơ đồ Archify chủ đề" : "Sơ đồ toàn module")}>
      {(["light", "dark"] as const).map(selectedTheme => <div key={selectedTheme} className={selectedTheme === "light" ? styles.lightDiagram : styles.darkDiagram}>
        <div className={styles.diagramPreviewFrame}>
          <button type="button" className={styles.diagramPreviewButton} onClick={event => show(event, selectedTheme)} aria-label={`Mở sơ đồ ${diagram.title} ở kích thước lớn`}>
            <Image src={`/ai-engineering/diagrams/${id}-${selectedTheme}.svg`} width={diagram.width} height={diagram.height} alt={diagram.alt} unoptimized loading="lazy" />
            <span className={styles.diagramOpen}><Maximize2 size={16} aria-hidden /> Mở sơ đồ Archify</span>
          </button>
          {hasNodes && <div className={styles.diagramPreviewNodes}><DiagramNodeOverlay nodes={nodes} width={diagram.width} height={diagram.height} mode="preview" /></div>}
        </div>
      </div>)}
      {hasNodes && <p className={styles.diagramInspectionHint}>Rê chuột vào node để đọc giải thích. Trên điện thoại, mở sơ đồ rồi chạm vào node.</p>}
    </div>
    <dialog ref={dialog} className={styles.diagramViewer} aria-labelledby={titleId} aria-describedby={hintId} onCancel={event => { event.preventDefault(); close(); }} onClose={() => setOpen(false)}>
      <div className={styles.viewerHeader}><div><span className={styles.viewerKicker}>{topic ? "ARCHIFY · SƠ ĐỒ CHỦ ĐỀ" : "ARCHIFY · SƠ ĐỒ MODULE"}</span><h3 id={titleId}>{diagram.title}</h3></div><button type="button" ref={closeButton} className={styles.viewerClose} onClick={close} aria-label="Đóng sơ đồ"><X size={22} aria-hidden /></button></div>
      <div className={styles.viewerToolbar} aria-label="Điều khiển phóng to">
        <div className={styles.zoomGroup}>
          <button type="button" aria-label="Thu nhỏ" disabled={zoom <= MIN_ZOOM} onClick={() => changeZoom(zoom - 25)}><Minus size={19} aria-hidden /></button>
          <output className={styles.zoomValue} aria-label="Mức phóng to">{zoom}%</output>
          <button type="button" aria-label="Phóng to" disabled={zoom >= MAX_ZOOM} onClick={() => changeZoom(zoom + 25)}><Plus size={19} aria-hidden /></button>
        </div>
        <button className={styles.fitButton} type="button" onClick={fit}>Vừa màn hình</button>
        <button className={styles.fitButton} type="button" onClick={() => changeZoom(100)}>100%</button>
      </div>
      <p className={styles.viewerHint} id={hintId}>Vuốt ngang hoặc dọc để di chuyển. Dùng + / − để phóng to chữ. {hasNodes && "Rê, chạm hoặc dùng bàn phím để mở giải thích từng node."}</p>
      <div ref={viewport} className={styles.viewerViewport} tabIndex={0} role="region" aria-label="Sơ đồ phóng to có thể cuộn">
        {open && <div className={styles.viewerCanvas} style={{ width: diagram.width * zoom / 100 }}>
          <Image src={`/ai-engineering/diagrams/${id}-${theme}.svg`} width={diagram.width} height={diagram.height} alt={diagram.alt} unoptimized style={{ width: "100%", height: "auto" }} />
          {canInspect && <DiagramNodeOverlay key={`canvas-${zoom}`} nodes={nodes} width={diagram.width} height={diagram.height} portalContainer={portalContainer} />}
        </div>}
      </div>
      <div className={styles.viewerFooter}>
        {hasNodes && open && <details className={styles.viewerNodeDetails} open={!canInspect || undefined}><summary>Giải thích từng node {canInspect ? "" : "· phóng to để chạm trực tiếp"}</summary><DiagramNodeOverlay nodes={nodes} width={diagram.width} height={diagram.height} mode="list" portalContainer={portalContainer} /></details>}
        <details className={styles.viewerNodeDetails}><summary>Đọc luồng xử lý bằng chữ</summary><p>{diagram.alt}</p></details>
        <button type="button" className={styles.viewerBack} onClick={close}>Quay lại bài học</button>
      </div>
    </dialog>
  </>;
}
