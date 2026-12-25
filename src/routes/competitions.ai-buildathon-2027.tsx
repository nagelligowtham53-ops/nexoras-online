import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Brain, Code2, Globe2, Lightbulb, Trophy, Users, ShieldCheck } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { BUILDATHON, buildathonTracks, countdown, registrationClosed } from "@/lib/buildathon";

export const Route = createFileRoute("/competitions/ai-buildathon-2027")({
  head: () => ({
    meta: [
      { title: "NEXORAS AI BUILDATHON 2027 | Free Online Student Competition" },
      { name: "description", content: "Build an original AI app, website or coding project. A free online competition for school and college students, with results on 15 January 2027." },
      { property: "og:title", content: "NEXORAS AI BUILDATHON 2027" },
      { property: "og:description", content: "Build AI. Solve Problems. Showcase Your Innovation. Explore the tracks, dates and student participation guidelines." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://nexoras.online/competitions/ai-buildathon-2027" }],
  }),
  component: BuildathonOverview,
});

function BuildathonOverview() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = setInterval(update, 30_000);
    return () => clearInterval(timer);
  }, []);
  const closed = now !== null && registrationClosed(now);
  const icons = [Brain, Globe2, Code2];
  return (
    <PageShell>
      <div className="buildathon-event">
        <section className="relative overflow-hidden border-b border-border">
          <div aria-hidden="true" className="buildathon-grid pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-7xl px-4 py-14 lg:px-8 lg:py-20">
            <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">← Back to Nexoras</Link>
            <div className="mt-10 grid items-center gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
              <div className="buildathon-enter min-w-0">
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-primary"><span className="h-1.5 w-1.5 rounded-full bg-primary" /> Free · Online · Student innovation</span>
                <p className="mt-7 font-display text-sm font-semibold tracking-[0.25em] text-muted-foreground">NEXORAS PRESENTS</p>
                <h1 className="mt-3 font-display text-5xl font-bold leading-tight tracking-tight sm:text-7xl">AI BUILDATHON <span className="text-gradient">2027</span></h1>
                <p className="mt-5 text-xl font-medium">Build AI. Solve Problems.<br />Showcase Your Innovation.</p>
                <p className="mt-5 max-w-lg leading-relaxed text-muted-foreground">Your next big idea starts with a small first step. Create an original AI project, learn by building, and share what you made.</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  {closed || now === null ? <Button disabled size="lg">{closed ? "REGISTRATION CLOSED" : "Checking registration…"}</Button> : <Button asChild size="lg"><Link to="/competitions/ai-buildathon-2027/register">Register for free <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button>}
                  <Button asChild variant="outline" size="lg"><Link to="/competitions/ai-buildathon-2027/rules">Read Rules & Guidelines <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button>
                  <Button asChild variant="outline" size="lg"><Link to="/competitions/ai-buildathon-2027/submit">Submit your project</Link></Button>
                </div>
                <p id="registration-readiness" className="mt-3 text-sm text-muted-foreground">{closed ? "The registration deadline has passed." : "Registration is open. Sign in with a verified email to save your private entry. Participants under 18 require guardian-email verification."}</p>
              </div>
              <div className="rounded-3xl border border-primary/25 bg-card p-6 shadow-elegant sm:p-8">
                <div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">The event at a glance</span><Trophy aria-hidden="true" className="h-5 w-5 text-primary" /></div>
                <dl className="mt-5 divide-y divide-border">
                  {[["Registration", "Free"], ["Where", "Online"], ["Who", "Classes 9–12 & college students"], ["Team size", "Individual or up to 3"], ["Registration deadline", "8 January 2027 · IST"], ["Submission deadline", "10 January 2027 · 11:59 PM IST"], ["Official results", "15 January 2027 · 10:00 AM IST"]].map(([label, value]) => <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-4 py-3 text-sm"><dt className="text-muted-foreground">{label}</dt><dd className="text-right font-medium">{value}</dd></div>)}
                </dl>
                <div className="mt-5 rounded-xl bg-secondary/60 p-4"><p className="font-semibold">Amazon Gift Card rewards</p><ul className="mt-2 space-y-1 text-sm"><li>First prize: ₹xxx</li><li>Second prize: ₹xxx</li><li>Third prize: ₹xxx</li><li>Total prize value: ₹xxx</li></ul><p className="mt-2 text-xs text-muted-foreground">₹xxx is a placeholder; actual amounts are to be announced. For verified winners only. No cash alternatives.</p></div>
              </div>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs uppercase tracking-widest text-muted-foreground">Registration deadline countdown</p><p data-testid="registration-countdown" className="mt-2 font-display text-3xl font-semibold tabular-nums">{now === null ? "8 January 2027" : closed ? "REGISTRATION CLOSED" : countdown(BUILDATHON.registrationClosesAt, now)}</p></div>
              <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs uppercase tracking-widest text-muted-foreground">Results announcement countdown</p><p data-testid="results-countdown" className="mt-2 font-display text-3xl font-semibold tabular-nums">{now === null ? "15 January 2027" : countdown(BUILDATHON.resultsAt, now)}</p><p className="mt-2 text-xs text-muted-foreground">Results appear only after administrator confirmation and publication.</p></div>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Choose your challenge</p>
          <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Three tracks. Unlimited possibilities.</h2>
          <p className="mt-3 text-muted-foreground">These are examples, not compulsory ideas. Original solutions are encouraged.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">{buildathonTracks.map((track, index) => {
            const Icon = icons[index] ?? Brain;
            return <article key={track.number} className="rounded-2xl border border-border bg-card p-6"><div className="flex items-center justify-between"><Icon aria-hidden="true" className="h-7 w-7 text-primary" /><span className="font-mono text-sm text-muted-foreground">TRACK {track.number}</span></div><h3 className="mt-5 text-xl font-semibold">{track.title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{track.description}</p><ul className="mt-5 space-y-2">{track.examples.map((example) => <li key={example} className="flex gap-2 text-sm"><span aria-hidden="true" className="text-primary">↗</span>{example}</li>)}</ul></article>;
          })}</div>
        </section>
        <section className="mx-auto max-w-7xl px-4 pb-16 lg:px-8">
          <h2 className="font-display text-3xl font-bold">WHY SHOULD YOU PARTICIPATE?</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[
            ["Practical Experience", "Learn by creating a real project, not only studying theory."],
            ["Innovation", "Turn your ideas into useful AI applications and websites."],
            ["Portfolio Building", "Show your completed project as evidence of your skills, subject to the rules and your contribution."],
            ["Problem Solving", "Explore how technology can address real-world challenges."],
            ["Teamwork", "Collaborate, explain your ideas and learn from other students."],
            ["Recognition & Confidence", "Present what you built. Eligible completed submissions qualify for participation certificates; finalists and winners receive additional recognition."],
          ].map(([title, description]) => <article key={title} className="rounded-xl border border-border p-5"><h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p></article>)}</div>
          <div className="mt-8 rounded-3xl border border-primary/25 bg-secondary/40 p-8"><Lightbulb aria-hidden="true" className="h-7 w-7 text-primary" /><h2 className="mt-4 text-2xl font-bold">YOUR IDEA CAN BECOME SOMETHING REAL.</h2><p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">Beginners are welcome. Advanced programming knowledge is not compulsory. Use permitted AI and no-code tools, disclose their use, and explain what you created yourself. No paid AI subscription is compulsory.</p><p className="mt-3 text-sm text-muted-foreground">Participation does not guarantee jobs, internships, placements or academic credit.</p></div>
        </section>
        <section id="guidelines" className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-16 lg:px-8">
          <div className="flex items-center gap-3"><ShieldCheck aria-hidden="true" className="h-6 w-6 text-primary" /><h2 className="text-3xl font-bold">Rules & Guidelines</h2></div>
          <p className="mt-3 text-muted-foreground">Registration rules are available for acceptance. Gift-card amounts remain to be announced.</p>
          <div className="mt-6 space-y-3">{[
            ["Eligibility & registration", "Open to Classes 9–12 and college students, individually or in teams of up to three. Entry is free and registration closes on 8 January 2027. Minors need appropriate parent or guardian consent. Provide accurate information; registration is separate from project submission."],
            ["Original work & responsible AI", "Explain your original contribution, attribute sources and disclose AI assistance. Use only assets you have permission to use. Plagiarism and harmful, privacy-invasive or unlawful projects are prohibited."],
            ["Project submission", "Submit by 10 January 2027 at 11:59 PM IST. Include a project title, description, problem and solution, technologies and AI tools used, screenshots and a 2–3 minute demonstration video. Include a website or GitHub link if available."],
            ["Judging · 100 points", "Innovation and originality: 25. Real-world usefulness: 25. Technical execution: 20. Creativity and design: 15. Presentation and explanation: 15. Judges evaluate eligible completed submissions. Tied totals are compared by originality, usefulness, technical execution, design, then presentation. Judges resolve any remaining tie before publication."],
            ["Results & recognition", "Official results are scheduled for 15 January 2027 at 10:00 AM IST and require authorized administrator publication. No ranks or scores are automatically assigned. Eligible completed submissions receive participation certificates; top ten receive finalist recognition and the first three receive achievement certificates. Certificates do not claim accreditation or academic credit."],
            ["Gift card rewards & privacy", "The first three verified winners receive Amazon Gift Cards, not cash. Values remain to be announced and gift-card claiming terms are not finalized. No bank details, UPI IDs or payment information will be collected for prize distribution. Private emails, phone numbers and student IDs will not be published. Public showcasing requires separate consent."],
          ].map(([title, description]) => <details key={title} className="rounded-xl border border-border bg-card p-5"><summary className="cursor-pointer font-semibold focus-visible:outline-2 focus-visible:outline-ring">{title}</summary><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{description}</p></details>)}</div>
        </section>
        <section className="mx-auto max-w-7xl px-4 pb-20 lg:px-8"><div className="rounded-3xl border border-border bg-card p-8 text-center"><Users aria-hidden="true" className="mx-auto h-7 w-7 text-primary" /><h2 className="mt-4 text-2xl font-bold">THE FUTURE IS ABOUT TO BE REVEALED!</h2><p className="mt-3 text-muted-foreground">The top 10 leaderboard will be revealed on 15 January 2027 at 10:00 AM IST, after the organizer publishes verified results.</p><p className="mt-3 text-sm text-muted-foreground">There are no published results or participant entries on this page.</p><Button asChild variant="outline" className="mt-6"><Link to="/mock-interview">Continue to AI Mock Interview <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></Button><p className="mt-6 text-sm text-muted-foreground">Official competition contact: <a href="mailto:nagelligowtham53@gmail.com" className="break-all text-primary underline">nagelligowtham53@gmail.com</a></p></div></section>
      </div>
    </PageShell>
  );
}