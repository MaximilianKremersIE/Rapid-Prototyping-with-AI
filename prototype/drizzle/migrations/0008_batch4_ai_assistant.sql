CREATE TABLE public.agent_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  listing_id uuid NOT NULL,
  summary text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  UNIQUE (user_id, listing_id)
);
CREATE TABLE public.agent_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL REFERENCES public.agent_threads(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user','assistant')),
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX agent_messages_thread_idx ON public.agent_messages(thread_id, created_at);
CREATE INDEX agent_threads_expires_idx ON public.agent_threads(expires_at);
CREATE TABLE public.agent_usage (
  user_id uuid NOT NULL,
  day date NOT NULL,
  count integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);
GRANT SELECT ON public.agent_threads TO authenticated;
GRANT SELECT ON public.agent_messages TO authenticated;
GRANT SELECT ON public.agent_usage TO authenticated;
GRANT ALL ON public.agent_threads TO service_role;
GRANT ALL ON public.agent_messages TO service_role;
GRANT ALL ON public.agent_usage TO service_role;
ALTER TABLE public.agent_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own threads" ON public.agent_threads FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own messages" ON public.agent_messages FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.agent_threads t WHERE t.id = thread_id AND t.user_id = auth.uid()));
CREATE POLICY "own usage" ON public.agent_usage FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE OR REPLACE FUNCTION public.bump_agent_usage(_user uuid, _day date) RETURNS integer
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO public.agent_usage(user_id, day, count) VALUES (_user, _day, 1)
  ON CONFLICT (user_id, day) DO UPDATE SET count = public.agent_usage.count + 1
  RETURNING count;
$$;
REVOKE ALL ON FUNCTION public.bump_agent_usage(uuid, date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bump_agent_usage(uuid, date) TO service_role;