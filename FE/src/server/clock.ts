import "server-only";

export interface Clock { now(): Date }
export const systemClock: Clock = Object.freeze({ now: () => new Date() });
export function fixedClock(instant: string): Clock {
  const timestamp = Date.parse(instant);
  if (!Number.isFinite(timestamp)) throw new Error("Invalid clock instant");
  return Object.freeze({ now: () => new Date(timestamp) });
}
