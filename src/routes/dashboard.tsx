import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { PageShell } from "@/components/PageShell";
import { RequireAuth } from "@/components/RequireAuth";
import { StudentProfileForm } from "@/components/StudentProfileForm";
import { useAuth } from "@/hooks/useAuth";
import { useStudentWorkspace } from "@/hooks/useStudentWorkspace";
import { studentDefaults } from "@/lib/student-defaults";
import { addLearningTask, updateLearningTask, deleteLearningTask, skipStudentOnboarding } from "@/lib/student.functions";
import { taskProgress } from "@/lib/student-schema";
import { Calendar, Brain, Target, BookOpen, Sparkles, Plus, ArrowRight, Flame, Trophy, Loader2, Trash2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { BuildathonAnnouncement } from "@/components/BuildathonAnnouncement";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [ { title: "Student Dashboard — Nexoras" }, { name: "description", content: "Your saved learning tasks, student goals and recorded exam progress on Nexoras." }, { property: "og:title", content: "Student Dashboard — Nexoras" }, { property: "og:description", content: "Follow your own learning tasks and real recorded progress." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }),
  component: () => <RequireAuth><Dashboard /></RequireAuth>,
});

function Dashboard() {
  const { user } = useAuth();
  const workspace = useStudentWorkspace();
  const queries = useQueryClient();
  const add = useServerFn(addLearningTask);
  const update = useServerFn(updateLearningTask);
  const remove = useServerFn(deleteLearningTask);
  const skip = useServerFn(skipStudentOnboarding);
  const [newTask, setNewTask] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [due, setDue] = useState("");
  const data = workspace.data;
  const name = data?.fullName || String(user?.user_metadata?.['full_name'] ?? "Student");
  async function mutate(action: () => Promise<unknown>) {
    if (busy) return;
    setBusy(true);
    try { await action(); await queries.invalidateQueries({ queryKey: ["student-workspace"] }); }
    catch { toast.error("Your changes could not be saved. Please retry."); }
    finally { setBusy(false); }
  }
  return <PageShell><BuildathonAnnouncement /><div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
      <div className="min-w-0"><p className="text-sm text-muted-foreground">Your workspace · Free access</p><h1 className="mt-2 break-words font-display text-3xl font-bold">Welcome, {name}</h1></div>
      <Button asChild><Link to="/chat"><Brain className="h-4 w-4" /> Ask AI Mentor</Link></Button>
    </header>
    <nav aria-label="Student workspace" className="flex gap-2 overflow-x-auto border-b border-border py-4">
      {([ ["/dashboard", "Dashboard"], ["/tools", "Study Centre"], ["/roadmaps", "Career Hub"], ["/practice-history", "Practice analytics"], ["/achievements", "Achievements"], ["/profile", "Profile"] ] as const).map(([to, label]) => <Button asChild key={to} variant={to === "/dashboard" ? "secondary" : "ghost"} size="sm" className="shrink-0"><Link to={to}>{label}</Link></Button>)}
    </nav>
    {workspace.isPending ? <p role="status" className="flex gap-2 py-12"><Loader2 className="h-5 w-5 animate-spin" /> Loading your workspace…</p> : workspace.isError || !data ? <div role="alert" className="py-12"><p>Your workspace could not be loaded.</p><Button onClick={() => workspace.refetch()} className="mt-4" variant="outline"><RefreshCw className="h-4 w-4" /> Retry</Button></div> : <>
      <section aria-label="Recorded exam progress" className="grid gap-4 py-6 sm:grid-cols-2 lg:grid-cols-4">
        {[ { icon: Sparkles, label: "Recorded XP", value: data.stats?.xp ?? 0 }, { icon: Flame, label: "Recorded streak", value: `${data.stats?.current_streak ?? 0} days` }, { icon: Trophy, label: "Tests saved", value: data.stats?.tests_taken ?? 0 }, { icon: Target, label: "Tasks completed", value: `${data.completedTasks}/${data.totalTasks}` } ].map(item => <div key={item.label} className="glass rounded-lg p-5"><item.icon className="h-5 w-5 text-accent" /><p className="mt-3 text-sm text-muted-foreground">{item.label}</p><p className="mt-1 font-display text-2xl font-bold">{item.value}</p></div>)}
      </section>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-xl font-semibold">Learning tasks</h2><Button onClick={() => setNewTask(true)} size="sm"><Plus className="h-4 w-4" /> Add task</Button></div>
          <p className="mt-2 text-sm text-muted-foreground">{data.totalTasks ? `${taskProgress(data.totalTasks, data.completedTasks)}% of your tasks completed · self-tracked` : "No learning tasks yet."}</p>
          <ul className="mt-5 divide-y divide-border">
            {data.tasks.map(task => <li key={task.id} className="flex items-center gap-3 py-4">
              <Checkbox aria-label={`Complete ${task.title}`} checked={Boolean(task.completed_at)} disabled={busy} onCheckedChange={checked => mutate(() => update({ data: { id: task.id, completed: checked === true } }))} />
              <div className="min-w-0 flex-1"><p className={`break-words text-sm ${task.completed_at ? "text-muted-foreground line-through" : "font-medium"}`}>{task.title}</p><p className="mt-1 text-xs text-muted-foreground">{task.subject}{task.subject && task.due_date ? " · " : ""}{task.due_date ? `Due ${task.due_date}` : ""}</p></div>
              <Button size="icon" variant="ghost" title="Delete task" aria-label={`Delete ${task.title}`} disabled={busy} onClick={() => mutate(() => remove({ data: { id: task.id } }))}><Trash2 className="h-4 w-4" /></Button>
            </li>)}
          </ul>
          {data.totalTasks > 100 && <p className="mt-3 text-xs text-muted-foreground">Showing your latest 100 tasks; totals include all tasks.</p>}
          <section className="mt-10 border-t border-border pt-6"><h2 className="font-display text-xl font-semibold">Recent tests</h2>{data.attempts.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No saved tests yet.</p> : <ul className="mt-3 divide-y divide-border">{data.attempts.map(attempt => <li key={attempt.id} className="flex justify-between gap-3 py-3 text-sm"><span>{attempt.exam_name}</span><span className="shrink-0 font-medium">{attempt.score}/{attempt.max_score}</span></li>)}</ul>}<Button asChild variant="outline" className="mt-4"><Link to="/mock-tests"><BookOpen className="h-4 w-4" /> Open mock tests</Link></Button></section>
        </section>
        <aside className="space-y-8">
          <section className="border-b border-border pb-6"><h2 className="font-display text-lg font-semibold">Current goal</h2><p className="mt-3 break-words text-sm leading-relaxed text-muted-foreground">{data.preferences?.long_term_goal || "No goal set yet."}</p><Button asChild variant="ghost" className="mt-3"><Link to="/profile">Edit profile <ArrowRight className="h-4 w-4" /></Link></Button></section>
          <section><h2 className="font-display text-lg font-semibold">Continue learning</h2><div className="mt-3 grid gap-2">{([ ["/custom-practice", "Chapter practice"], ["/mock-interview", "Interview practice"], ["/resume", "Your resume"], ["/presentations", "Presentation Studio"], ["/tools", "Study planner"] ] as const).map(([to, label]) => <Button key={to} asChild variant="outline" className="justify-between"><Link to={to}>{label}<ArrowRight className="h-4 w-4" /></Link></Button>)}</div></section>
        </aside>
      </div>
      <Dialog open={!dismissed && (!data.preferences || data.preferences.onboarding_status === "pending")} onOpenChange={open => { if (!open) setDismissed(true); }}><DialogContent className="max-h-[90dvh] max-w-3xl overflow-y-auto"><DialogTitle>Welcome to your Nexoras workspace</DialogTitle><DialogDescription>Your student profile is private. Optional details can be added later.</DialogDescription><StudentProfileForm initial={studentDefaults(name, data.preferences)} onSaved={() => setDismissed(true)} /><Button variant="ghost" disabled={busy} onClick={() => mutate(async () => { await skip(); setDismissed(true); })}>Skip for now</Button></DialogContent></Dialog>
    </>}
    <Dialog open={newTask} onOpenChange={setNewTask}><DialogContent><DialogTitle>Add learning task</DialogTitle><DialogDescription>Choose your next study step.</DialogDescription><form className="space-y-4" onSubmit={e => { e.preventDefault(); void mutate(async () => { await add({ data: { title, subject, due_date: due || null } }); setNewTask(false); setTitle(""); setSubject(""); setDue(""); }); }}><label className="block space-y-2 text-sm"><span>Task</span><Input required maxLength={200} value={title} onChange={e => setTitle(e.target.value)} /></label><label className="block space-y-2 text-sm"><span>Subject (optional)</span><Input maxLength={100} value={subject} onChange={e => setSubject(e.target.value)} /></label><label className="block space-y-2 text-sm"><span>Due date (optional)</span><Input type="date" value={due} onChange={e => setDue(e.target.value)} /></label><Button type="submit" disabled={busy || !title.trim()}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Calendar className="h-4 w-4" />} Save task</Button></form></DialogContent></Dialog>
  </div></PageShell>;
}
