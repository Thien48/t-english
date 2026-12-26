// The contract between the Writing screen, POST /api/v1/writing/feedback and the orchestrator (AI-019).
// Frozen before the parallel sessions start: no session edits this file. It holds types and limits only, so the browser may import it.
export const feedbackPath = "/api/v1/writing/feedback";
export const maxFeedbackTextChars = 3000;
export const maxFeedbackRequestChars = 200;

export const feedbackGoals = ["correct", "coach", "auto"] as const;
/** `correct` lists mistakes only. `coach` also rates and upgrades the text. `auto` lets the router read `request`. */
export type FeedbackGoal = (typeof feedbackGoals)[number];
export const feedbackLevels = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type FeedbackLevel = (typeof feedbackLevels)[number];
export const feedbackLocales = ["en", "vi", "es"] as const;
export type FeedbackLocale = (typeof feedbackLocales)[number];
export const correctionCategories = ["grammar", "word_choice", "spelling", "punctuation", "word_order", "other"] as const;
export type CorrectionCategory = (typeof correctionCategories)[number];
export const feedbackParts = ["errors", "level", "upgrade", "vocabulary"] as const;
export type FeedbackPart = (typeof feedbackParts)[number];

export type FeedbackRequest = Readonly<{
  text: string;
  /** The level of the exercise, not a claim about the learner. */
  level: FeedbackLevel;
  /** Language of the explanations. The Japanese interface sends `en`. */
  locale: FeedbackLocale;
  goal: FeedbackGoal;
  /** The learner's own words, required for `auto` and refused otherwise. */
  request?: string;
  /** The learner agreed that this text is sent to the AI service. The server refuses anything but true. */
  consent: true;
}>;

export type FeedbackCorrection = Readonly<{
  /** Unique within one response. */
  id: string;
  /**
   * UTF-16 offsets into `reviewedText`, end exclusive, with reviewedText.slice(start, end) === quote. Both null when the server
   * cannot tell which occurrence is meant: show the card, mark nothing, and offer no "apply".
   */
  start: number | null; end: number | null;
  quote: string; corrected: string; category: CorrectionCategory; explanation: string;
}>;
/** `paragraph` is 1-based and only set for `errors`, when one section failed and the others did not. */
export type MissingPart = Readonly<{ part: FeedbackPart; paragraph?: number }>;
export type FeedbackUpgrade = Readonly<{ targetLevel: FeedbackLevel; text: string; lessons: readonly Readonly<{ phrase: string; why: string }>[] }>;
export type VocabularyNote = Readonly<{ word: string; suggestion: string; why: string }>;

/**
 * Corrections are sorted by start (null last) and located ones never overlap. `reviewedText` is the exact text that was reviewed:
 * the server trims and removes stray characters, so it can differ from what was sent.
 */
type Reviewed = Readonly<{
  reviewedText: string; corrections: readonly FeedbackCorrection[];
  level: Readonly<{ estimate: FeedbackLevel; reason: string }> | null;
  upgrade: FeedbackUpgrade | null; vocabulary: readonly VocabularyNote[];
}>;
export type FeedbackResponse =
  | (Reviewed & Readonly<{ status: "ok" }>)
  /** Some part failed. `missing` is never empty, and an empty `corrections` here does not mean "no mistakes". */
  | (Reviewed & Readonly<{ status: "partial"; missing: readonly MissingPart[] }>)
  /** Every section was reviewed and no mistake was found. */
  | (Reviewed & Readonly<{ status: "no_errors" }>)
  | Readonly<{ status: "cannot_assess"; reason: "too_short" | "not_english" | "not_a_writing_sample" | "unreadable" }>
  /** The router is not confident: ask the learner to pick `correct` or `coach`. */
  | Readonly<{ status: "unsure" }>;
// Failures are application/problem+json: 400 invalid, 401 signed out, 403 CSRF, 429 limit reached, 503 AI off or no answer.
