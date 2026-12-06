import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const listMentorConversations = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const result = await context.supabase.from("mentor_conversations").select("id,title,updated_at").eq("user_id", context.userId).order("updated_at", { ascending: false }).limit(100);
  if (result.error) throw new Error("Your conversations could not be loaded.");
  return result.data;
});

export const readMentorConversation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const owned = await context.supabase.from("mentor_conversations").select("id").eq("id", data.id).eq("user_id", context.userId).maybeSingle();
    if (owned.error || !owned.data) throw new Error("This conversation is unavailable.");
    const result = await context.supabase.from("mentor_messages").select("id,role,content").eq("conversation_id", data.id).eq("user_id", context.userId).order("created_at", { ascending: true }).limit(200);
    if (result.error) throw new Error("Your messages could not be loaded.");
    return result.data.map(message => ({ id: message.id, role: message.role === "assistant" ? "assistant" as const : "user" as const, content: message.content }));
  });

export const createMentorConversation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ title: z.string().trim().min(1).max(120) }).parse(input))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.from("mentor_conversations").insert({ title: data.title, user_id: context.userId }).select("id").single();
    if (result.error) throw new Error("Your conversation could not be created.");
    return result.data;
  });

export const saveMentorMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ conversation_id: z.string().uuid(), id: z.string().uuid(), role: z.enum(["user", "assistant"]), content: z.string().min(1).max(250000) }).parse(input))
  .handler(async ({ data, context }) => {
    // Compound ownership FK and RLS both enforce that the conversation is the caller's.
    const saved = await context.supabase.from("mentor_messages").insert({ ...data, user_id: context.userId });
    if (saved.error && saved.error.code !== "23505") throw new Error("This message could not be saved.");
    const updated = await context.supabase.from("mentor_conversations").update({ updated_at: new Date().toISOString() }).eq("id", data.conversation_id).eq("user_id", context.userId);
    if (updated.error) throw new Error("Your conversation could not be updated.");
    return { saved: true };
  });

export const deleteMentorConversation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.from("mentor_conversations").delete().eq("id", data.id).eq("user_id", context.userId).select("id").maybeSingle();
    if (result.error || !result.data) throw new Error("This conversation could not be deleted.");
    return { deleted: true };
  });