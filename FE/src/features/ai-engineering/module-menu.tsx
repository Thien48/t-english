"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Check, ChevronDown, List } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { guideHref } from "./routes";
import styles from "./guide.module.css";

type ModuleEntry={id:string;title:string;count:number;group:string};
export const openModuleMenuEvent="ai-open-module-menu";

export function ModuleMenu({modules,currentModule,currentTopic}:{modules:readonly ModuleEntry[];currentModule?:string;currentTopic?:number}){
 const [open,setOpen]=useState(!currentModule);
 const menu=useRef<HTMLElement>(null);
 const toggle=useRef<HTMLButtonElement>(null);
 const active=modules.find(module=>module.id===currentModule);
 useEffect(()=>{
   function reveal(){
     setOpen(true);
     requestAnimationFrame(()=>{
       menu.current?.scrollIntoView({block:"start",behavior:"instant"});
       menu.current?.querySelector<HTMLAnchorElement>('a[aria-current="page"]')?.focus({preventScroll:true});
     });
   }
   window.addEventListener(openModuleMenuEvent,reveal);
   return()=>window.removeEventListener(openModuleMenuEvent,reveal);
 },[]);
 return <aside className={styles.moduleRail} aria-label="Điều hướng module">
   <nav ref={menu} className={styles.moduleMenu} aria-label="Mục lục module" onKeyDown={event=>{if(event.key==="Escape"&&open){setOpen(false);toggle.current?.focus({preventScroll:true});}}}>
     <div className={styles.moduleMenuHeading}><BookOpen size={19} aria-hidden/><div><strong>Mục lục module</strong><small>{modules.length} module · AIM</small></div></div>
     <button ref={toggle} type="button" className={styles.moduleMenuToggle} aria-label="Chọn module" aria-expanded={open} aria-controls="ai-module-menu-list" onClick={()=>setOpen(value=>!value)}>
       <List size={20} aria-hidden/><span><strong>{active?active.id+" · "+active.title:"Mục lục module"}</strong><small>{active?"Chọn module khác":modules.length+" module · chọn bài học"}</small></span><ChevronDown size={19} aria-hidden/>
     </button>
     <div className={styles.moduleMenuList} id="ai-module-menu-list" data-open={open}>
       <Link href={guideHref()} className={styles.overviewMenuLink} aria-current={currentModule===undefined?"page":undefined} onClick={()=>setOpen(false)}><BookOpen size={17} aria-hidden/><span>Tổng quan cẩm nang</span></Link>
       <ol className={styles.moduleMenuRows}>
        {modules.map(module=>{
          const isActive=module.id===currentModule;
          return <li key={module.id}><Link data-module-link={module.id} href={guideHref(module.id,isActive?currentTopic:1)} aria-current={isActive?"page":undefined} aria-label={module.id+" "+module.title} onClick={()=>setOpen(false)}>
            <span className={styles.moduleMenuCode}>{module.id}</span>
            <span className={styles.moduleMenuTitle}><strong>{module.title}</strong><small>{module.count} chủ đề</small></span>
            {isActive?<Check size={16} aria-hidden/>:<ArrowRight size={15} aria-hidden/>}
          </Link></li>;
        })}
       </ol>
     </div>
   </nav>
 </aside>;
}
