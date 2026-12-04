import type { GrammarPoint } from "./model";
import { b1aPoints } from "./points-b1a";
import { b1bPoints } from "./points-b1b";

/** B1 points (units 29–40), drafts until reviewed (GRAMMAR-002). */
export const b1Points: GrammarPoint[] = [...b1aPoints, ...b1bPoints];
