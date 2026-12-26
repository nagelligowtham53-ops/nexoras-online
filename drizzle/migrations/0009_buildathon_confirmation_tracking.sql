ALTER TABLE public.buildathon_submissions ADD COLUMN email_attempted_at timestamptz, ADD COLUMN email_sent_at timestamptz, ADD COLUMN email_message_id text;
ALTER TABLE public.buildathon_submissions ALTER COLUMN email_status SET DEFAULT 'Pending';
CREATE INDEX buildathon_email_message ON public.buildathon_submissions(email_message_id) WHERE email_message_id IS NOT NULL;
CREATE FUNCTION public.claim_buildathon_confirmation(p_id uuid) RETURNS public.buildathon_submissions LANGUAGE plpgsql SET search_path=public AS $$
DECLARE s public.buildathon_submissions;
BEGIN
 SELECT * INTO s FROM public.buildathon_submissions WHERE id=p_id FOR UPDATE;
 IF s.id IS NULL OR s.status='Draft' OR s.submitted_at IS NULL OR s.email_sent_at IS NOT NULL OR s.email_status IN ('Recipient suppressed','Email delivery failed (bounced)','Email delivery failed (complaint)','Recipient unsubscribed') THEN RETURN NULL; END IF;
 IF s.email_status='Sending' AND s.email_attempted_at > clock_timestamp()-interval '2 minutes' THEN RETURN NULL; END IF;
 UPDATE public.buildathon_submissions SET email_status='Sending',email_attempted_at=clock_timestamp() WHERE id=p_id RETURNING * INTO s;
 RETURN s;
END $$;
REVOKE ALL ON FUNCTION public.claim_buildathon_confirmation(uuid) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_buildathon_confirmation(uuid) TO service_role;