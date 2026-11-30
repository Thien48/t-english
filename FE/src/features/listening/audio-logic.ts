import type { AudioCue, ListeningLesson } from "./catalog";
import type { GapFillExercise } from "./gap-fill";
export function audioCue(lesson: ListeningLesson, text: string): AudioCue {
  const cue = lesson.audio.cues.find(item => item.text === text);
  if (!cue) throw new Error("Missing recorded-audio cue");
  return cue;
}
export function gapParts(item: GapFillExercise) {
  const at = item.sentence.toLowerCase().indexOf(item.answer.toLowerCase());
  return { before: item.sentence.slice(0, at), after: item.sentence.slice(at + item.answer.length) };
}
export function matchesGapFill(value: string, item: GapFillExercise) {
  const normalize = (text: string) => text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9']/g, " ").replace(/\s+/g, " ").trim();
  return value.length <= 80 && [item.answer, ...(item.acceptedAnswers ?? [])].some(answer => normalize(value) === normalize(answer));
}
