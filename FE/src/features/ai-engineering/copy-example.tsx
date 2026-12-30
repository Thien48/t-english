"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import styles from "./guide.module.css";

export function CopyExample({ input, output }: { input: string; output: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(`Đầu vào:\n${input}\n\nKết quả mong đợi:\n${output}`);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }
  return <div className={styles.copyWrap}>
    <button type="button" className={styles.copyButton} onClick={copy}>{status === "copied" ? <Check size={17} aria-hidden /> : <Copy size={17} aria-hidden />}{status === "copied" ? "Đã sao chép" : "Sao chép ví dụ"}</button>
    <span className={styles.copyStatus} role="status">{status === "failed" ? "Không sao chép được. Bạn có thể chọn trực tiếp văn bản trong ví dụ." : status === "copied" ? "Đã sao chép đầu vào và kết quả." : ""}</span>
  </div>;
}
