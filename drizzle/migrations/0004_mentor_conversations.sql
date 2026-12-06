CREATE TABLE public.mentor_conversations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 title text NOT NULL DEFAULT 'New conversation' CHECK (char_length(title) BETWEEN 1 AND 120),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(id,user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mentor_conversations TO authenticated;
GRANT ALL ON public.mentor_conversations TO service_role;
ALTER TABLE public.mentor_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students own mentor conversations" ON public.mentor_conversations FOR ALL TO authenticated USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id);
CREATE INDEX mentor_conversations_user_updated ON public.mentor_conversations(user_id,updated_at DESC);
CREATE TRIGGER mentor_conversations_updated BEFORE UPDATE ON public.mentor_conversations FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TABLE public.mentor_messages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), conversation_id uuid NOT NULL, user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 role text NOT NULL CHECK (role IN ('user','assistant')), content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 250000),
 created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY (conversation_id,user_id) REFERENCES public.mentor_conversations(id,user_id) ON DELETE CASCADE
);
GRANT SELECT, INSERT, DELETE ON public.mentor_messages TO authenticated;
GRANT ALL ON public.mentor_messages TO service_role;
ALTER TABLE public.mentor_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read own mentor messages" ON public.mentor_messages FOR SELECT TO authenticated USING (auth.uid()=user_id);
CREATE POLICY "Students save own mentor messages" ON public.mentor_messages FOR INSERT TO authenticated WITH CHECK (auth.uid()=user_id);
CREATE POLICY "Students delete own mentor messages" ON public.mentor_messages FOR DELETE TO authenticated USING (auth.uid()=user_id);
CREATE INDEX mentor_messages_conversation_created ON public.mentor_messages(conversation_id,created_at,id);