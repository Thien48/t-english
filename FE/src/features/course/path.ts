import type { Phase, Stage } from "./model";

/**
 * Skeleton of the English path (harness/english-path-plan.md section 3). Units, lessons and items are added by
 * the content features; this file fixes the phases, stages and unit ranges they must fit.
 * Phase 1 is shared (units 1–28); Phase 2 splits into the TOEIC 650 track (29–52) and the IELTS 6.5 track (29–72).
 */
export const englishPhases: readonly Phase[] = [
  {
    id: "1", stageIds: ["1A", "1B", "1C"], targets: { toeicListeningReading: 450, ieltsOverall: [4, 4.5] },
    title: { en: "Foundation to TOEIC 450 / IELTS 4.0–4.5", vi: "Nền tảng đến TOEIC 450 / IELTS 4.0–4.5", es: "Base hasta TOEIC 450 / IELTS 4.0–4.5" },
  },
  {
    id: "2T", stageIds: ["2T-a", "2T-b", "2T-c"], targets: { toeicListeningReading: 650 },
    title: { en: "TOEIC 650 track", vi: "Nhánh TOEIC 650", es: "Itinerario TOEIC 650" },
  },
  {
    id: "2I", stageIds: ["2I-a", "2I-b", "2I-c"], targets: { ieltsOverall: [6.5] },
    title: { en: "IELTS 6.5 track", vi: "Nhánh IELTS 6.5", es: "Itinerario IELTS 6.5" },
  },
];

export const englishStages: readonly Stage[] = [
  { id: "1A", phase: "1", from: "A0", to: "A1", units: [1, 8], title: { en: "Survival foundations", vi: "Nền tảng sinh tồn", es: "Bases para el día a día" } },
  { id: "1B", phase: "1", from: "A1", to: "A2", units: [9, 20], title: { en: "Daily life and work basics", vi: "Đời sống và công việc cơ bản", es: "Vida diaria y trabajo básico" } },
  { id: "1C", phase: "1", from: "A2", to: "B1", units: [21, 28], title: { en: "Exam bridge", vi: "Cầu nối bài thi", es: "Puente hacia el examen" } },
  { id: "2T-a", phase: "2T", from: "B1", to: "B1", units: [29, 40], title: { en: "Part-by-part build", vi: "Xây theo từng Part", es: "Avance parte por parte" } },
  { id: "2T-b", phase: "2T", from: "B1", to: "B1", units: [41, 48], title: { en: "Eight weeks to 650", vi: "Lịch 8 tuần đến 650", es: "Ocho semanas hacia 650" } },
  { id: "2T-c", phase: "2T", from: "B1", to: "B1", units: [49, 52], title: { en: "Fix recurring errors", vi: "Sửa lỗi lặp lại", es: "Corregir errores frecuentes" } },
  { id: "2I-a", phase: "2I", from: "B1", to: "B2", units: [29, 48], title: { en: "B1 consolidation", vi: "Củng cố B1", es: "Consolidar B1" } },
  { id: "2I-b", phase: "2I", from: "B2", to: "B2", units: [49, 64], title: { en: "Reaching B2", vi: "Lên B2", es: "Alcanzar B2" } },
  { id: "2I-c", phase: "2I", from: "B2", to: "C1", units: [65, 72], title: { en: "Full practice tests", vi: "Luyện đề đầy đủ", es: "Exámenes completos de práctica" } },
];
