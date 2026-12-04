import { lessonOf, type GrammarPoint } from "./model";
import { a1Points } from "./points-a1";
import { a2Points } from "./points-a2";
import { b1Points } from "./points-b1";
import { b2Points } from "./points-b2";

/** All A1–A2 grammar points in teaching order (GRAMMAR-001). */
export const grammarPoints: readonly GrammarPoint[] = [...a1Points, ...a2Points].toSorted((a, b) => a.unit - b.unit);

/** GRAMMAR-002: B1–B2 points for Phase 2 (units 29–52), reviewed 2026-12-04 (GRAMMAR-002-V3). */
export const phase2GrammarPoints: readonly GrammarPoint[] = [...b1Points, ...b2Points].toSorted((a, b) => a.unit - b.unit);
/** Every grammar point in teaching order: A1–A2 first, then B1–B2. */
export const allGrammarPoints: readonly GrammarPoint[] = [...grammarPoints, ...phase2GrammarPoints];

export const grammarLessons = allGrammarPoints.map(lessonOf);
export const grammarItems = allGrammarPoints.flatMap(point => point.drills.map(drill => drill.item));
export const grammarPointById = new Map(allGrammarPoints.map(point => [point.id, point]));
