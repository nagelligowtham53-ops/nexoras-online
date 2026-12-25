CREATE TABLE public.buildathon_registrations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 registration_code text NOT NULL UNIQUE DEFAULT ('NXB27-' || upper(replace(gen_random_uuid()::text,'-',''))),
 user_id uuid NOT NULL UNIQUE,
 full_name text NOT NULL CHECK (length(full_name) BETWEEN 2 AND 100),
 email text NOT NULL CHECK (length(email) <= 254),
 institution text NOT NULL CHECK (length(institution) BETWEEN 2 AND 160),
 education text NOT NULL CHECK (education IN ('Class 9','Class 10','Class 11','Class 12','College')),
 track text NOT NULL CHECK (track IN ('AI App Building','AI Website Creation','AI Coding Challenge')),
 is_minor boolean NOT NULL,
 team_name text NOT NULL DEFAULT '' CHECK (length(team_name) <= 100),
 teammates jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(teammates)='array' AND jsonb_array_length(teammates)<=2),
 terms_version text NOT NULL CHECK (terms_version='2027-registration-v1'),
 terms_accepted boolean NOT NULL CHECK (terms_accepted),
 information_consent boolean NOT NULL CHECK (information_consent),
 status text NOT NULL CHECK (status IN ('Registered','Pending guardian verification')),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.buildathon_registrations TO authenticated;
GRANT ALL ON public.buildathon_registrations TO service_role;
ALTER TABLE public.buildathon_registrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants read own registration" ON public.buildathon_registrations FOR SELECT TO authenticated USING (auth.uid()=user_id);
CREATE POLICY "Organizers read registrations" ON public.buildathon_registrations FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE INDEX buildathon_registrations_created_idx ON public.buildathon_registrations(created_at DESC,id);
CREATE FUNCTION public.validate_buildathon_registration() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE member jsonb; has_minor boolean;
BEGIN
 IF now() >= '2027-01-09T00:00:00+05:30'::timestamptz THEN RAISE EXCEPTION 'Registration closed'; END IF;
 has_minor := NEW.is_minor;
 FOR member IN SELECT value FROM jsonb_array_elements(NEW.teammates) LOOP
  IF jsonb_typeof(member) <> 'object' OR coalesce(length(member->>'name'),0) NOT BETWEEN 2 AND 100 OR coalesce(member->>'education','') NOT IN ('Class 9','Class 10','Class 11','Class 12','College') OR jsonb_typeof(member->'is_minor') IS DISTINCT FROM 'boolean' THEN RAISE EXCEPTION 'Invalid team member'; END IF;
  has_minor := has_minor OR (member->>'is_minor')::boolean;
 END LOOP;
 IF jsonb_array_length(NEW.teammates)>0 AND length(NEW.team_name)<2 THEN RAISE EXCEPTION 'Team name required'; END IF;
 NEW.status := CASE WHEN has_minor THEN 'Pending guardian verification' ELSE 'Registered' END;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.validate_buildathon_registration() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER validate_buildathon_registration BEFORE INSERT ON public.buildathon_registrations FOR EACH ROW EXECUTE FUNCTION public.validate_buildathon_registration();