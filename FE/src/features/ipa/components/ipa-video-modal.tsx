"use client";

import { useIpaText } from "@/i18n/use-ipa-text";
import { useLocale } from "@/i18n/locale-provider";

import { useState } from "react";
import { ExternalLink, RotateCcw } from "lucide-react";
import { ipaVideoBySymbol, type IpaLesson } from "../lab-catalog";
import { IpaModal } from "./ipa-modal";
import styles from "./ipa-media.module.css";

export function IpaVideoModal({ lesson, onClose }: { lesson: IpaLesson; onClose: () => void }) {
  const text = useIpaText();
  return <IpaModal closeOnBackdrop title={text("Luyện âm {sound}", { sound: lesson.symbol })} eyebrow={text("VIDEO BÀI HỌC")} description={lesson.examples.join(" · ")} closeLabel={text("Đóng video")} onClose={onClose}>
    <IpaVideoPlayer lesson={lesson} />
  </IpaModal>;
}

export function IpaVideoPlayer({ lesson }: { lesson: IpaLesson }) {
  const text = useIpaText();
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const video = ipaVideoBySymbol[lesson.symbol];
  // Captions start on in the learner's interface language (Vietnamese by default); YouTube auto-translates when the
  // video has no track in that language. hl also localizes the player menus.
  const { locale } = useLocale();
  const captions = `&cc_load_policy=1&cc_lang_pref=${locale}&hl=${locale}`;
  return <>
    <div className={`${styles.frame} ipa-video-frame`}>
      <iframe key={attempt} className={styles.player} width={640} height={360}
        src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0&playsinline=1&autoplay=0${captions}`}
        title={`${video.title} — ${video.source}`} loading="eager" referrerPolicy="strict-origin-when-cross-origin"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen
        onLoad={() => setLoaded(true)} onError={() => { setFailed(true); setLoaded(true); }} />
    </div>
    {!loaded && <p className={styles.status} role="status">{text("Đang tải trình phát video…")}</p>}
    {failed && <p className={styles.status} role="alert">{text("Chưa tải được trình phát. Thử tải lại hoặc mở video trên YouTube.")}</p>}
    <p className={styles.hint}>{text("Chạm nút phát trong video để bắt đầu. Nếu trình duyệt chặn video nhúng, bạn có thể mở trực tiếp trên YouTube.")}</p>
    <p className={styles.source}>{text("Video riêng cho âm {sound}", { sound: lesson.symbol })} · {video.source}</p>
    <div className={styles.actions}>
      <button type="button" onClick={() => { setLoaded(false); setFailed(false); setAttempt(value => value + 1); }}><RotateCcw size={16} />{text("Tải lại video")}</button>
      <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{text("Mở trên YouTube")}<ExternalLink size={16} /></a>
    </div>
  </>;
}
