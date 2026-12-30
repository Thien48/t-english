"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Popover } from "radix-ui";
import { CircleHelp, ExternalLink, X } from "lucide-react";
import styles from "./concept-note.module.css";
import { splitReadingPassage } from "./reading-passage";
import { polishRenderedRows } from "./reading-style";

// Hover is a preview; activate with a click, tap or keyboard to keep the note open.
export type Concept = {
  term: string;
  definition: string;
  mechanism: string;
  example: string;
  source: { title: string; url: string };
};
function ConceptPopover({ label, heading, eyebrow, name, children, chip = false, codeStyle = false }: {
  label: string; heading: string; eyebrow: string; name: string; children: ReactNode; chip?: boolean; codeStyle?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const pinned = useRef(false);
  const restoreFocus = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const content = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  function cancelClose() {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }

  function changeOpen(next: boolean) {
    cancelClose();
    if (!next) pinned.current = false;
    setOpen(next);
  }

  function preview(pointerType: string) {
    if (pointerType !== "mouse") return;
    cancelClose();
    setOpen(true);
  }

  function leave(pointerType: string) {
    if (pointerType !== "mouse" || pinned.current) return;
    cancelClose();
    timer.current = setTimeout(() => {
      if (!pinned.current && !content.current?.contains(document.activeElement)) setOpen(false);
      timer.current = null;
    }, 240);
  }

  useEffect(() => {
    function closeOnNavigation() {
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = null;
      pinned.current = false;
      restoreFocus.current = false;
      setOpen(false);
    }
    window.addEventListener("popstate", closeOnNavigation);
    window.addEventListener("hashchange", closeOnNavigation);
    window.addEventListener("ai-lesson-section-change", closeOnNavigation);
    return () => {
      if (timer.current !== null) clearTimeout(timer.current);
      window.removeEventListener("popstate", closeOnNavigation);
      window.removeEventListener("hashchange", closeOnNavigation);
      window.removeEventListener("ai-lesson-section-change", closeOnNavigation);
    };
  }, []);

  return <Popover.Root open={open} onOpenChange={changeOpen}>
    <Popover.Trigger asChild>
      <button type="button" className={chip ? styles.chip : `${styles.trigger}${codeStyle ? " " + styles.codeTrigger : ""}`}
        data-inline-term={chip ? undefined : name}
        onPointerEnter={event => preview(event.pointerType)}
        onPointerLeave={event => leave(event.pointerType)}
        onClick={event => {
          event.preventDefault(); // manage pinned state without toggling off a hover preview
          cancelClose();
          if (pinned.current) { changeOpen(false); return; }
          pinned.current = true;
          restoreFocus.current = true;
          setOpen(true);
          if (open) closeButton.current?.focus();
        }}>
        {codeStyle ? <code>{label}</code> : label}{!codeStyle && <CircleHelp size={15} aria-hidden="true" />}
      </button>
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Content ref={content} className={styles.note} align="start" sideOffset={8} collisionPadding={12}
        aria-labelledby={titleId}
        onPointerEnter={event => { if (event.pointerType === "mouse") cancelClose(); }}
        onPointerLeave={event => leave(event.pointerType)}
        onFocusCapture={() => { restoreFocus.current = true; }}
        onOpenAutoFocus={event => { if (!pinned.current) event.preventDefault(); }}
        onCloseAutoFocus={event => {
          if (!restoreFocus.current) event.preventDefault();
          restoreFocus.current = false;
        }}>
        <div className={styles.header}>
          <div><span className={styles.eyebrow}>{eyebrow}</span><h4 id={titleId}>{heading}</h4></div>
          <Popover.Close ref={closeButton} className={styles.close} aria-label={`Đóng giải thích ${name}`}><X size={19} aria-hidden="true" /></Popover.Close>
        </div>
        <div className={styles.body} role="region" aria-label={`Nội dung giải thích ${name}`} tabIndex={0}>
          {children}
        </div>
        <Popover.Arrow className={styles.arrow} />
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>;
}

export function AttentionNote({ label }: { label: string }) {
  return <ConceptPopover label={label} heading="Attention ≠ kiểm chứng sự thật" eyebrow="Hiểu bản chất · LLM" name="Attention">
          <p><strong>Attention làm gì?</strong> Trong LLM sinh tự hồi quy, mỗi vị trí kết hợp thông tin từ các token được phép nhìn thấy (gồm chính nó và các token trước đó). Các lớp Transformer tạo biểu diễn theo ngữ cảnh, rồi lớp đầu ra tính điểm cho token tiếp theo.</p>
          <div className={styles.formula}><code>P(tokenₜ | token₀…ₜ₋₁)</code><span>Xác suất của token tiếp theo khi biết chuỗi token trước đó.</span></div>
          <p><strong>Thử với bank:</strong> “I parked my car near the bank across from the bank.” Hai bank chưa đủ ngữ cảnh để phân biệt. “The bank was busy, so I waited on the bank.” Bank đầu gợi ngân hàng, bank sau gợi bờ sông, nhưng chưa chắc chắn. Xem phân tích từng vị trí ngay trong bài Lý thuyết.</p>
          <p><strong>Vì sao vẫn sai?</strong> Phân phối này đo mức phù hợp với ngữ cảnh theo mô hình, không phải xác suất một phát biểu đúng ngoài đời. Attention cũng không tự truy vấn nguồn xác thực.</p>
          <div className={styles.example}>
            <strong>Ví dụ giả định · không phải kết quả đo model</strong>
            <p>“Thủ đô của Úc là…” Nếu mô hình sinh Sydney, câu có thể rất tự nhiên nhưng sai: thủ đô là Canberra. Ngữ cảnh sai hoặc gây nhiễu cũng có thể làm model chọn đáp án sai.</p>
          </div>
          <p><strong>Ứng dụng:</strong> hệ thống tra cứu nghiệp vụ nên lấy nguồn tin đáng tin, kiểm tra bằng chứng và báo thiếu dữ liệu thay vì chỉ tin độ tự tin của mô hình.</p>
          <div className={styles.sources}>
            <a href="https://huggingface.co/learn/llm-course/chapter1/5" target="_blank" rel="noreferrer">Hugging Face · Causal language modeling <ExternalLink size={13} aria-hidden="true" /></a>
            <a href="https://arxiv.org/abs/1706.03762" target="_blank" rel="noreferrer">Paper · Attention Is All You Need <ExternalLink size={13} aria-hidden="true" /></a>
          </div>
  </ConceptPopover>;
}

function ConceptReading({ text }: { text: string }) {
  const rows = polishRenderedRows(splitReadingPassage(text));
  return rows.length > 1 ? <ul className={styles.noteList} data-concept-reading>{rows.map((row, i) => <li key={i}>{row}</li>)}</ul> : <p>{rows[0] ?? text}</p>;
}

export function GlossaryNote({ concept, chip = true, label = concept.term, codeStyle = false }: { concept: Concept; chip?: boolean; label?: string; codeStyle?: boolean }) {
  return <ConceptPopover label={label} heading={concept.term} name={concept.term} eyebrow="Hiểu bản chất · Thuật ngữ" chip={chip} codeStyle={codeStyle}>
    <div><strong>Là gì?</strong><ConceptReading text={concept.definition}/></div>
    <div><strong>Cách vận hành:</strong><ConceptReading text={concept.mechanism}/></div>
    <div className={styles.example}><strong>Ví dụ minh họa</strong><ConceptReading text={concept.example}/></div>
    <div className={styles.sources}><a href={concept.source.url} target="_blank" rel="noreferrer">{concept.source.title} <ExternalLink size={13} aria-hidden="true" /></a></div>
  </ConceptPopover>;
}
