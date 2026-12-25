ALTER TABLE public.buildathon_registrations ADD COLUMN guardian_verified_by uuid, ADD COLUMN guardian_verified_at timestamptz, ADD COLUMN guardian_verification_note text CHECK (length(guardian_verification_note) <= 500);
CREATE INDEX buildathon_guardian_verifier_idx ON public.buildathon_registrations(guardian_verified_by);
DROP POLICY "Participants read own registration" ON public.buildathon_registrations;
DROP POLICY "Organizers read registrations" ON public.buildathon_registrations;
CREATE POLICY "Private participant and organizer reads" ON public.buildathon_registrations FOR SELECT TO authenticated USING (user_id=(select auth.uid()) OR (select public.has_role((select auth.uid()),'admin')));