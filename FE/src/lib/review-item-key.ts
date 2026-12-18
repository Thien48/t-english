/**
 * REVIEW-001: stable key of one multiple-choice question that a learner missed, shared by the browser and the Next
 * server. It names a static catalog question: `<kind>:<lesson id>:<question id>`; `japanese` is the Minna/Riki reading comprehension (V26). The server stores only this key and a
 * review schedule; it never stores the question, the options or the answer.
 */
export const missedItemKinds = ["reading", "listening", "japanese"] as const;
export type MissedItemKind = (typeof missedItemKinds)[number];

const PART = "[a-z0-9-]{1,80}";
export const MISSED_ITEM_KEY = new RegExp(`^(${missedItemKinds.join("|")}):(${PART}):(${PART})$`);
export const MISSED_ITEM_KEY_MAX = 192;
/** Most missed items one learner can keep, so the table stays bounded. */
export const MISSED_ITEM_LIMIT = 500;

export type MissedItemRef = { kind: MissedItemKind; lessonId: string; questionId: string };

export const missedItemKey = (kind: MissedItemKind, lessonId: string, questionId: string): string => `${kind}:${lessonId}:${questionId}`;

/** The parts of a well-formed key, or null. Well-formed is not the same as known: the server also checks its allowlist. */
export function parseMissedItemKey(value: unknown): MissedItemRef | null {
  if (typeof value !== "string" || value.length > MISSED_ITEM_KEY_MAX) return null;
  const match = MISSED_ITEM_KEY.exec(value);
  return match ? { kind: match[1] as MissedItemKind, lessonId: match[2], questionId: match[3] } : null;
}
