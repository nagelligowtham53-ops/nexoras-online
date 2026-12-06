import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { mentorContext } from "./mentor-context";

export async function authorizedMentorContext(request: Request, userId: string, url: string, key: string) {
  const supabase = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: request.headers.get("authorization") ?? "" } } });
  const [profile, preferences] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", userId).maybeSingle(),
    supabase.from("student_preferences").select("*").eq("user_id", userId).maybeSingle(),
  ]);
  if (profile.error || preferences.error) throw new Error("Student profile service is unavailable.");
  return mentorContext({ fullName: profile.data?.full_name ?? "", preferences: preferences.data });
}