"use client";

import { ArrowRight } from "lucide-react";
import { useIpaText } from "@/i18n/use-ipa-text";
import { IpaModal } from "./ipa-modal";
import styles from "./ipa-intro-modal.module.css";

const steps = [
  "Chọn một nhóm âm, nên bắt đầu từ Nguyên âm đơn.",
  "Nhấn Nghe mẫu và các từ ví dụ, nhìn hình vị trí lưỡi.",
  "Mở Video và Hướng dẫn để biết cách đặt môi, lưỡi.",
  "Luyện tập, làm Kiểm tra, rồi đánh dấu âm đã xong.",
  "Mỗi ngày 2–3 âm và ôn lại các cặp dễ nhầm như /iː/ – /ɪ/.",
] as const;

/** Page-level explainer: what IPA is and how to use this lab. */
export function IpaIntroModal({ onClose, onStart }: { onClose: () => void; onStart: () => void }) {
  const text = useIpaText();
  return <IpaModal compact closeOnBackdrop eyebrow={text("BẮT ĐẦU TỪ ĐÂY")} title={text("IPA là gì và học thế nào?")}
    description="International Phonetic Alphabet" closeLabel={text("Đóng giới thiệu IPA")} onClose={onClose}>
    <div className={styles.body}>
      <section aria-labelledby="ipa-intro-what">
        <h3 id="ipa-intro-what">{text("IPA là gì?")}</h3>
        <p>{text("IPA là bảng ký hiệu ngữ âm quốc tế: mỗi ký hiệu luôn chỉ đúng một âm. Chữ viết tiếng Anh không cho biết cách đọc, ví dụ ea trong sea /siː/ và head /hed/ đọc khác nhau, nhưng phiên âm IPA thì luôn rõ ràng.")}</p>
      </section>
      <section aria-labelledby="ipa-intro-read">
        <h3 id="ipa-intro-read">{text("Cách đọc một phiên âm")}</h3>
        <ul className={styles.facts}>
          <li><span lang="en">/ … /</span>{text("Phiên âm nằm giữa hai dấu gạch chéo.")}</li>
          <li><span lang="en">ː</span>{text("Dấu hai chấm kéo dài nguyên âm: /iː/ dài hơn /ɪ/.")}</li>
          <li><span lang="en">ˈ</span>{text("Dấu nhấn đứng trước âm tiết đọc mạnh: teacher /ˈtiːtʃə/.")}</li>
        </ul>
      </section>
      <section aria-labelledby="ipa-intro-how">
        <h3 id="ipa-intro-how">{text("Cách học trong trang này")}</h3>
        <ol className={styles.steps}>{steps.map(step => <li key={step}>{text(step)}</li>)}</ol>
      </section>
      <button className={styles.start} type="button" onClick={onStart}>{text("Bắt đầu với âm /iː/")}<ArrowRight size={18} aria-hidden="true" /></button>
    </div>
  </IpaModal>;
}
