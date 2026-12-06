import { expect, it } from "vitest";
import { mentorContext } from "../mentor-context";

it("does not infer a background when no student preferences exist", () => {
  const context = mentorContext({ fullName: "Student", preferences: null });
  expect(context).toContain("No learning preferences");
  expect(context).not.toContain("completed work");
});
it("marks skills as self-reported rather than assessed mastery", () => {
  const context = mentorContext({ fullName: "Student", preferences: { education_level: "College", course: "CS", academic_year: "2", subjects: ["Physics"], career_interests: ["Software"], skills: ["Python"], experience_level: "beginner", long_term_goal: "Build a project", preferred_language: "English", study_minutes: 60 } });
  expect(context).toContain('"self_reported_skills":["Python"]');
  expect(context).toContain('"daily_study_minutes":60');
});