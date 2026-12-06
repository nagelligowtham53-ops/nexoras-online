import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { saveStudentProfile } from "@/lib/student.functions";
import { studentProfileSchema, splitStudentList, type StudentProfileInput } from "@/lib/student-schema";

export function StudentProfileForm({ initial, onSaved }: { initial: StudentProfileInput; onSaved?: () => void }) {
  const [form, setForm] = useState(initial);
  const [lists, setLists] = useState({ subjects: initial.subjects.join(", "), career_interests: initial.career_interests.join(", "), skills: initial.skills.join(", ") });
  const [saving, setSaving] = useState(false);
  const save = useServerFn(saveStudentProfile);
  const queries = useQueryClient();
  const fields = [
    ["full_name", "Display name"], ["education_level", "Education level"], ["institution", "Institution (optional)"], ["course", "Course or stream"], ["academic_year", "Academic year"], ["preferred_language", "Preferred learning language"],
  ] as const;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    const parsed = studentProfileSchema.safeParse({ ...form, subjects: splitStudentList(lists.subjects), career_interests: splitStudentList(lists.career_interests), skills: splitStudentList(lists.skills) });
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Check your profile details."); return; }
    setSaving(true);
    try {
      await save({ data: parsed.data });
      await queries.invalidateQueries({ queryKey: ["student-workspace"] });
      toast.success("Profile saved");
      onSaved?.();
    } catch { toast.error("Your profile could not be saved. Please retry."); }
    finally { setSaving(false); }
  }

  return <form onSubmit={submit} className="space-y-5">
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map(([key, label]) => <label key={key} className="space-y-2 text-sm"><span className="font-medium">{label}</span><Input value={form[key]} required={key === "full_name"} maxLength={key === "institution" ? 200 : key === "full_name" ? 80 : key === "academic_year" || key === "preferred_language" ? 60 : 100} onChange={e => setForm({ ...form, [key]: e.target.value })} /></label>)}
      <label className="space-y-2 text-sm"><span className="font-medium">Learning experience</span><Select value={form.experience_level} onValueChange={v => { if (v === "beginner" || v === "intermediate" || v === "advanced") setForm({ ...form, experience_level: v }); }}><SelectTrigger aria-label="Learning experience"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="beginner">Beginner</SelectItem><SelectItem value="intermediate">Intermediate</SelectItem><SelectItem value="advanced">Advanced</SelectItem></SelectContent></Select></label>
      <label className="space-y-2 text-sm"><span className="font-medium">Daily study time (minutes)</span><Input type="number" min={0} max={1440} required value={form.study_minutes} onChange={e => setForm({ ...form, study_minutes: Number(e.target.value) })} /></label>
      {([ ["subjects", "Subjects of interest"], ["career_interests", "Career interests"], ["skills", "Current skills"] ] as const).map(([key, label]) => <label key={key} className="space-y-2 text-sm"><span className="font-medium">{label}</span><Input value={lists[key]} placeholder="Separate with commas" onChange={e => setLists({ ...lists, [key]: e.target.value })} /></label>)}
    </div>
    <label className="block space-y-2 text-sm"><span className="font-medium">Long-term goal</span><Textarea value={form.long_term_goal} rows={3} maxLength={2000} onChange={e => setForm({ ...form, long_term_goal: e.target.value })} /></label>
    <Button type="submit" disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {saving ? "Saving…" : "Save profile"}</Button>
  </form>;
}