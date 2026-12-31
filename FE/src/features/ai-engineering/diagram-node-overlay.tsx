"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Popover } from "radix-ui";
import { X, ArrowRight, Info } from "lucide-react";
import styles from "./diagram-node-overlay.module.css";
import { ReadingRows } from "./technical-render";

export type NodeContract = { input:string; output:string; activation:string };

export type DiagramNode = {
  id: string;
  label: string;
  detail: string;
  contract?: NodeContract;
  x: number;
  y: number;
  width: number;
  height: number;
  incoming: {label:string;source:string}[];
  outgoing: {label:string;target:string;kind:string}[];
};

// Rectangles come from the actual exported Archify SVG (viewBox coordinates), not manually estimated positions.
export function DiagramNodeOverlay({nodes, width, height, portalContainer, mode = "canvas"}: {
  nodes: DiagramNode[]; width:number; height:number; portalContainer?:HTMLElement|null; mode?:"canvas"|"preview"|"list";
}) {
  const [active,setActive]=useState<string|null>(null);
  const activeRef=useRef<string|null>(null);
  const pinned=useRef(false);
  const restoreFocus=useRef(false);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const closeButton=useRef<HTMLButtonElement>(null);
  const prefix=useId();
  function cancelClose(){if(timer.current!==null)clearTimeout(timer.current);timer.current=null;}
  function setCurrent(id:string|null){activeRef.current=id;setActive(id);}
  function close(id?:string){if(id!==undefined&&activeRef.current!==id)return;cancelClose();pinned.current=false;setCurrent(null);}
  function hasHover(pointer:string){return pointer==="mouse" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;}
  function hover(id:string,pointer:string){if(!hasHover(pointer)||pinned.current)return;cancelClose();setCurrent(id);}
  function leave(pointer:string){
    if(!hasHover(pointer)||pinned.current)return;
    cancelClose();timer.current=setTimeout(()=>{if(!pinned.current)setCurrent(null);timer.current=null;},240);
  }
  useEffect(()=>{
    function reset(){if(timer.current!==null)clearTimeout(timer.current);timer.current=null;pinned.current=false;restoreFocus.current=false;activeRef.current=null;setActive(null);}
    window.addEventListener("ai-lesson-section-change",reset);
    window.addEventListener("hashchange",reset);
    window.addEventListener("popstate",reset);
    return()=>{if(timer.current!==null)clearTimeout(timer.current);window.removeEventListener("ai-lesson-section-change",reset);window.removeEventListener("hashchange",reset);window.removeEventListener("popstate",reset);};
  },[]);
  return <div className={mode==="list"?styles.nodeList:mode==="preview"?styles.previewOverlay:styles.overlay} role="group" aria-label={mode==="list"?"Danh sách node có giải thích":"Node tương tác"}>
    {nodes.map(node=>{
      const open=active===node.id;
      return <Popover.Root key={node.id} open={open} onOpenChange={next=>{if(!next&&open)close(node.id);}}>
        <Popover.Trigger asChild>
          <button type="button" aria-label={`Giải thích node ${node.label}`} data-diagram-node={node.id}
            className={mode==="list"?styles.listButton:styles.hotspot}
            style={mode==="list"?undefined:{left:`${node.x/width*100}%`,top:`${node.y/height*100}%`,width:`${node.width/width*100}%`,height:`${node.height/height*100}%`}}
            onPointerEnter={e=>hover(node.id,e.pointerType)} onPointerLeave={e=>leave(e.pointerType)}
            onClick={e=>{
              e.preventDefault();cancelClose();
              if(open&&pinned.current){close();return;}
              pinned.current=true;restoreFocus.current=true;setCurrent(node.id);
              if(open)closeButton.current?.focus({preventScroll:true});
            }}>
            {mode==="list"?<>{node.label}<Info size={15} aria-hidden/></>:<span className={styles.hotspotIcon} aria-hidden="true"><Info size={14}/></span>}
          </button>
        </Popover.Trigger>
        <Popover.Portal container={portalContainer ?? undefined}>
          <Popover.Content className={styles.popup} aria-labelledby={`${prefix}-${node.id}`} side="bottom" align="center" sideOffset={8} collisionPadding={12} collisionBoundary={portalContainer ?? undefined}
            onPointerEnter={e=>{if(hasHover(e.pointerType))cancelClose();}} onPointerLeave={e=>leave(e.pointerType)}
            onOpenAutoFocus={e=>{if(!pinned.current)e.preventDefault();}}
            onCloseAutoFocus={e=>{if(activeRef.current!==null&&activeRef.current!==node.id){e.preventDefault();return;}if(!restoreFocus.current)e.preventDefault();restoreFocus.current=false;}}
            onEscapeKeyDown={e=>{e.preventDefault();close(node.id);}}>
            <div className={styles.header}><div><span>Sơ đồ · giải thích node</span><h4 id={`${prefix}-${node.id}`}>{node.label}</h4></div><Popover.Close ref={closeButton} className={styles.close} aria-label="Đóng giải thích node"><X size={18} aria-hidden/></Popover.Close></div>
            <div className={styles.body} tabIndex={0} role="region" aria-label="Nội dung giải thích node">
              <div className={styles.contract} data-node-contract>
                <div><h5>Chức năng</h5><ReadingRows text={node.detail}/></div>
                {node.contract && <>
                  <div><h5>Đầu vào (Input)</h5><ReadingRows text={node.contract.input}/></div>
                  <div><h5>Đầu ra (Output)</h5><ReadingRows text={node.contract.output}/></div>
                  <div><h5>Điều kiện kích hoạt / xử lý</h5><ReadingRows text={node.contract.activation}/></div>
                </>}
              </div>
              {node.incoming.length>0&&<div className={styles.relations}><strong>Luồng vào · từ khối</strong><ul>{node.incoming.map((e,i)=><li key={i}><span>{e.source}</span><ArrowRight size={14} aria-hidden/><span>{e.label}</span></li>)}</ul></div>}
              {node.outgoing.length>0&&<div className={styles.relations}><strong>Luồng ra · nhánh tiếp theo</strong><ul>{node.outgoing.map((e,i)=><li key={i} data-kind={e.kind}><span>{e.label}</span><ArrowRight size={14} aria-hidden/><span>{e.target}</span></li>)}</ul></div>}
              {!node.outgoing.length&&<p className={styles.terminal}>Điểm kết thúc của nhánh này.</p>}
            </div>
            <Popover.Arrow className={styles.arrow}/>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>;
    })}
  </div>;
}
