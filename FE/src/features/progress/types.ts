export type ResumePosition = {
  schemaVersion: number;
  stepKey: string;
  itemIndex: number | null;
};

export type ProgressItem = {
  id: string;
  lessonId: string;
  contentKey: string;
  title: string;
  status: "not_started" | "in_progress" | "completed";
  percentage: number;
  resumePosition: ResumePosition | null;
  version: number;
  lastAccessedAt: string;
  completedAt: string | null;
};

export type ProgressPage = {
  items: ProgressItem[];
  page: number;
  size: number;
  hasMore: boolean;
};

export type CsrfResponse = {
  token: string;
  headerName: string;
};

export type ExerciseAttempt = {
  id: string;
  exerciseId: string;
  contentKey: string;
  exerciseVersion: number;
  prompt: string;
  score: number;
  gradingStatus: "GRADED";
  submittedAt: string;
};

export type ExerciseAttemptPage = {
  items: ExerciseAttempt[];
  page: number;
  size: number;
  hasMore: boolean;
};

export type StreakSummary = {
  currentStreak: number;
  longestStreak: number;
  lastLearningDate: string | null;
  timezone: string | null;
  timezoneSelected: boolean;
};
