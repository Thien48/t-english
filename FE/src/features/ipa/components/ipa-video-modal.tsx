"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, X } from "lucide-react";
import { ipaVideos, type IpaLesson } from "../lab-catalog";

export function IpaVideoModal({ lesson, onClose }: { lesson: IpaLesson; onClose: () => void }) {
  const [selectedId, setSelectedId] = useState(ipaVideos[0].id);
  const closeRef = useRef<HTMLButtonElement>(null);
  const selected = ipaVideos.find(video => video.id === selectedId) ?? ipaVideos[0];

  useEffect(() => {
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return <div className="ipa-modal-backdrop" role="presentation">
    <section className="ipa-video-modal" role="dialog" aria-modal="true" aria-labelledby="ipa-video-title">
      <header><div><p className="eyebrow">VIDEO BÀI HỌC</p><h2 id="ipa-video-title">Luyện âm {lesson.symbol}</h2><p>Ví dụ: {lesson.examples.join(" · ")}</p></div><button ref={closeRef} type="button" onClick={onClose} aria-label="Đóng video"><X /></button></header>
      <div className="ipa-video-frame"><iframe key={selected.id} src={`https://www.youtube-nocookie.com/embed/${selected.id}?rel=0`} title={selected.title} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div>
      <div className="ipa-video-picker" role="radiogroup" aria-label="Chọn video bài học">{ipaVideos.map(video => <button key={video.id} type="button" role="radio" aria-checked={video.id === selected.id} className={video.id === selected.id ? "active" : ""} onClick={() => setSelectedId(video.id)}><strong>{video.title}</strong><span>{video.source}</span></button>)}</div>
      <a className="ipa-youtube-fallback" href={`https://www.youtube.com/watch?v=${selected.id}`} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Mở trên YouTube <ExternalLink size={14} /></a>
    </section>
  </div>;
}
