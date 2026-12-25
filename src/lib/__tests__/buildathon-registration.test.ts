import { describe, expect, it } from "vitest";
import { buildathonRegistrationSchema, guardianVerificationRequired } from "../buildathon-registration";

const entry = { full_name: "Test Student", institution: "Test College", education: "College", track: "AI App Building", is_minor: false, team_name: "", teammates: [], terms_accepted: true, information_consent: true };
describe("Buildathon registration rules", () => {
  it("accepts eligible individual entries", () => { expect(buildathonRegistrationSchema.safeParse(entry).success).toBe(true); });
  it("rejects missing terms acceptance", () => { expect(buildathonRegistrationSchema.safeParse({ ...entry, terms_accepted: false }).success).toBe(false); });
  it("rejects missing information consent", () => { expect(buildathonRegistrationSchema.safeParse({ ...entry, information_consent: false }).success).toBe(false); });
  it("limits teams to three including the leader", () => { expect(buildathonRegistrationSchema.safeParse({ ...entry, team_name: "Team", teammates: Array.from({ length: 3 }, (_, i) => ({ name: `Member ${i}`, education: "College", is_minor: false })) }).success).toBe(false); });
  it("requires a team name for teammates", () => { expect(buildathonRegistrationSchema.safeParse({ ...entry, teammates: [{ name: "Other Student", education: "College", is_minor: false }] }).success).toBe(false); });
  it("rejects duplicate participant names", () => { expect(buildathonRegistrationSchema.safeParse({ ...entry, team_name: "Team", teammates: [{ name: "test student", education: "College", is_minor: false }] }).success).toBe(false); });
  it("holds an under-18 leader for guardian verification", () => { expect(guardianVerificationRequired({ is_minor: true, teammates: [] })).toBe(true); });
  it("holds a team containing any minor", () => { expect(guardianVerificationRequired({ is_minor: false, teammates: [{ name: "Other Student", education: "Class 12", is_minor: true }] })).toBe(true); });
  it("does not require guardian verification for adult-only entries", () => { expect(guardianVerificationRequired({ is_minor: false, teammates: [] })).toBe(false); });
  it("rejects ineligible education categories", () => { expect(buildathonRegistrationSchema.safeParse({ ...entry, education: "Class 8" }).success).toBe(false); });
});