"use client";
import { localizedText } from "@/features/lesson-content";
import { AppCard } from "@/components/app-card";
import { LessonBackBar } from "@/components/lesson-back-bar";
import { PathBackLink } from "@/components/path-back-link";
import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, Volume2 } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { listeningPreviewCopy } from "@/i18n/listening-preview";
import { listeningCopy } from "@/i18n/listening";
import { learningContentLocale } from "@/i18n/messages";
import type { ListeningLesson } from "../catalog";
import { useListeningAudio } from "../use-listening-audio";
import { useQuizSpeech } from "@/features/ipa/use-quiz-speech";
import styles from "./listening-practice.module.css";
export function VocabularyPreview({ lesson, onContinue, onBack }: { lesson: ListeningLesson; onContinue: () => void; onBack: () => void }) {
 const { locale } = useLocale(), t = listeningPreviewCopy[locale], l = listeningCopy[locale];
 const contentLocale = learningContentLocale(locale);
 const heading = useRef<HTMLHeadingElement>(null), audio = useRef<HTMLAudioElement>(null);
 const player = useListeningAudio(audio); const busy = player.state === "starting" || player.state === "playing";
 const speech = useQuizSpeech();
 useEffect(() => { heading.current?.focus(); }, []);
 return <section className={styles.panel} aria-labelledby="listening-preview-title" lang={locale}>
   <LessonBackBar><button className={styles.back} type="button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" />{t.back}</button><PathBackLink section="listening" id={lesson.id} /></LessonBackBar>
   <header className={styles.heading}><p className="eyebrow">{t.step}</p><h1 id="listening-preview-title" ref={heading} tabIndex={-1}>{t.title}</h1><h2 lang="en">{lesson.title}</h2><p>{t.hint}</p></header>
   <p className={styles.hint}>{t.note}</p><audio ref={audio} src={lesson.audio.src} preload="metadata" />
   <div className={styles.cards}>{lesson.vocabulary.map(word => {
     const active = busy && player.position?.start === word.start && player.position.end === word.end;
     return <AppCard className={styles.card} key={word.word}>
       <h2 lang="en">{word.word}</h2><div className={styles.ipaRow}><p lang="en" className={styles.wordIpa}>{word.ipa}</p><button className={styles.wordSpeak} type="button" aria-label={`${speech.playingWord === word.word ? t.playingWord : t.hearWord}: ${word.word}`} disabled={!!speech.playingWord} onClick={() => { player.stop(); speech.speak(word.word); }}><Volume2 size={17} aria-hidden="true" /></button></div><p>{localizedText(word.meaning, contentLocale)}</p>
       <p lang="en" className={styles.wordContext}>“{word.clip}”</p>
       <div className={styles.cardActions}><button type="button" disabled={active} aria-label={`${t.listen}: ${word.word}`} onClick={() => { speech.stop(); player.play(word.start, word.end, 1); }}><Volume2 size={17} aria-hidden="true" />{t.listen}<span className="sr-only">: {word.word}</span></button>
       </div>
       <a className={styles.wordReference} href={word.reference} target="_blank" rel="noreferrer">{t.reference}<span className="sr-only">: {word.word}</span></a>
     </AppCard>;
   })}</div>
   <p role={player.error || speech.audioError ? "alert" : "status"}>{player.error ? l.failed : speech.audioError ? t.wordAudioError : busy ? l[player.state] : ""}</p>
   <div className={styles.previewContinue}><button className={styles.primary} type="button" onClick={onContinue}>{t.next}<ArrowRight size={18} aria-hidden="true" /></button></div>
 </section>;
}
