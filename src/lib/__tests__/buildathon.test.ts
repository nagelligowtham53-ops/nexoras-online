import { describe, expect, it } from "vitest";
import { BUILDATHON, countdown, registrationClosed, resultsCanBeShown } from "../buildathon";

describe("Buildathon organizer rules", () => {
  it("keeps registration deadline through 8 January IST and closes at midnight", () => {
    expect(registrationClosed(Date.parse("2027-01-08T23:59:59+05:30"))).toBe(false);
    expect(registrationClosed(Date.parse("2027-01-09T00:00:00+05:30"))).toBe(true);
  });
  it("uses the confirmed submission deadline", () => {
    expect(Date.parse(BUILDATHON.submissionDeadline)).toBe(Date.parse("2027-01-10T18:29:00Z"));
  });
  it("never reveals unpublished results after the countdown", () => {
    expect(resultsCanBeShown(Date.parse("2027-01-16T10:00:00+05:30"), false)).toBe(false);
  });
  it("never reveals results before the announced time even if published", () => {
    expect(resultsCanBeShown(Date.parse("2027-01-15T09:59:59+05:30"), true)).toBe(false);
  });
  it("permits published results at the official announcement time", () => {
    expect(resultsCanBeShown(Date.parse("2027-01-15T10:00:00+05:30"), true)).toBe(true);
  });
  it("clamps expired countdowns at zero", () => {
    expect(countdown(BUILDATHON.resultsAt, Date.parse("2027-01-16T00:00:00Z"))).toBe("0d 0h 0m");
  });
});