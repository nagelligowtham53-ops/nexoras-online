import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { PageShell, PageHeader } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { buildathonRegistrationSchema, educationLevels, registrationTracks, type RegistrationInput } from "@/lib/buildathon-registration";
import { getBuildathonRegistration, registerForBuildathon } from "@/lib/buildathon-registration.functions";
import { registrationClosed } from "@/lib/buildathon";

export const Route = createFileRoute("/competitions/ai-buildathon-2027_/register")({
  head: () => ({ meta: [
    { title: "Register for AI Buildathon 2027 | Nexoras" },
    { name: "description", content: "Free online registration for Nexoras AI Buildathon 2027. Enter individually or with a team of up to three by 8 January 2027 IST." },
    { property: "og:title", content: "Register for Nexoras AI Buildathon 2027" },
    { property: "og:description", content: "Free entry for Classes 9–12 and college students. Private registration with guardian verification for minors." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ], links: [{ rel: "canonical", href: "https://nexoras.online/competitions/ai-buildathon-2027/register" }] }),
  component: Registration,
});

function Registration() {
  const { user, loading } = useAuth();
  const queryClient = useQueryClient();
  const getEntry = useServerFn(getBuildathonRegistration);
  const saveEntry = useServerFn(registerForBuildathon);
  const key = ["buildathon-registration", user?.id];
  const entry = useQuery({ queryKey: key, queryFn: () => getEntry(), enabled: !!user });
  const mutation = useMutation({ mutationFn: saveEntry, onSuccess: (saved) => { queryClient.setQueryData(key, saved); } });
  const busy = useRef(false);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const timer = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(timer); }, []);
  const [education, setEducation] = useState<RegistrationInput["education"]>("College");
  const [track, setTrack] = useState<RegistrationInput["track"]>("AI App Building");
  const [age, setAge] = useState("");
  const [members, setMembers] = useState<RegistrationInput["teammates"]>([]);
  const [validationError, setValidationError] = useState("");
  const closed = now !== null && registrationClosed(now);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || mutation.isPending) return;
    const fields = new FormData(event.currentTarget);
    if (!age) { setValidationError("Select your age group."); return; }
    const parsed = buildathonRegistrationSchema.safeParse({ full_name: fields.get("full_name"), institution: fields.get("institution"), team_name: fields.get("team_name") ?? "", education, track, is_minor: age === "minor", teammates: members, terms_accepted: fields.get("terms") === "on", information_consent: fields.get("consent") === "on" });
    if (!parsed.success) { setValidationError(parsed.error.issues[0]?.message ?? "Check your entry."); return; }
    setValidationError(""); busy.current = true;
    try { await mutation.mutateAsync({ data: parsed.data }); } catch { /* mutation exposes safe error below */ } finally { busy.current = false; }
  }

  return <PageShell><PageHeader eyebrow="NEXORAS AI BUILDATHON 2027" title="Buildathon Registration" description="Free entry · Online · Register by 8 January 2027 IST" />
    <section className="mx-auto max-w-3xl space-y-6 px-4 py-10 lg:px-8">
      <Link to="/competitions/ai-buildathon-2027" className="text-sm text-primary underline">← Back to competition</Link>
      {loading || now === null ? <p role="status">Checking registration…</p> : !user ? <div className="rounded-2xl border border-border bg-card p-6"><h2 className="text-xl font-semibold">Sign in to register</h2><p className="mt-3 text-muted-foreground">Use your Nexoras account so only you and the organizer can access your entry. Your account email must be verified.</p><Button asChild className="mt-5"><Link to="/login" search={{ redirect: "/competitions/ai-buildathon-2027/register" }}>Sign in to register</Link></Button></div> : entry.isPending ? <p role="status">Loading your entry…</p> : entry.isError ? <div role="alert"><p>We couldn’t load your entry. Please retry before submitting.</p><Button onClick={() => entry.refetch()}>Retry loading entry</Button></div> : entry.data ? <div className="space-y-4 rounded-2xl border border-primary/30 bg-card p-6">
        <h2 className="text-2xl font-semibold">Your registration is saved</h2>
        <p className="break-all font-mono text-sm" data-testid="registration-code">{entry.data.registration_code}</p>
        <p><strong>Status:</strong> {entry.data.status}</p><p><strong>Track:</strong> {entry.data.track}</p>
        <p><strong>Participant:</strong> {entry.data.full_name}{entry.data.team_name ? ` · ${entry.data.team_name}` : ""}</p>
        <p className="text-sm text-muted-foreground">Your entry is stored privately. Your registration ID is a reference, not a password. Registration is separate from project submission.</p>
        {entry.data.status === "Pending guardian verification" && <div className="rounded-xl border border-border p-4"><h3 className="font-semibold">Guardian verification needed</h3><p className="mt-2 text-sm">Each participant under 18 must have their parent or guardian email <a href="mailto:nagelligowtham53@gmail.com" className="break-all text-primary underline">nagelligowtham53@gmail.com</a> with this registration ID, the participant’s name and confirmation of permission to participate. The organizer will verify consent before accepting the entry. Do not send identity documents, bank or payment details.</p></div>}
        <p className="text-sm">Corrections: contact <a className="break-all text-primary underline" href="mailto:nagelligowtham53@gmail.com">nagelligowtham53@gmail.com</a> from your registered account email and include your registration ID.</p>
        <p className="text-sm text-muted-foreground">Project submission deadline: 10 January 2027, 11:59 PM IST. Complete guardian verification, if required, before submitting.</p>
        <Button asChild><Link to="/competitions/ai-buildathon-2027/submit">Submit or view my project</Link></Button>
      </div> : closed ? <div role="status" className="rounded-2xl border border-border p-6"><h2 className="text-xl font-semibold">Registration closed</h2><p className="mt-3">The deadline was 8 January 2027 IST.</p></div> : <form onSubmit={submit} className="space-y-6 rounded-2xl border border-border bg-card p-6">
        <h2 className="text-xl font-semibold">Your entry</h2>
        <p className="text-sm text-muted-foreground">One entry per account. Enter individually or list up to two teammates. Obtain teammates’ permission before sharing their details. Any entry containing a participant under 18 stays pending guardian verification.</p>
        <label className="block space-y-2"><span>Full name</span><Input name="full_name" required minLength={2} maxLength={100} autoComplete="name" /></label>
        <label className="block space-y-2"><span>School or college</span><Input name="institution" required minLength={2} maxLength={160} /></label>
        <div className="space-y-2"><span id="education-label">Education level</span><Select value={education} onValueChange={(value) => setEducation(value as RegistrationInput["education"])}><SelectTrigger aria-labelledby="education-label"><SelectValue /></SelectTrigger><SelectContent>{educationLevels.map((level) => <SelectItem key={level} value={level}>{level}</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-2"><span id="age-label">Your age group</span><Select value={age} onValueChange={setAge}><SelectTrigger aria-labelledby="age-label"><SelectValue placeholder="Select your age group" /></SelectTrigger><SelectContent><SelectItem value="minor">Under 18</SelectItem><SelectItem value="adult">18 or older</SelectItem></SelectContent></Select></div>
        <div className="space-y-2"><span id="track-label">Competition track</span><Select value={track} onValueChange={(value) => setTrack(value as RegistrationInput["track"])}><SelectTrigger aria-labelledby="track-label"><SelectValue /></SelectTrigger><SelectContent>{registrationTracks.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></div>
        <fieldset className="space-y-4 border-t border-border pt-5"><legend className="font-semibold">Team (optional)</legend>
          {members.length > 0 && <label className="block space-y-2"><span>Team name</span><Input name="team_name" required minLength={2} maxLength={100} /></label>}
          {members.map((member, index) => <div key={index} className="space-y-3 rounded-xl border border-border p-4"><h3 className="font-semibold">Teammate {index + 1}</h3>
            <label className="block space-y-2"><span>Teammate {index + 1} full name</span><Input value={member.name} required minLength={2} maxLength={100} onChange={(e) => setMembers(members.map((m, i) => i === index ? { ...m, name: e.target.value } : m))} /></label>
            <Select value={member.education} onValueChange={(value) => setMembers(members.map((m, i) => i === index ? { ...m, education: value as RegistrationInput["education"] } : m))}><SelectTrigger aria-label={`Teammate ${index + 1} education level`}><SelectValue /></SelectTrigger><SelectContent>{educationLevels.map((level) => <SelectItem key={level} value={level}>{level}</SelectItem>)}</SelectContent></Select>
            <Select value={member.is_minor ? "minor" : "adult"} onValueChange={(value) => setMembers(members.map((m, i) => i === index ? { ...m, is_minor: value === "minor" } : m))}><SelectTrigger aria-label={`Teammate ${index + 1} age group`}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="minor">Under 18</SelectItem><SelectItem value="adult">18 or older</SelectItem></SelectContent></Select>
            <Button type="button" variant="outline" onClick={() => setMembers(members.filter((_, i) => i !== index))}>Remove teammate {index + 1}</Button>
          </div>)}
          <Button type="button" variant="outline" disabled={members.length >= 2 || mutation.isPending} onClick={() => setMembers([...members, { name: "", education: "Class 12", is_minor: true }])}>Add teammate</Button>
        </fieldset>
        <div className="space-y-4 border-t border-border pt-5">
          <p className="text-sm">Read the <Link to="/competitions/ai-buildathon-2027/rules" className="text-primary underline" target="_blank">registration rules (version 2027-registration-v1)</Link>. Entry is free. Gift-card values remain to be announced; registration does not guarantee a reward.</p>
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="terms" required className="mt-1" /><span>I accept the registration rules, confirm that all listed participants are eligible, and have permission to register my teammates.</span></label>
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="consent" required className="mt-1" /><span>I consent to the organizer privately processing these details for registration and eligibility checks. This does not grant public display permission.</span></label>
        </div>
        {(validationError || mutation.isError) && <p role="alert" className="text-destructive">{validationError || (mutation.error instanceof Error ? mutation.error.message : "Your entry could not be saved. Please retry.")}</p>}
        <Button type="submit" disabled={mutation.isPending || closed}>{mutation.isPending ? "Saving registration…" : "Register for free"}</Button>
      </form>}
    </section>
  </PageShell>;
}