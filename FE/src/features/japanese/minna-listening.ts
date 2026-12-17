import listeningN4 from './data/minna-listening-n4.json';
import listeningN5 from './data/minna-listening-n5.json';
import { levelOf, type ReadingLevel, type ReadingQuestion } from './minna-reading';
import type { SpeechLine } from './use-japanese-speech';

export type ListeningLine = { speaker: string; text: string; translation: string };
export type ListeningDialogue = { lesson: number; title: string; situation: string; lines: ListeningLine[]; questions: ReadingQuestion[] };

/** JPN-017 dialogues, one per Minna lesson, in lesson order. Speakers and lines use {漢字|よみ} furigana markup. */
export const listeningDialogues: ListeningDialogue[] = ([...listeningN5.dialogues, ...listeningN4.dialogues] as ListeningDialogue[]).sort((a, b) => a.lesson - b.lesson);
export const listeningLessons = listeningDialogues.map(dialogue => dialogue.lesson);
/** Only levels that have dialogues are offered. */
export const listeningLevels: ReadingLevel[] = (['N5', 'N4'] as const).filter(level => listeningLessons.some(lesson => levelOf(lesson) === level));

/** Kana reading for speech, so the browser voice cannot misread kanji ({何人|なにじん} -> なにじん). */
export const kanaText = (text: string) => text.replace(/\{([^{}|]+)\|([^}]+)\}/g, '$2');

/** The dialogue as speech lines; speakers are numbered in order of first appearance so each keeps one voice. */
export function speechLines(dialogue: ListeningDialogue): SpeechLine[] {
  const speakers: string[] = [];
  return dialogue.lines.map(line => {
    if (!speakers.includes(line.speaker)) speakers.push(line.speaker);
    return { text: kanaText(line.text), speaker: speakers.indexOf(line.speaker) };
  });
}
