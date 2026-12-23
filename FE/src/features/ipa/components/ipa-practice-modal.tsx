"use client";

import { useIpaText } from "@/i18n/use-ipa-text";
import type { IpaLesson } from "../lab-catalog";
import { IpaModal } from "./ipa-modal";
import { IpaRecorder } from "./ipa-recorder";
import styles from "./ipa-media.module.css";

export function IpaPracticeModal({ lesson, onClose }: { lesson: IpaLesson; onClose: () => void }) {
  const text = useIpaText();
  return <IpaModal compact title={text("Luyện tập âm {sound}", { sound: lesson.symbol })} eyebrow={text("NGHE · ĐỌC · LUYỆN TẬP")} description={lesson.examples.join(" · ")} closeLabel={text("Đóng luyện tập")} onClose={onClose}>
    <p className={styles.guide}>{text(lesson.guide)}</p>
    <p className={styles.hint}>{text("Đọc chậm ba lần, sau đó ghi âm và nghe lại khi bạn sẵn sàng.")}</p>
    <IpaRecorder key={lesson.key} symbol={lesson.symbol} words={lesson.examples} />
  </IpaModal>;
}
