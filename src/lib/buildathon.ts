export const BUILDATHON = {
  name: "NEXORAS AI BUILDATHON 2027",
  registrationClosesAt: "2027-01-09T00:00:00+05:30",
  submissionDeadline: "2027-01-10T23:59:00+05:30",
  resultsAt: "2027-01-15T10:00:00+05:30",
} as const;

export function registrationClosed(now: number): boolean {
  return now >= Date.parse(BUILDATHON.registrationClosesAt);
}

export function resultsCanBeShown(now: number, published: boolean): boolean {
  return published && now >= Date.parse(BUILDATHON.resultsAt);
}

export function countdown(target: string, now: number): string {
  const minutes = Math.max(0, Math.ceil((Date.parse(target) - now) / 60_000));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  return `${days}d ${hours}h ${minutes % 60}m`;
}

export const buildathonTracks = [
  { number: "01", title: "AI App Building", description: "Turn a real-world problem into an application people can use.", examples: ["AI Study Planner", "AI Career Guidance Assistant", "AI Agriculture Assistant", "AI Doubt-Solving Application"] },
  { number: "02", title: "AI Website Creation", description: "Design a useful website with intelligence at its heart.", examples: ["AI Resume Feedback Website", "AI Interview Practice Platform", "AI Education Website", "AI Travel Planner"] },
  { number: "03", title: "AI Coding Challenge", description: "Explore an AI concept and explain how your solution works.", examples: ["AI Chatbot", "Text Summarizer", "Spam Classifier", "Image Classification Demonstration"] },
] as const;