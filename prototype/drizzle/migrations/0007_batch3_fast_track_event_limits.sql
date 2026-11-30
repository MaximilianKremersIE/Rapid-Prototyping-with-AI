ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS fast_track_started_at timestamptz;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS ip_hash text;
CREATE INDEX IF NOT EXISTS events_ip_hash_created_idx ON public.events (ip_hash, created_at) WHERE ip_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS events_user_created_idx ON public.events (user_id, created_at) WHERE user_id IS NOT NULL;