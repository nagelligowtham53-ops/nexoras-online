import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHeader } from "@/components/PageShell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/competitions/ai-buildathon-2027_/rules")({
  head: () => ({
    meta: [
      { title: "Buildathon 2027 Rules & Guidelines | Nexoras" },
      { name: "description", content: "Review student eligibility, original project requirements, judging criteria, dates, privacy and Amazon Gift Card reward guidelines for Nexoras AI Buildathon 2027." },
      { property: "og:title", content: "Nexoras AI Buildathon 2027 — Rules & Guidelines" },
      { property: "og:description", content: "Free online entry, original contributions, transparent judging and participant privacy. Registration rules version 2027-registration-v1. Gift-card values remain to be announced." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://nexoras.online/competitions/ai-buildathon-2027/rules" }],
  }),
  component: BuildathonRules,
});

function BuildathonRules() {
  const sections = [
    ["A. Eligibility", "Open to students in Classes 9–12 and college students. Participate individually or in a team of up to three. Entries containing participants under 18 remain pending. Each minor’s parent or guardian must contact the official organizer email with the registration ID, participant name and permission to participate; the organizer verifies consent before accepting the entry."],
    ["B. Registration", "Registration is free. The deadline is 8 January 2027 (IST). Provide accurate information. Each accepted registration will receive a unique registration ID; this ID is not an authentication credential. Registration does not mean a project has been submitted. Registration is open through the secure registration form. Sign in with a verified account email. One entry is allowed per account."],
    ["C. Project requirements", "Projects must be original or clearly explain their original contributions. You must have permission to use submitted assets. Plagiarism and copied projects without attribution are prohibited. AI assistance is permitted if disclosed; explain which parts you created yourself. Harmful, privacy-invasive or unlawful projects are prohibited. No paid AI subscription is compulsory."],
    ["D. Project submission", "The final submission deadline is 10 January 2027 at 11:59 PM IST. Include the project title and description, the problem being solved, your proposed solution, technologies and AI tools used, screenshots and a 2–3 minute demo video. Include a website or GitHub link if available. Submission functionality is being prepared."],
    ["E. Judging criteria", "Innovation and originality: 25 points. Real-world usefulness: 25 points. Technical execution: 20 points. Creativity and design: 15 points. Presentation and explanation: 15 points. Total: 100 points."],
    ["F. Judging and results", "Judges evaluate eligible completed submissions fairly and consistently. Official results are scheduled for 15 January 2027 at 10:00 AM IST. Only the authorized administrator can confirm final rankings and publish results. Reaching the announcement time does not automatically publish results. The top ten eligible entries will be recognized, without fabricated scores or ranks. Tied totals are compared by innovation and originality, real-world usefulness, technical execution, creativity and design, then presentation and explanation. Judges document and resolve any remaining tie before the administrator confirms final rankings."],
    ["G. Certificates", "Every eligible participant completing the required submission receives participation recognition. The top ten receive finalist recognition and the first three winners receive achievement certificates. Certificates will have unique IDs, the authorized organizer signature and verification QR codes. Certificates do not claim government accreditation or academic credit. Certificate issuing and verification are not available yet."],
    ["H. Amazon Gift Card rewards", "First prize: Amazon Gift Card worth ₹xxx. Second prize: Amazon Gift Card worth ₹xxx. Third prize: Amazon Gift Card worth ₹xxx. Total prize value: ₹xxx. These values are placeholders; actual amounts are to be announced. Rewards are not cash payments and no cash alternatives are offered. Gift cards are delivered electronically to verified winners through their registered email addresses. Delivery statuses will be Pending Verification, Verified and Gift Card Delivered. No bank account details, UPI IDs or payment information will be collected. Applicable Amazon Gift Card terms and verified claiming instructions remain to be finalized before rewards are distributed."],
    ["I. Privacy and consent", "Only necessary participant information will be collected. Private email addresses, phone numbers and student IDs will never appear on public results. Public display of names, photos or projects requires appropriate consent. Registration requires acceptance of these registration rules (2027-registration-v1), accurate eligibility declarations and consent to private processing. No public showcasing permission is granted by registering. For corrections, email the organizer from your registered account email and include your registration ID. Each minor’s guardian must email permission to the organizer; entries remain pending until organizer verification."],
    ["J. Recognition and responsible participation", "Beginners are welcome. Permitted AI and no-code tools may be used if disclosed and your contribution is explained. Participation, awards and certificates do not guarantee jobs, internships, placements or academic credit."],
  ];
  return <PageShell>
    <PageHeader eyebrow="NEXORAS AI BUILDATHON 2027" title="Rules & Guidelines" description="Know the expectations before you begin. Registration rules version 2027-registration-v1. Gift-card values remain to be announced." />
    <section className="mx-auto max-w-4xl px-4 py-10 lg:px-8">
      <div className="mb-8 rounded-xl border border-primary/30 bg-secondary/40 p-5"><p className="font-semibold">Registration rules — version 2027-registration-v1</p><p className="mt-2 text-sm text-muted-foreground">Registration is open through the secure registration form. Prize amounts remain placeholders and are not promised monetary values. Submissions, certificates and prize claims are not available yet.</p></div>
      <div className="space-y-3">{sections.map(([title, description]) => <details key={title} className="rounded-xl border border-border bg-card p-5"><summary className="cursor-pointer font-semibold focus-visible:outline-2 focus-visible:outline-ring">{title}</summary><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{description}</p></details>)}</div>
      <aside className="mt-8 rounded-xl border border-border bg-card p-5"><h2 className="text-lg font-semibold">Official competition contact</h2><p className="mt-2 text-sm text-muted-foreground">For registration corrections, rules questions and verified gift-card claims, contact the organizer. Do not send bank details, UPI IDs or payment information.</p><a className="mt-3 inline-block break-all text-sm text-primary underline" href="mailto:nagelligowtham53@gmail.com">nagelligowtham53@gmail.com</a><p className="mt-2 text-xs text-muted-foreground">Only claim a reward after the organizer confirms your published result and verifies your eligibility.</p></aside>
      <Button asChild variant="outline" className="mt-8"><Link to="/competitions/ai-buildathon-2027">Back to Competition</Link></Button>
    </section>
  </PageShell>;
}