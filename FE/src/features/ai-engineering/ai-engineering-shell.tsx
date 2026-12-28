"use client";

import Link from "next/link";
import { BrainCircuit, LayoutGrid } from "lucide-react";
import { useEffect, useRef } from "react";
import { AppSelect } from "@/components/app-select";
import { ThemeToggle } from "@/components/preferences";
import { textSizes, useTextSize, type TextSize } from "@/components/text-size-provider";
import { aiEngineeringPath } from "./routes";
import styles from "./ai-engineering-shell.module.css";

export function AiEngineeringShell({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const { textSize, setTextSize } = useTextSize();
  useEffect(() => {
    const app = root.current, bar = header.current;
    if (!app || !bar) return;
    const measure = () => app.style.setProperty("--learning-header-height", `${bar.getBoundingClientRect().height}px`);
    measure();
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    observer?.observe(bar);
    return () => observer?.disconnect();
  }, []);

  return <div ref={root} className={styles.shell} lang="vi" data-ai-engineering-shell>
    <a className="skip-link" href="#ai-main">Đến nội dung chính</a>
    <header ref={header} className={styles.header}>
      <div className={styles.headerInner}>
        <Link href={aiEngineeringPath} className={styles.brand} aria-label="AI Engineering · Trang cẩm nang">
          <span className={styles.mark}><BrainCircuit size={23} aria-hidden="true" /></span>
          <span className={styles.brandText}><strong>AI Engineering</strong><small>Cẩm nang thực chiến</small></span>
        </Link>
        <nav className={styles.actions} aria-label="Điều hướng và tùy chọn cẩm nang">
          <Link href="/" className={styles.courseLink} aria-label="Đổi khóa học" title="Đổi khóa học"><LayoutGrid size={19} aria-hidden="true" /><span>Đổi khóa học</span></Link>
          <AppSelect className={styles.size} aria-label="Cỡ chữ" value={textSize} onValueChange={value => setTextSize(value as TextSize)}>
            {textSizes.map(size => <option key={size} value={size}>{size}</option>)}
          </AppSelect>
          <ThemeToggle className={styles.iconButton} />
        </nav>
      </div>
    </header>
    <main id="ai-main" tabIndex={-1} className={styles.main}>{children}</main>
  </div>;
}
