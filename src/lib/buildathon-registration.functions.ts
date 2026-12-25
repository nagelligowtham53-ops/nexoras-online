import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { buildathonRegistrationSchema, guardianVerificationRequired, registrationTermsVersion } from "./buildathon-registration";
import { registrationClosed } from "./buildathon";

export const getBuildathonRegistration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data, error } = await context.supabase.from("buildathon_registrations").select("*").eq("user_id", context.userId).maybeSingle();
    if (error) throw new Error("Your registration could not be loaded. Please retry.");
    return data;
  });

export const registerForBuildathon = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => buildathonRegistrationSchema.parse(input))
  .handler(async ({ data, context }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const existing = await context.supabase.from("buildathon_registrations").select("*").eq("user_id", context.userId).maybeSingle();
    if (existing.error) throw new Error("Registration could not be checked. Please retry.");
    if (existing.data) return existing.data;
    if (registrationClosed(Date.now())) throw new Error("Registration closed on 8 January 2027 IST.");
    const token = getRequestHeader("authorization")?.replace(/^Bearer /, "");
    const { data: auth, error: authError } = await context.supabase.auth.getUser(token);
    if (authError || !auth.user?.email || !auth.user.email_confirmed_at) throw new Error("Verify your account email before registering, then return here.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const saved = await supabaseAdmin.from("buildathon_registrations").insert({
      ...data, user_id: context.userId, email: auth.user.email,
      terms_version: registrationTermsVersion,
      status: guardianVerificationRequired(data) ? "Pending guardian verification" : "Registered",
    }).select("*").single();
    if (saved.error?.code === "23505") {
      const retry = await context.supabase.from("buildathon_registrations").select("*").eq("user_id", context.userId).single();
      if (retry.data) return retry.data;
    }
    if (saved.error || !saved.data) throw new Error(registrationClosed(Date.now()) ? "Registration has closed." : "Your entry could not be saved. Please retry; retries will not create duplicate entries.");
    return saved.data;
  });

export const listBuildathonRegistrations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ page: z.number().int().min(0).max(10000) }).parse(input))
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Organizer access required.");
    const result = await context.supabase.from("buildathon_registrations").select("*", { count: "exact" }).order("created_at", { ascending: false }).order("id").range(data.page * 25, data.page * 25 + 24);
    if (result.error) throw new Error("Registrations could not be loaded. Please retry.");
    return { rows: result.data ?? [], total: result.count ?? 0 };
  });

export const verifyBuildathonGuardian = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid(), note: z.string().trim().min(10, "Describe the guardian email confirmation.").max(500) }).parse(input))
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Organizer access required.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const result = await supabaseAdmin.from("buildathon_registrations").update({ status: "Registered", guardian_verified_by: context.userId, guardian_verified_at: new Date().toISOString(), guardian_verification_note: data.note }).eq("id", data.id).eq("status", "Pending guardian verification").select("id").maybeSingle();
    if (result.error || !result.data) throw new Error("This entry is no longer pending or could not be verified. Refresh the list.");
    return { verified: true };
  });