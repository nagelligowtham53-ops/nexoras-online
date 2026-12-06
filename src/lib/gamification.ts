
export type SubjectStat = { subject: string; correct: number; total: number };

export type AttemptInput = {
  exam_key: string;
  exam_name: string;
  total_questions: number;
  attempted: number;
  correct: number;
  wrong: number;
  // score / max_score are accepted for backwards compat but ignored —
  // the server recomputes them from the exam's official marking scheme.
  score?: number;
  max_score?: number;
  duration_seconds: number;
  subject_breakdown: SubjectStat[];
};

const BADGES: { key: string; name: string; description: string }[] = [
  { key: "first_test",    name: "First Step",       description: "Completed your first mock test" },
  { key: "five_tests",    name: "Test Warrior",     description: "Completed 5 mock tests" },
  { key: "ten_tests",     name: "Exam Veteran",     description: "Completed 10 mock tests" },
  { key: "xp_100",        name: "Century XP",       description: "Earned 100 XP" },
  { key: "xp_500",        name: "Rising Scholar",   description: "Earned 500 XP" },
  { key: "xp_1000",       name: "Knowledge Master", description: "Earned 1000 XP" },
  { key: "streak_3",      name: "On Fire",          description: "3-day study streak" },
  { key: "streak_7",      name: "Week Warrior",     description: "7-day study streak" },
  { key: "streak_30",     name: "Iron Will",        description: "30-day study streak" },
  { key: "perfect_score", name: "Flawless",         description: "Perfect score on a mock test" },
];

export const ALL_BADGES = BADGES;

/** @deprecated Submit question IDs and selected answers through /api/submit-attempt. */
export async function recordAttemptAndAwardXP(_userId: string, _attempt: AttemptInput): Promise<never> {
  throw new Error("Client-computed results cannot be saved. Submit the selected answers from the test results page.");
}
