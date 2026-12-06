import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PageShell, PageHeader } from "@/components/PageShell";
import { RequireAuth } from "@/components/RequireAuth";
import { StudentProfileForm } from "@/components/StudentProfileForm";
import { Button } from "@/components/ui/button";
import { LogOut, Loader2, RefreshCw } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useStudentWorkspace } from "@/hooks/useStudentWorkspace";
import { studentDefaults } from "@/lib/student-defaults";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [
    { title: "Student Profile — Nexoras" },
    { name: "description", content: "Manage your private Nexoras student profile, learning interests and career goals." },
    { property: "og:title", content: "Student Profile — Nexoras" },
    { property: "og:description", content: "Your learning preferences, skills and goals in one private student profile." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <RequireAuth><Profile /></RequireAuth>,
});

function Profile() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const workspace = useStudentWorkspace();
  const data = workspace.data;
  const name = data?.fullName || String(user?.user_metadata?.['full_name'] ?? "");
  return <PageShell>
    <PageHeader eyebrow="Private student profile" title={name || "Your profile"} />
    <section className="mx-auto max-w-4xl px-4 py-10 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div className="min-w-0"><p className="break-all text-sm text-muted-foreground">{user?.email}</p><p className="mt-1 text-sm font-medium text-accent">Free access</p></div>
        <Button variant="outline" onClick={async () => { await signOut(); await navigate({ to: "/login", replace: true }); }}><LogOut className="h-4 w-4" /> Sign out</Button>
      </div>
      {workspace.isPending ? <p role="status" className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Loading your profile…</p> : workspace.isError || !data ? <div role="alert"><p>Your profile could not be loaded.</p><Button variant="outline" className="mt-3" onClick={() => workspace.refetch()}><RefreshCw className="h-4 w-4" /> Retry</Button></div> : <StudentProfileForm key={user?.id} initial={studentDefaults(name, data.preferences)} />}
    </section>
  </PageShell>;
}
