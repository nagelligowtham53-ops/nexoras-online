CREATE TABLE public.student_preferences (
 user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 education_level text NOT NULL DEFAULT '', institution text NOT NULL DEFAULT '', course text NOT NULL DEFAULT '', academic_year text NOT NULL DEFAULT '',
 subjects text[] NOT NULL DEFAULT '{}', career_interests text[] NOT NULL DEFAULT '{}', skills text[] NOT NULL DEFAULT '{}',
 experience_level text NOT NULL DEFAULT 'beginner' CHECK (experience_level IN ('beginner','intermediate','advanced')),
 long_term_goal text NOT NULL DEFAULT '', preferred_language text NOT NULL DEFAULT 'English', study_minutes integer NOT NULL DEFAULT 60 CHECK (study_minutes BETWEEN 0 AND 1440),
 onboarding_status text NOT NULL DEFAULT 'pending' CHECK (onboarding_status IN ('pending','completed','skipped')),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK (char_length(long_term_goal) <= 2000), CHECK (cardinality(subjects) <= 30 AND cardinality(career_interests) <= 30 AND cardinality(skills) <= 50)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_preferences TO authenticated;
GRANT ALL ON public.student_preferences TO service_role;
ALTER TABLE public.student_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students own preferences" ON public.student_preferences FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER student_preferences_updated BEFORE UPDATE ON public.student_preferences FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TABLE public.learning_tasks (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200), subject text NOT NULL DEFAULT '', due_date date, completed_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.learning_tasks TO authenticated;
GRANT ALL ON public.learning_tasks TO service_role;
ALTER TABLE public.learning_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students own tasks" ON public.learning_tasks FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX learning_tasks_user_due ON public.learning_tasks(user_id, due_date, created_at);
CREATE TRIGGER learning_tasks_updated BEFORE UPDATE ON public.learning_tasks FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();