import { z } from "zod";

export const studentProfileSchema = z.object({
  full_name: z.string().trim().min(1).max(80),
  education_level: z.string().trim().max(100),
  institution: z.string().trim().max(200),
  course: z.string().trim().max(100),
  academic_year: z.string().trim().max(60),
  subjects: z.array(z.string().trim().min(1).max(100)).max(30),
  career_interests: z.array(z.string().trim().min(1).max(100)).max(30),
  skills: z.array(z.string().trim().min(1).max(100)).max(50),
  experience_level: z.enum(["beginner", "intermediate", "advanced"]),
  long_term_goal: z.string().trim().max(2000),
  preferred_language: z.string().trim().min(1).max(60),
  study_minutes: z.number().int().min(0).max(1440),
});
export type StudentProfileInput = z.infer<typeof studentProfileSchema>;

export const taskSchema = z.object({
  title: z.string().trim().min(1).max(200),
  subject: z.string().trim().max(100).default(""),
  due_date: z.iso.date().nullable().default(null),
});

export function splitStudentList(value: string) {
  return [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))];
}

/** Task completion is self-tracked, not a quiz score, mastery claim or XP event. */
export function taskProgress(total: number, completed: number) {
  if (total <= 0) return 0;
  return Math.round(Math.min(total, Math.max(0, completed)) / total * 100);
}