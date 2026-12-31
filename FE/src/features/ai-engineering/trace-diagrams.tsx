"use client";

import { useState } from "react";
import { DiagramViewer } from "./diagram-viewer";
import type { DiagramNode } from "./diagram-node-overlay";
import styles from "./topic-diagram.module.css";

type TraceDiagram={id:string; title:string;alt:string;width:number;height:number;nodes:DiagramNode[]};

// Different phases share the same baseline trace ID, not duplicate diagrams.
// Only mount the selected viewer so its zoom, node dialog and focus stay coherent.
export function TraceDiagrams({run,regression}:{run:TraceDiagram;regression:TraceDiagram}){
  const [phase,setPhase]=useState<"run"|"regression">("run");
  const active=phase==="run"?run:regression;
  return <section className={styles.traceDiagrams} data-trace-phase={phase} aria-label="Trace và kiểm chứng bản sửa">
    <div className={styles.traceTabs} role="group" aria-label="Chọn sơ đồ trace">
      <button type="button" aria-pressed={phase==="run"} onClick={()=>setPhase("run")}>01 · Ghi trace của run</button>
      <button type="button" aria-pressed={phase==="regression"} onClick={()=>setPhase("regression")}>02 · Kiểm chứng bản sửa</button>
    </div>
    <p className={styles.traceConnection} aria-live="polite">{phase==="run"?"Đầu ra: Original trace ID cùng outcome. Chọn sơ đồ 02 để theo dõi ID này vào vòng regression.":"Đầu vào: Original trace ID đã lọc và fixture cùng tiêu chí. Evaluator đọc trace cũ/mới, không mặc định gửi trace cho model."}</p>
    <div className={styles.archifyCanvas}><DiagramViewer key={active.id} id={active.id} diagram={active} topic nodes={active.nodes}/></div>
  </section>
}
