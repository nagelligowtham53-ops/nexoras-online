import { z } from "zod";
import { BUILDATHON } from "./buildathon";

export const SCREENSHOT_BUCKET = "buildathon-screenshots";
export const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024;
export function submissionsClosed(now: number) { return now >= Date.parse(BUILDATHON.submissionDeadline); }
const text = (min: number, max: number) => z.string().trim().min(min, `Enter at least ${min} characters.`).max(max);
const httpsUrl = z.string().trim().max(1000).url("Enter a valid HTTPS link.").refine((url) => { const u = new URL(url); return u.protocol === "https:" && !u.username && !u.password; }, "Use an HTTPS link without credentials.");
const optionalUrl = z.union([z.literal(""), httpsUrl]);
export const projectSchema = z.object({
  title: text(3, 150), description: text(30, 3000), problem: text(30, 3000), solution: text(30, 4000),
  technologies: text(2, 1000), ai_tools: text(2, 2000), contribution: text(30, 3000),
  screenshots: z.array(z.string().regex(/^[a-f0-9-]{36}\/[a-f0-9-]{36}\.(png|jpg|webp)$/)).min(1, "Upload at least one screenshot.").max(5).refine((items) => new Set(items).size === items.length, "Do not repeat screenshots."),
  demo_url: httpsUrl, demo_seconds: z.number().int().min(120, "Demo must be at least 2 minutes.").max(180, "Demo must be no longer than 3 minutes."),
  website_url: optionalUrl, github_url: optionalUrl.refine((url) => !url || new URL(url).hostname === "github.com", "Use a github.com repository link."),
  originality: z.literal(true, { error: "Confirm your original contribution." }), ai_disclosure: z.literal(true, { error: "Confirm your AI disclosure." }),
});
export type ProjectInput = z.infer<typeof projectSchema>;
export const saveProjectSchema = z.object({ project: projectSchema, final: z.boolean(), version: z.number().int().min(0) });
export const reviewProjectSchema = z.object({ id: z.string().uuid(), version: z.number().int().positive(), status: z.enum(["Approved", "Rejected", "Corrections requested"]), note: text(10, 1000) });
export function screenshotFormat(bytes: Uint8Array): "png" | "jpg" | "webp" | null {
  if ([137,80,78,71,13,10,26,10].every((value, index) => bytes[index] === value)) return "png";
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "jpg";
  if (String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "webp";
  return null;
}
export function validateScreenshot(file: Pick<File, "size" | "type">) {
  if (!file.size || file.size > MAX_SCREENSHOT_BYTES) throw new Error("Screenshots must be between 1 byte and 5 MB.");
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw new Error("Choose a PNG, JPEG or WebP screenshot.");
}
