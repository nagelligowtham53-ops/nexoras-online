import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { projectSchema, saveProjectSchema, reviewProjectSchema, screenshotFormat, validateScreenshot, SCREENSHOT_BUCKET, submissionsClosed } from "./buildathon-submission";

export const getBuildathonSubmission = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  setResponseHeader("Cache-Control", "private, no-store");
  const registration = await context.supabase.from("buildathon_registrations").select("*").eq("user_id", context.userId).maybeSingle();
  const submission = await context.supabase.from("buildathon_submissions").select("*").eq("user_id", context.userId).maybeSingle();
  if (registration.error || submission.error) throw new Error("Your project could not be loaded. Please retry.");
  if (submission.data?.email_sent_at && !submission.data.email_message_id) {
    const { refreshBuildathonEmailStatus } = await import('./buildathon-email.server')
    await refreshBuildathonEmailStatus(submission.data.id)
  }
  const parsed = submission.data ? projectSchema.safeParse(submission.data.project) : null;
  if (parsed && !parsed.success) throw new Error("The saved project needs organizer assistance.");
  const project = parsed?.success ? parsed.data : null;
  const screenshots = await Promise.all((project?.screenshots ?? []).map(async (path) => {
    const signed = await context.supabase.storage.from(SCREENSHOT_BUCKET).createSignedUrl(path, 600);
    return { path, url: signed.data?.signedUrl ?? "" };
  }));
  return { registration: registration.data, submission: submission.data, project, screenshots, closed: submissionsClosed(Date.now()) };
});

export const uploadBuildathonScreenshot = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => {
    if (!(input instanceof FormData)) throw new Error("Choose a screenshot.");
    const file = input.get("file");
    if (!(file instanceof File)) throw new Error("Choose a screenshot.");
    validateScreenshot(file); return input;
  }).handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    if (submissionsClosed(Date.now())) throw new Error("Project submissions closed on 10 January 2027, 11:59 PM IST.");
    const registration = await context.supabase.from("buildathon_registrations").select("status").eq("user_id", context.userId).maybeSingle();
    if (registration.error || registration.data?.status !== "Registered") throw new Error("Complete registration and guardian verification before uploading.");
    const token = getRequestHeader("authorization")?.replace(/^Bearer /, "");
    const auth = await context.supabase.auth.getUser(token);
    if (!auth.data.user?.email_confirmed_at || auth.error) throw new Error("Verify your account email first.");
    const existing = await context.supabase.from("buildathon_submissions").select("status").eq("user_id", context.userId).maybeSingle();
    if (existing.error || ["Approved", "Rejected"].includes(existing.data?.status ?? "")) throw new Error("Reviewed projects are locked.");
    const file = data.get("file") as File;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const format = screenshotFormat(bytes);
    const mime = format === "jpg" ? "image/jpeg" : `image/${format}`;
    if (!format || mime !== file.type) throw new Error("The file contents do not match a supported screenshot format.");
    const path = `${context.userId}/${crypto.randomUUID()}.${format}`;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const uploaded = await supabaseAdmin.storage.from(SCREENSHOT_BUCKET).upload(path, bytes, { contentType: mime, upsert: false });
    if (uploaded.error) throw new Error("Screenshot upload failed. Please retry.");
    const signed = await context.supabase.storage.from(SCREENSHOT_BUCKET).createSignedUrl(path, 600);
    if (signed.error || !signed.data) throw new Error("Screenshot saved but preview failed. Please retry the upload.");
    return { path, url: signed.data.signedUrl };
  });

export const saveBuildathonSubmission = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => saveProjectSchema.parse(input)).handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const token = getRequestHeader("authorization")?.replace(/^Bearer /, "");
    const auth = await context.supabase.auth.getUser(token);
    if (auth.error || !auth.data.user?.email_confirmed_at) throw new Error("Verify your account email before submitting.");
    const registration = await context.supabase.from("buildathon_registrations").select("status").eq("user_id", context.userId).maybeSingle();
    if (registration.error || registration.data?.status !== "Registered") throw new Error("A registered entry with completed guardian verification is required.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    for (const path of data.project.screenshots) {
      if (!path.startsWith(`${context.userId}/`)) throw new Error("Use only screenshots uploaded by your account.");
      const stored = await supabaseAdmin.storage.from(SCREENSHOT_BUCKET).info(path);
      if (stored.error || !stored.data) throw new Error("A screenshot is missing. Upload it again before saving.");
    }
    const saved = await supabaseAdmin.rpc("save_buildathon_submission", { p_user_id: context.userId, p_project: data.project, p_final: data.final, p_version: data.version });
    if (saved.error || !saved.data) {
      if (submissionsClosed(Date.now())) throw new Error("Project submissions closed on 10 January 2027, 11:59 PM IST.");
      if (saved.error?.message.includes("Version conflict")) throw new Error("Your project changed in another tab. Reload before editing.");
      if (saved.error?.message.includes("locked")) throw new Error("Reviewed projects are locked. Contact the organizer.");
      throw new Error("Your project could not be saved. Retry; the same entry keeps its submission ID.");
    }
    if (data.final) {
      const { sendBuildathonConfirmation } = await import("./buildathon-email.server");
      await sendBuildathonConfirmation(saved.data.id);
    }
    return saved.data;
  });

export const listBuildathonSubmissions = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ page: z.number().int().min(0).max(10000) }).parse(input)).handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Organizer access required.");
    const result = await context.supabase.from("buildathon_submissions").select("*, buildathon_registrations(full_name,email,registration_code,track)", { count: "exact" }).order("created_at", { ascending: false }).order("id").range(data.page * 25, data.page * 25 + 24);
    if (result.error) throw new Error("Submissions could not be loaded.");
    const rows = [];
    for (const row of result.data ?? []) {
      const project = projectSchema.parse(row.project);
      const screenshots = await Promise.all(project.screenshots.map(async (path) => { const signed = await context.supabase.storage.from(SCREENSHOT_BUCKET).createSignedUrl(path, 600); return { path, url: signed.data?.signedUrl ?? "" }; }));
      const reviews = await context.supabase.from("buildathon_submission_reviews").select("status,note,created_at").eq("submission_id", row.id).order("created_at", { ascending: false }).limit(10);
      if (reviews.error) throw new Error("Review history could not be loaded.");
      rows.push({ ...row, project, screenshots, reviews: reviews.data ?? [] });
    }
    return { rows, total: result.count ?? 0 };
  });

export const retryBuildathonConfirmation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input)).handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Organizer access required.");
    const { sendBuildathonConfirmation, refreshBuildathonEmailStatus } = await import("./buildathon-email.server");
    await refreshBuildathonEmailStatus(data.id);
    await sendBuildathonConfirmation(data.id);
    return { attempted: true };
  });

export const reviewBuildathonSubmission = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => reviewProjectSchema.parse(input)).handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Organizer access required.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const result = await supabaseAdmin.rpc("review_buildathon_submission", { p_id: data.id, p_reviewer: context.userId, p_status: data.status, p_note: data.note, p_version: data.version });
    if (result.error) throw new Error("Review could not be saved. Refresh the project and retry.");
    return { reviewed: true };
  });
