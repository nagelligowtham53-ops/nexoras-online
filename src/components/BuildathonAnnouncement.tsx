import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Sparkles } from "lucide-react";

export function BuildathonAnnouncement() {
  return (
    <aside aria-label="AI Buildathon announcement" className="mx-auto max-w-7xl px-4 pt-6 lg:px-8">
      <Link to="/competitions/ai-buildathon-2027" className="buildathon-announcement flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-secondary/60 px-5 py-4 focus-visible:outline-2 focus-visible:outline-ring">
        <span className="flex min-w-0 items-center gap-3"><Sparkles aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" /><span><span className="block font-display font-semibold">NEXORAS AI BUILDATHON 2027</span><span className="block text-sm text-muted-foreground">Build AI. Solve Problems. Showcase Your Innovation.</span></span></span>
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">Explore Competition <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></span>
      </Link>
    </aside>
  );
}