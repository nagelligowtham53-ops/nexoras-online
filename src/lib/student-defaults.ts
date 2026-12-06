import type { Database } from "@/integrations/supabase/types";
import type { StudentProfileInput } from "./student-schema";

export function studentDefaults(fullName: string, preferences: Database["public"]["Tables"]["student_preferences"]["Row"] | null): StudentProfileInput {
  return {
    full_name: fullName, education_level: preferences?.education_level ?? "", institution: preferences?.institution ?? "", course: preferences?.course ?? "", academic_year: preferences?.academic_year ?? "",
    subjects: preferences?.subjects ?? [], career_interests: preferences?.career_interests ?? [], skills: preferences?.skills ?? [],
    experience_level: preferences?.experience_level === "advanced" ? "advanced" : preferences?.experience_level === "intermediate" ? "intermediate" : "beginner",
    long_term_goal: preferences?.long_term_goal ?? "", preferred_language: preferences?.preferred_language ?? "English", study_minutes: preferences?.study_minutes ?? 60,
  };
}