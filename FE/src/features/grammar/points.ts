import { lessonOf, type GrammarPoint } from "./model";
import { a1Points } from "./points-a1";
import { a2Points } from "./points-a2";

/** All A1–A2 grammar points in teaching order (GRAMMAR-001). */
export const grammarPoints: readonly GrammarPoint[] = [...a1Points, ...a2Points].toSorted((a, b) => a.unit - b.unit);

export const grammarLessons = grammarPoints.map(lessonOf);
export const grammarItems = grammarPoints.flatMap(point => point.drills.map(drill => drill.item));
export const grammarPointById = new Map(grammarPoints.map(point => [point.id, point]));
