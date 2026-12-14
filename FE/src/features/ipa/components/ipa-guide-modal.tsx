"use client";

import { useIpaText } from "@/i18n/use-ipa-text";

import { useEffect, useId, useRef, useState } from "react";
import { useLocale } from "@/i18n/locale-provider";
import { X } from "lucide-react";
import { airflowDescriptions, ipaArticulation, lipDescriptions, tongueShapes, type MouthPosition } from "../articulation";
import type { IpaLesson } from "../lab-catalog";
import { IpaVideoPlayer } from "./ipa-video-modal";
import styles from "./ipa-guide-modal.module.css";

export function IpaGuideModal({ lesson, onClose, onExercise }: { lesson: IpaLesson; onExercise?: () => void; onClose: () => void }) {
  const text = useIpaText();
  const { locale } = useLocale();
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [phase, setPhase] = useState<"start" | "end">("start");
  const guided = lesson.key === "i-long" && Boolean(onExercise);
  const [step, setStep] = useState(1);
  const stepTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (guided) stepTitle.current?.focus();
  }, [guided, step]);
  const id = useId();
  const profile = ipaArticulation[lesson.symbol];
  const position = phase === "end" && profile.end ? profile.end : profile.start;

  useEffect(() => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const node = dialog.current;
    const overflow = document.body.style.overflow;
    node?.showModal();
    closeButton.current?.focus();
    document.body.style.overflow = "hidden";
    return () => { node?.close(); document.body.style.overflow = overflow; trigger?.focus(); };
  }, []);

  return <dialog ref={dialog} className={styles.dialog} aria-labelledby={`${id}-title`} lang={locale} onKeyDown={event => {
    if (event.key !== "Tab") return;
    const controls = event.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled), a[href]");
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }} onCancel={event => { event.preventDefault(); onClose(); }}>
    <header className={styles.header}><div><p className="eyebrow">{guided ? text("Bước {step} / 4", { step }) : "PRONUNCIATION GUIDE"}</p><h2 id={`${id}-title`}>{text("Hướng dẫn âm {sound}", { sound: lesson.symbol })}</h2><p lang="en">{lesson.examples.join(" · ")}</p></div><button ref={closeButton} type="button" onClick={onClose} aria-label={text("Đóng guide")}><X aria-hidden="true" /></button></header>
    {guided && <h3 className={styles.stepTitle} tabIndex={-1} ref={stepTitle}>{text(["IPA là gì?", "Xem video âm /iː/", "Đọc và phát âm theo"][step - 1])}</h3>}
    {guided && step === 1 && <section className={styles.practice}>
      <p>{text("IPA là Bảng ký hiệu ngữ âm quốc tế. Trong see /siː/, hai chữ e biểu thị một âm /iː/. Dấu ː chỉ nguyên âm dài trong cách phiên âm Anh–Anh.")}</p>
    </section>}
    {guided && step === 2 && <>
      <p className={styles.instruction}>{text("Nhấn phát. Quan sát môi của người nói và lắng nghe âm /iː/. Xem xong, nhấn Tiếp theo để phát âm thử.")}</p>
      <IpaVideoPlayer lesson={lesson} />
    </>}
    {(!guided || step === 3) && <>
      <p className={styles.instruction}>{text(lesson.guide)}</p>
      {profile.end && <div className={styles.phases} role="group" aria-label={text("Vị trí nguyên âm đôi")}>
        <button type="button" aria-pressed={phase === "start"} onClick={() => setPhase("start")}>{text("Bắt đầu")} {profile.start.label}</button><span aria-hidden="true">→</span><button type="button" aria-pressed={phase === "end"} onClick={() => setPhase("end")}>{text("Lướt tới")} {profile.end.label}</button>
      </div>}
      <div className={styles.diagrams}>
        <figure><figcaption>{text("Vị trí lưỡi · nhìn từ bên")}</figcaption><TongueDiagram position={position} nasal={profile.airflow === "nasal"} id={id} /><p>{text(tongueShapes[position.tongue].description)}</p></figure>
        <figure><figcaption>{text("Khẩu hình · nhìn từ trước")}</figcaption><LipDiagram position={position} /><p>{text(lipDescriptions[position.lips])}</p></figure>
      </div>
      <div className={styles.facts}><p><strong>{text("Luồng hơi")}</strong>{text(airflowDescriptions[profile.airflow])}</p><p><strong>{text("Dây thanh")}</strong>{profile.voiced ? text("Có rung. Đặt nhẹ tay lên cổ để cảm nhận khi phát âm.") : text("Không chủ động làm rung dây thanh khi phát âm này.")}</p></div>
      <p className={styles.practice}>{text("Đọc chậm ba lần:")} <span lang="en">{lesson.examples.join(" · ")}</span>{!guided && text(". Sau đó dùng “Luyện tập” để ghi âm và nghe lại.")}</p>
      <p className={styles.note}>{text("Sơ đồ giản lược để định hướng, không phải ảnh giải phẫu chính xác. Khẩu hình thay đổi theo giọng và âm đứng cạnh; các âm đôi theo bảng Anh-Anh truyền thống. Với /h/, miệng chuẩn bị theo nguyên âm tiếp theo.")}</p>
      <a className={styles.source} href="https://www.seeingspeech.ac.uk/ipa-charts/" target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{text("Xem chuyển động thực tế tại Seeing Speech ↗")}</a>
    </>}
    {guided && <nav className={styles.stepActions} aria-label={text("Các bước học")}>
      {step > 1 && <button type="button" onClick={() => setStep(step - 1)}>{text("Quay lại")}</button>}
      {step < 3
        ? <button className={styles.startPractice} type="button" onClick={() => setStep(step + 1)}>{text("Tiếp theo")}</button>
        : <button className={styles.startPractice} type="button" onClick={onExercise}>{text("Làm bài tập /iː/")}</button>}
    </nav>}
  </dialog>;
}

export function TongueDiagram({ position, nasal, id }: { position: MouthPosition; nasal: boolean; id: string }) {
  const text = useIpaText();
  return <svg viewBox="0 0 340 260" role="img" aria-label={`${text("Sơ đồ lưỡi:")} ${text(tongueShapes[position.tongue].description)}`} className={styles.side}>
    <defs><marker id={`${id}-arrow`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7Z" fill="#166d9a" /></marker></defs>
    <path d="M72 215 Q53 147 83 91 Q110 47 181 55 Q224 59 251 86 L271 111 M272 157 L269 206 Q191 231 91 216" fill="none" stroke="#576b71" strokeWidth="9" strokeLinecap="round" />
    <path d="M85 113 Q151 75 243 105" fill="none" stroke="#97aaa9" strokeWidth="8" strokeLinecap="round" />
    <rect x="257" y="109" width="12" height="22" rx="3" fill="#fff" stroke="#576b71" strokeWidth="2" /><rect x="257" y="158" width="12" height="19" rx="3" fill="#fff" stroke="#576b71" strokeWidth="2" />
    <path d={tongueShapes[position.tongue].path} fill="#dd7887" stroke="#a23c56" strokeWidth="3" />
    <path d={position.lips === "closed" ? "M270 131 Q281 144 270 158 L270 131" : position.lips === "bite" ? "M273 131 Q288 133 274 137 M273 158 Q290 145 267 132" : "M273 131 Q292 133 275 139 M274 149 Q291 153 273 158"} fill="none" stroke="#a23c56" strokeWidth="5" strokeLinecap="round" />
    <path d="M158 67 Q203 21 275 64 L286 83 L271 90" fill="none" stroke="#97aaa9" strokeWidth="5" />
    {nasal && <path d="M72 166 Q62 47 169 40 Q222 33 278 70" fill="none" stroke="#166d9a" strokeWidth="3" strokeDasharray="6 5" markerEnd={`url(#${id}-arrow)`} />}
    <text x="147" y="34">{text("Vòm miệng")}</text><text x="280" y="119">{text("Răng")}</text><text x="280" y="176">{text("Môi")}</text><text x="151" y="198" fill="#702a40">{text("Lưỡi")}</text><text x="18" y="245">{text("Trong họng")}</text><text x="236" y="245">{text("Phía trước →")}</text>
  </svg>;
}

function LipDiagram({ position }: { position: MouthPosition }) {
  const text = useIpaText();
  const closed = position.lips === "closed";
  const bite = position.lips === "bite";
  const round = position.lips === "round";
  const open = position.lips === "open";
  const rx = round ? 36 : position.lips === "spread" ? 85 : 70;
  const ry = closed ? 2 : bite ? 12 : round ? 34 : open ? 48 : 22;
  return <svg viewBox="0 0 340 260" role="img" aria-label={`${text("Sơ đồ môi:")} ${text(lipDescriptions[position.lips])}`} className={styles.front}>
    <path d="M156 44 Q170 56 184 44 M149 70 Q170 82 191 70" fill="none" stroke="#97aaa9" strokeWidth="3" strokeLinecap="round" />
    <ellipse cx="170" cy="135" rx={rx + 15} ry={ry + 13} fill="#edb5b9" stroke="#a23c56" strokeWidth="4" />
    <ellipse cx="170" cy="135" rx={rx} ry={ry} fill="#42303a" />
    {bite && <path d="M119 124 H221 V141 Q170 150 119 141Z" fill="#fff" stroke="#576b71" strokeWidth="2" />}
    {closed && <path d="M98 135 Q170 141 242 135" fill="none" stroke="#a23c56" strokeWidth="3" />}
    <text x="170" y="231" textAnchor="middle">{closed ? text("Hai môi khép") : bite ? text("Răng trên · môi dưới") : round ? text("Môi tròn") : open ? text("Mở hàm") : position.lips === "spread" ? text("Môi kéo ngang") : text("Môi tự nhiên")}</text>
  </svg>;
}
