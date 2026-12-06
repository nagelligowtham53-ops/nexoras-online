import { describe, expect, it } from "vitest";
import { studentProfileSchema, taskSchema, taskProgress } from "../student-schema";
import { rejectLegacyAttempt } from "../legacy-attempt";

describe("student foundation rules", () => {
  it("allows optional onboarding information to remain empty", () => {
    expect(studentProfileSchema.safeParse({ full_name: "Student", education_level: "", institution: "", course: "", academic_year: "", subjects: [], career_interests: [], skills: [], experience_level: "beginner", long_term_goal: "", preferred_language: "English", study_minutes: 60 }).success).toBe(true);
  });
  it("rejects nonexistent task calendar dates", () => {
    expect(taskSchema.safeParse({ title: "Revise physics", due_date: "2026-02-30" }).success).toBe(false);
  });
  it("does not invent completion for a student with no tasks", () => {
    expect(taskProgress(0, 0)).toBe(0);
  });
  it("calculates task progress from recorded counts", () => {
    expect(taskProgress(4, 1)).toBe(25);
  });
  it("rejects client-count-only saving instead of granting scores or XP", async () => {
    const response = rejectLegacyAttempt();
    expect(response.status).toBe(410);
    const body = await response.json();
    expect(body).not.toHaveProperty("earnedXp");
    expect(body).not.toHaveProperty("score");
  });
});