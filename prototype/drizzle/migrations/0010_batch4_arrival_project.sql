CREATE TABLE public.arrival_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  listing_id uuid NOT NULL,
  arrival_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.arrival_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.arrival_projects(id) ON DELETE CASCADE,
  section text NOT NULL,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  due_date date,
  done boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX arrival_tasks_project_idx ON public.arrival_tasks(project_id);
GRANT SELECT, DELETE ON public.arrival_projects TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.arrival_tasks TO authenticated;
GRANT ALL ON public.arrival_projects TO service_role;
GRANT ALL ON public.arrival_tasks TO service_role;
ALTER TABLE public.arrival_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arrival_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own projects read" ON public.arrival_projects FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own projects delete" ON public.arrival_projects FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own tasks" ON public.arrival_tasks FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.arrival_projects p WHERE p.id = project_id AND p.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.arrival_projects p WHERE p.id = project_id AND p.user_id = auth.uid()));