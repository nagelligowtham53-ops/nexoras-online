import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { LockKeyhole, LogOut, Loader2, UserRound } from "lucide-react";
import { PageShell, PageHeader } from "@/components/PageShell";
import { RequireAuth } from "@/components/RequireAuth";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [ { title: "Account Settings — Nexoras" }, { name: "description", content: "Manage your Nexoras account security and student preferences." }, { property: "og:title", content: "Account Settings — Nexoras" }, { property: "og:description", content: "Private account settings and password recovery for Nexoras students." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }),
  component: () => <RequireAuth><Settings /></RequireAuth>,
});

function Settings() {
  const { user, resetPassword, signOut } = useAuth();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();
  return <PageShell><PageHeader title="Account settings" /><div className="mx-auto max-w-3xl space-y-8 px-4 py-10 lg:px-8">
    <section className="border-b border-border pb-8"><h2 className="font-display text-xl font-semibold">Student profile</h2><p className="mt-2 break-all text-sm text-muted-foreground">{user?.email}</p><Button asChild variant="outline" className="mt-4"><Link to="/profile"><UserRound className="h-4 w-4" /> Edit learning preferences</Link></Button></section>
    <section className="border-b border-border pb-8"><h2 className="font-display text-xl font-semibold">Account security</h2><Button className="mt-4" variant="outline" disabled={sending || sent || !user?.email} onClick={async () => { if (!user?.email || sending) return; setSending(true); try { await resetPassword(user.email); setSent(true); toast.success("Password reset email sent"); } catch { toast.error("The email could not be sent. Please retry later."); } finally { setSending(false); } }}>{sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <LockKeyhole className="h-4 w-4" />}{sent ? "Reset email sent" : "Send password reset email"}</Button><div><Button variant="ghost" className="mt-3" onClick={async () => { await signOut(); await navigate({ to: "/login", replace: true }); }}><LogOut className="h-4 w-4" /> Sign out of this browser</Button></div></section>
    <section><h2 className="font-display text-xl font-semibold">Access</h2><p className="mt-2 text-sm text-muted-foreground">Nexoras is free. No paid subscription is required.</p><Button asChild variant="ghost" className="mt-3"><Link to="/privacy">Privacy policy</Link></Button></section>
  </div></PageShell>;
}