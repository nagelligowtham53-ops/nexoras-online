CREATE SEQUENCE public.buildathon_submission_number;
CREATE TABLE public.buildathon_submissions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 submission_code text NOT NULL UNIQUE DEFAULT ('NXT-SUB-2027-' || lpad(nextval('public.buildathon_submission_number')::text,6,'0')),
 registration_id uuid NOT NULL UNIQUE REFERENCES public.buildathon_registrations(id),
 user_id uuid NOT NULL REFERENCES public.profiles(id),
 project jsonb NOT NULL,
 status text NOT NULL DEFAULT 'Draft' CHECK(status IN ('Draft','Submitted','Approved','Rejected','Corrections requested')),
 version integer NOT NULL DEFAULT 1,
 submitted_at timestamptz,
 review_note text NOT NULL DEFAULT '',
 email_status text NOT NULL DEFAULT 'Not configured',
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX buildathon_submissions_user_created ON public.buildathon_submissions(user_id,created_at DESC);
CREATE INDEX buildathon_submissions_created ON public.buildathon_submissions(created_at DESC,id);
GRANT SELECT ON public.buildathon_submissions TO authenticated;
GRANT ALL ON public.buildathon_submissions TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.buildathon_submission_number TO service_role;
ALTER TABLE public.buildathon_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Private project reads" ON public.buildathon_submissions FOR SELECT TO authenticated USING (user_id=(select auth.uid()) OR (select public.has_role((select auth.uid()),'admin')));
CREATE TABLE public.buildathon_submission_reviews (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), submission_id uuid NOT NULL REFERENCES public.buildathon_submissions(id), reviewer_id uuid NOT NULL REFERENCES public.profiles(id), status text NOT NULL CHECK(status IN ('Approved','Rejected','Corrections requested')), note text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX buildathon_reviews_submission ON public.buildathon_submission_reviews(submission_id,created_at DESC);
CREATE INDEX buildathon_reviews_reviewer ON public.buildathon_submission_reviews(reviewer_id);
GRANT SELECT ON public.buildathon_submission_reviews TO authenticated;
GRANT ALL ON public.buildathon_submission_reviews TO service_role;
ALTER TABLE public.buildathon_submission_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Private review reads" ON public.buildathon_submission_reviews FOR SELECT TO authenticated USING (submission_id IN (SELECT id FROM public.buildathon_submissions));
CREATE FUNCTION public.validate_buildathon_submission() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE r public.buildathon_registrations; k text; minlen integer;
BEGIN
 SELECT * INTO r FROM public.buildathon_registrations WHERE id=NEW.registration_id;
 IF r.id IS NULL OR r.user_id<>NEW.user_id OR r.status<>'Registered' THEN RAISE EXCEPTION 'Eligible registration required'; END IF;
 IF TG_OP='UPDATE' THEN
  IF NEW.registration_id<>OLD.registration_id OR NEW.user_id<>OLD.user_id OR NEW.submission_code<>OLD.submission_code THEN RAISE EXCEPTION 'Immutable project identity'; END IF;
 END IF;
 IF TG_OP='INSERT' OR NEW.project IS DISTINCT FROM OLD.project OR (NEW.status='Submitted' AND OLD.status IS DISTINCT FROM 'Submitted') THEN
  IF clock_timestamp()>='2027-01-10 23:59:00+05:30'::timestamptz THEN RAISE EXCEPTION 'Submission deadline passed'; END IF;
 END IF;
 IF jsonb_typeof(NEW.project)<>'object' THEN RAISE EXCEPTION 'Invalid project'; END IF;
 FOREACH k IN ARRAY ARRAY['title','description','problem','solution','technologies','ai_tools','contribution','demo_url'] LOOP
  minlen:=CASE WHEN k='title' THEN 3 WHEN k IN ('description','problem','solution','contribution') THEN 30 ELSE 2 END;
  IF jsonb_typeof(NEW.project->k) IS DISTINCT FROM 'string' OR length(trim(NEW.project->>k))<minlen OR length(NEW.project->>k)>6000 THEN RAISE EXCEPTION 'Invalid project field: %',k; END IF;
 END LOOP;
 IF NEW.project->>'originality' IS DISTINCT FROM 'true' OR NEW.project->>'ai_disclosure' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'Declarations required'; END IF;
 IF jsonb_typeof(NEW.project->'screenshots') IS DISTINCT FROM 'array' OR jsonb_array_length(NEW.project->'screenshots') NOT BETWEEN 1 AND 5 THEN RAISE EXCEPTION 'One to five screenshots required'; END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements_text(NEW.project->'screenshots') p WHERE p NOT LIKE NEW.user_id::text || '/%') THEN RAISE EXCEPTION 'Invalid screenshot owner'; END IF;
 IF (NEW.project->>'demo_seconds')::integer NOT BETWEEN 120 AND 180 THEN RAISE EXCEPTION 'Demo must be two to three minutes'; END IF;
 NEW.updated_at:=clock_timestamp(); RETURN NEW;
END $$;
CREATE TRIGGER validate_buildathon_submission BEFORE INSERT OR UPDATE ON public.buildathon_submissions FOR EACH ROW EXECUTE FUNCTION public.validate_buildathon_submission();
CREATE FUNCTION public.save_buildathon_submission(p_user_id uuid,p_project jsonb,p_final boolean,p_version integer) RETURNS public.buildathon_submissions LANGUAGE plpgsql SET search_path=public AS $$
DECLARE r public.buildathon_registrations; s public.buildathon_submissions;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user_id::text,0));
 SELECT * INTO r FROM public.buildathon_registrations WHERE user_id=p_user_id;
 IF r.id IS NULL OR r.status<>'Registered' THEN RAISE EXCEPTION 'Eligible registration required'; END IF;
 SELECT * INTO s FROM public.buildathon_submissions WHERE registration_id=r.id FOR UPDATE;
 IF s.id IS NOT NULL AND s.project=p_project AND s.status='Submitted' AND p_final THEN RETURN s; END IF;
 IF clock_timestamp()>='2027-01-10 23:59:00+05:30'::timestamptz THEN RAISE EXCEPTION 'Submission deadline passed'; END IF;
 IF s.id IS NULL THEN
  IF p_version<>0 THEN RAISE EXCEPTION 'Version conflict'; END IF;
  INSERT INTO public.buildathon_submissions(registration_id,user_id,project,status,submitted_at) VALUES(r.id,p_user_id,p_project,CASE WHEN p_final THEN 'Submitted' ELSE 'Draft' END,CASE WHEN p_final THEN clock_timestamp() ELSE NULL END) RETURNING * INTO s;
 ELSE
  IF s.version<>p_version THEN RAISE EXCEPTION 'Version conflict'; END IF;
  IF s.status IN ('Approved','Rejected') THEN RAISE EXCEPTION 'Reviewed submission locked'; END IF;
  UPDATE public.buildathon_submissions SET project=p_project,status=CASE WHEN p_final THEN 'Submitted' ELSE 'Draft' END,version=version+1,submitted_at=CASE WHEN p_final THEN clock_timestamp() ELSE NULL END WHERE id=s.id RETURNING * INTO s;
 END IF;
 RETURN s;
END $$;
REVOKE ALL ON FUNCTION public.save_buildathon_submission(uuid,jsonb,boolean,integer) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.save_buildathon_submission(uuid,jsonb,boolean,integer) TO service_role;
CREATE FUNCTION public.review_buildathon_submission(p_id uuid,p_reviewer uuid,p_status text,p_note text,p_version integer) RETURNS void LANGUAGE plpgsql SET search_path=public AS $$
DECLARE s public.buildathon_submissions;
BEGIN
 IF NOT public.has_role(p_reviewer,'admin') THEN RAISE EXCEPTION 'Organizer access required'; END IF;
 IF p_status NOT IN ('Approved','Rejected','Corrections requested') OR length(trim(p_note)) NOT BETWEEN 10 AND 1000 THEN RAISE EXCEPTION 'Invalid review'; END IF;
 SELECT * INTO s FROM public.buildathon_submissions WHERE id=p_id FOR UPDATE;
 IF s.id IS NULL OR s.status='Draft' OR s.version<>p_version THEN RAISE EXCEPTION 'Refresh submission before review'; END IF;
 UPDATE public.buildathon_submissions SET status=p_status,review_note=p_note,version=version+1 WHERE id=p_id;
 INSERT INTO public.buildathon_submission_reviews(submission_id,reviewer_id,status,note) VALUES(p_id,p_reviewer,p_status,p_note);
END $$;
REVOKE ALL ON FUNCTION public.review_buildathon_submission(uuid,uuid,text,text,integer) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.review_buildathon_submission(uuid,uuid,text,text,integer) TO service_role;
CREATE POLICY "Private Buildathon screenshots" ON storage.objects FOR SELECT TO authenticated USING (bucket_id='buildathon-screenshots' AND ((storage.foldername(name))[1]=(select auth.uid())::text OR (select public.has_role((select auth.uid()),'admin'))));