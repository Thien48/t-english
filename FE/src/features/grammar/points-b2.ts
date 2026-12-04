import type { GrammarPoint } from "./model";
import { b2aPoints } from "./points-b2a";
import { b2bPoints } from "./points-b2b";

/** B2 points (units 41–52), drafts until reviewed (GRAMMAR-002). */
export const b2Points: GrammarPoint[] = [...b2aPoints, ...b2bPoints];
