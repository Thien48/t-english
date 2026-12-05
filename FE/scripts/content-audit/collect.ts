// CONTENT-008: gathers every bundled English learning-content unit for the offline audit.
// Loaded by scripts/content-audit.mjs through Vite's module runner; never imported by the app.
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { collectLessonDocuments } from "@/server/content/lesson-documents";
import { allGrammarPoints } from "@/features/grammar/points";
import { ipaLessonGroups } from "@/features/ipa/lab-catalog";
import { prosodyDrills } from "@/features/ipa/prosody";
import { quizLexicon } from "@/features/ipa/quiz-lexicon";
import { grammarByWeek, stageGuides, strategyTips } from "@/features/toeic-path/guide";
import { lessonTitles } from "@/features/toeic-path/schedule";
import * as examFormats from "@/features/course/exam-formats";

export type AuditUnit = { area: string; id: string; cefr?: string; data: unknown };

const wordSetDir = resolve(process.cwd(), "src/features/word-sets/data");

function wordSetUnits(): AuditUnit[] {
  const units: AuditUnit[] = [];
  for (const file of readdirSync(wordSetDir).filter(name => name.endsWith(".json")).sort()) {
    const json = JSON.parse(readFileSync(resolve(wordSetDir, file), "utf8"));
    if (Array.isArray(json?.topics)) {
      for (const topic of json.topics) for (const set of topic.sets ?? []) {
        for (const word of set.words ?? []) units.push({ area: "word-sets", id: `${json.id}/${set.id}/${word.word}`, cefr: json.cefr, data: word });
      }
    } else if (Array.isArray(json?.units)) {
      for (const unit of json.units) for (const word of unit.words ?? []) {
        // CONTENT-010: a unit word carries its own CEFR level (B1 words are stretch words in A1–A2 units).
        units.push({ area: "unit-words", id: `units/${unit.unit}/${word.word}`, cefr: (word as { level?: string }).level ?? unit.cefr, data: word });
      }
    } else if (json?.tracks) {
      for (const [path, track] of Object.entries(json.tracks as Record<string, { unit: number; cefr?: string; words: { word: string; cefr?: string }[] }[]>)) {
        for (const unit of track) for (const word of unit.words ?? []) {
          units.push({ area: "unit-words", id: `${path}/${unit.unit}/${word.word}`, cefr: word.cefr ?? unit.cefr, data: word });
        }
      }
    }
  }
  return units;
}

export function collectUnits(): AuditUnit[] {
  const units: AuditUnit[] = [];
  for (const document of collectLessonDocuments()) {
    units.push({ area: `lesson-${document.section}`, id: document.key, cefr: document.cefr, data: document.body });
  }
  for (const point of allGrammarPoints) units.push({ area: "grammar", id: point.id, cefr: point.cefr, data: point });
  for (const group of ipaLessonGroups) units.push({ area: "ipa-lab", id: group.slug, data: group });
  for (const drill of prosodyDrills) units.push({ area: "ipa-prosody", id: drill.id, data: drill });
  for (const word of quizLexicon) units.push({ area: "ipa-quiz", id: word.word, data: word });
  units.push({ area: "toeic-guide", id: "grammarByWeek", data: grammarByWeek });
  units.push({ area: "toeic-guide", id: "strategyTips", data: strategyTips });
  units.push({ area: "toeic-guide", id: "stageGuides", data: stageGuides });
  units.push({ area: "toeic-guide", id: "lessonTitles", data: lessonTitles });
  units.push({ area: "exam-formats", id: "course/exam-formats", data: { ...examFormats } });
  units.push(...wordSetUnits());
  return units;
}
