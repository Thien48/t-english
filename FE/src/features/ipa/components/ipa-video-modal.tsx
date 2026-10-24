"use client";

import { useEffect, useRef } from "react";
import { ExternalLink, X } from "lucide-react";
import { ipaVideoBySymbol, type IpaLesson } from "../lab-catalog";

export function IpaVideoModal({ lesson, onClose }: { lesson: IpaLesson; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const video = ipaVideoBySymbol[lesson.symbol];

  useEffect(() => {
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return <div className="ipa-modal-backdrop" role="presentation">
    <section className="ipa-video-modal" role="dialog" aria-modal="true" aria-labelledby="ipa-video-title">
      <header><div><p className="eyebrow">VIDEO BÀI HỌC</p><h2 id="ipa-video-title">Luyện âm {lesson.symbol}</h2><p>Ví dụ: {lesson.examples.join(" · ")}</p></div><button ref={closeRef} type="button" onClick={onClose} aria-label="Đóng video"><X /></button></header>
      <div className="ipa-video-frame"><iframe src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0`} title={`${video.title} — ${video.source}`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div>
      <p className="ipa-video-source">Video riêng cho âm {lesson.symbol} · {video.source}</p>
      <a className="ipa-youtube-fallback" href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Mở trên YouTube <ExternalLink size={14} /></a>
    </section>
  </div>;
}
