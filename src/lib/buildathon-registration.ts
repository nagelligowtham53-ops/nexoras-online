import { z } from "zod";

export const registrationTermsVersion = "2027-registration-v1";
export const educationLevels = ["Class 9", "Class 10", "Class 11", "Class 12", "College"] as const;
export const registrationTracks = ["AI App Building", "AI Website Creation", "AI Coding Challenge"] as const;
export const teammateSchema = z.object({
  name: z.string().trim().min(2, "Enter each teammate's full name.").max(100),
  education: z.enum(educationLevels),
  is_minor: z.boolean(),
});
export const buildathonRegistrationSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name.").max(100),
  institution: z.string().trim().min(2, "Enter your school or college.").max(160),
  education: z.enum(educationLevels),
  track: z.enum(registrationTracks),
  is_minor: z.boolean(),
  team_name: z.string().trim().max(100),
  teammates: z.array(teammateSchema).max(2, "A team may have at most three participants."),
  terms_accepted: z.literal(true, { error: "Accept the registration rules to continue." }),
  information_consent: z.literal(true, { error: "Consent to private registration processing to continue." }),
}).superRefine((data, ctx) => {
  if (data.teammates.length && data.team_name.length < 2) ctx.addIssue({ code: "custom", path: ["team_name"], message: "Enter a team name." });
  const names = [data.full_name, ...data.teammates.map((member) => member.name)].map((name) => name.replace(/\s+/g, " ").toLowerCase());
  if (new Set(names).size !== names.length) ctx.addIssue({ code: "custom", path: ["teammates"], message: "List each participant only once." });
});
export type RegistrationInput = z.infer<typeof buildathonRegistrationSchema>;
export function guardianVerificationRequired(data: Pick<RegistrationInput, "is_minor" | "teammates">) {
  return data.is_minor || data.teammates.some((member) => member.is_minor);
}