"use client";
import { Play } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { listeningAudioCopy } from "@/i18n/listening-audio";
import type { ListeningLesson } from "../catalog";
import { audioTime, type ListeningAudio } from "../use-listening-audio";
import styles from "./listening-practice.module.css";

export function TimedTranscript({ lesson, player, speed }: { lesson: ListeningLesson; player: ListeningAudio; speed: number }) {
  const { locale } = useLocale(); const t = listeningAudioCopy[locale];
  const playing = player.state === "starting" || player.state === "playing";
  return <div className={styles.timedTranscript} role="group" aria-label={t.transcriptSegments}>
    <p className={styles.hint}>{t.transcriptHint}</p>
    <ol>
      {lesson.audio.transcript.map(segment => {
        const active = playing && player.currentTime >= segment.start && player.currentTime < segment.end;
        return <li key={segment.start}>
          <button type="button" aria-current={active ? "true" : undefined} title={`${t.playFrom} ${audioTime(segment.start)}`} onClick={() => {
            player.stop(); player.play(segment.start, lesson.audio.duration, speed);
          }}>
            <span className={styles.transcriptTime}><Play size={14} aria-hidden="true" />{audioTime(segment.start)}</span>{" "}
            <span lang="en">{segment.text}</span>
          </button>
        </li>;
      })}
    </ol>
  </div>;
}
