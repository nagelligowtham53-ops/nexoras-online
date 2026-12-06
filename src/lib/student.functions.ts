import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { studentProfileSchema, taskSchema } from "./student-schema";

export const getStudentWorkspace = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const results = await Promise.all([
      supabase.from("profiles").select("full_name").eq("id", userId).maybeSingle(),
      supabase.from("student_preferences").select("*").eq("user_id", userId).maybeSingle(),
      supabase.from("learning_tasks").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(100),
      supabase.from("learning_tasks").select("id", { count: "exact", head: true }).eq("user_id", userId),
      supabase.from("learning_tasks").select("id", { count: "exact", head: true }).eq("user_id", userId).not("completed_at", "is", null),
      supabase.from("user_stats").select("xp,current_streak,longest_streak,tests_taken").eq("user_id", userId).maybeSingle(),
      supabase.from("test_attempts").select("id,exam_name,score,max_score,created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(5),
    ] as const);
    if (results.some((result) => result.error)) throw new Error("Your workspace could not be loaded. Please retry.");
    const [profile, preferences, tasks, total, completed, stats, attempts] = results;
    return { fullName: profile.data?.full_name ?? "", preferences: preferences.data, tasks: tasks.data ?? [], totalTasks: total.count ?? 0, completedTasks: completed.count ?? 0, stats: stats.data, attempts: attempts.data ?? [] };
  });

export const saveStudentProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => studentProfileSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { full_name, ...preferences } = data;
    const profile = await context.supabase.from("profiles").upsert({ id: context.userId, full_name });
    if (profile.error) throw new Error("Your name could not be saved. Please retry.");
    const saved = await context.supabase.from("student_preferences").upsert({ ...preferences, user_id: context.userId, onboarding_status: "completed" });
    if (saved.error) throw new Error("Your preferences could not be saved. Please retry.");
    return { saved: true };
  });

export const skipStudentOnboarding = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const existing = await context.supabase.from("student_preferences").select("onboarding_status").eq("user_id", context.userId).maybeSingle();
    if (existing.error) throw new Error("Your preferences could not be read. Please retry.");
    if (existing.data?.onboarding_status === "completed") return { saved: true };
    const result = await context.supabase.from("student_preferences").upsert({ user_id: context.userId, onboarding_status: "skipped" });
    if (result.error) throw new Error("This step could not be skipped. Please retry.");
    return { saved: true };
  });

export const addLearningTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => taskSchema.parse(input))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.from("learning_tasks").insert({ ...data, user_id: context.userId }).select("id").single();
    if (result.error) throw new Error("Your task could not be saved. Please retry.");
    return result.data;
  });

export const updateLearningTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid(), completed: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.from("learning_tasks").update({ completed_at: data.completed ? new Date().toISOString() : null }).eq("id", data.id).eq("user_id", context.userId).select("id").maybeSingle();
    if (result.error || !result.data) throw new Error("This task could not be updated.");
    return { saved: true };
  });

export const deleteLearningTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.from("learning_tasks").delete().eq("id", data.id).eq("user_id", context.userId).select("id").maybeSingle();
    if (result.error || !result.data) throw new Error("This task could not be deleted.");
    return { deleted: true };
  });