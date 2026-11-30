CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

CREATE TABLE public.sync_settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  cron_token text NOT NULL DEFAULT encode(extensions.gen_random_bytes(24), 'hex')
);
GRANT ALL ON public.sync_settings TO service_role;
ALTER TABLE public.sync_settings ENABLE ROW LEVEL SECURITY;
INSERT INTO public.sync_settings (id) VALUES (1);