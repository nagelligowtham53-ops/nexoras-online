import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { PageShell, PageHeader } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { listBuildathonRegistrations, verifyBuildathonGuardian } from "@/lib/buildathon-registration.functions";

export const Route = createFileRoute("/admin/buildathon")({
  head: () => ({ meta: [{ title: "Buildathon Registrations | Nexoras Organizer" }, { name: "description", content: "Private organizer review of Buildathon registrations and guardian verification." }, { name: "robots", content: "noindex,nofollow" }, { property: "og:title", content: "Nexoras Buildathon Organizer" }, { property: "og:description", content: "Private registration management." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Organizer,
});
function Organizer() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState(0);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();
  const list = useServerFn(listBuildathonRegistrations);
  const verify = useServerFn(verifyBuildathonGuardian);
  const entries = useQuery({ queryKey: ["buildathon-admin", user?.id, page], queryFn: () => list({ data: { page } }), enabled: !!user, retry: false });
  const mutation = useMutation({ mutationFn: verify, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["buildathon-admin"] }); queryClient.invalidateQueries({ queryKey: ["buildathon-registration"] }); } });
  return <PageShell><PageHeader eyebrow="ORGANIZER ONLY" title="Buildathon Registrations" description="Private entries · Verify guardian consent from the official organizer inbox before confirming." /><section className="mx-auto max-w-4xl space-y-5 px-4 py-10">
    <Link to="/competitions/ai-buildathon-2027" className="text-primary underline">Back to competition</Link>
    <Button asChild variant="outline"><Link to="/admin/buildathon-submissions">Review project submissions</Link></Button>
    {loading ? <p role="status">Checking access…</p> : !user ? <Button asChild><Link to="/login" search={{ redirect: "/admin/buildathon" }}>Sign in as organizer</Link></Button> : entries.isPending ? <p role="status">Loading registrations…</p> : entries.isError ? <p role="alert">{entries.error instanceof Error ? entries.error.message : "Organizer access required."}</p> : <>
      <p>{entries.data.total} saved registrations</p>
      {entries.data.rows.length === 0 && <p>No entries on this page.</p>}
      {entries.data.rows.map((entry) => <article key={entry.id} className="space-y-3 rounded-xl border border-border bg-card p-5">
        <h2 className="text-lg font-semibold">{entry.full_name}{entry.team_name ? ` · ${entry.team_name}` : ""}</h2><p className="break-all font-mono text-xs">{entry.registration_code}</p>
        <p className="break-all text-sm">{entry.email} · {entry.institution} · {entry.education}</p><p className="text-sm">{entry.track} · {entry.status}</p>
        <p className="text-sm">Leader: {entry.is_minor ? "Under 18" : "18 or older"}. Teammates: {JSON.stringify(entry.teammates)}</p>
        <p className="text-xs text-muted-foreground">Saved {new Date(entry.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST · Rules {entry.terms_version}</p>
        {entry.status === "Pending guardian verification" && <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (!mutation.isPending) mutation.mutate({ data: { id: entry.id, note: notes[entry.id] ?? "" } }); }}>
          <label className="block space-y-2 text-sm"><span>Guardian verification note for {entry.full_name}</span><Input required minLength={10} maxLength={500} value={notes[entry.id] ?? ""} onChange={(e) => setNotes({ ...notes, [entry.id]: e.target.value })} placeholder="Record when each minor’s guardian confirmed consent by email" /></label>
          <label className="flex gap-3 text-sm"><input required type="checkbox" />I verified guardian email consent for every participant under 18 in this entry.</label>
          <Button disabled={mutation.isPending} type="submit">Confirm guardian verification</Button>
        </form>}
        {entry.guardian_verified_at && <p className="text-sm">Guardian consent verified · {entry.guardian_verification_note}</p>}
      </article>)}
      {mutation.isError && <p role="alert">{mutation.error instanceof Error ? mutation.error.message : "Verification failed."}</p>}
      <div className="flex items-center gap-4"><Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous page</Button><span>Page {page + 1}</span><Button variant="outline" disabled={(page + 1) * 25 >= entries.data.total} onClick={() => setPage(page + 1)}>Next page</Button></div>
    </>}
  </section></PageShell>;
}