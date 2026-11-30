-- 1. Profiles: plan lock + privacy fields
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS plan_source text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS privacy_ack_at timestamptz;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS privacy_version text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS consent_ai_notes_at timestamptz;
COMMENT ON COLUMN public.profiles.consent_data_at IS 'DEPRECATED: replaced by privacy_ack_at (legal basis is contract, not consent)';

CREATE OR REPLACE FUNCTION public.guard_profile_plan()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.plan := 'free';
      NEW.plan_source := NULL;
    ELSIF NEW.plan IS DISTINCT FROM OLD.plan OR NEW.plan_source IS DISTINCT FROM OLD.plan_source THEN
      RAISE EXCEPTION 'plan can only be changed by the server' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS profiles_guard_plan ON public.profiles;
CREATE TRIGGER profiles_guard_plan BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_plan();

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE m jsonb := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
BEGIN
  INSERT INTO public.profiles (user_id, first_name, preferred_language, privacy_ack_at, privacy_version, consent_email_reminders, consent_email_reminders_at)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(m->>'first_name',''), split_part(COALESCE(m->>'full_name', m->>'name', ''), ' ', 1), ''),
    CASE WHEN m->>'lang' = 'es' THEN 'es' ELSE 'en' END,
    CASE WHEN (m->>'privacy_ack') = 'true' THEN now() END,
    CASE WHEN (m->>'privacy_ack') = 'true' THEN NULLIF(m->>'privacy_version','') END,
    COALESCE((m->>'consent_email') = 'true', false),
    CASE WHEN (m->>'consent_email') = 'true' THEN now() END
  ) ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END $function$;

-- 3. listing_views: server-only writes
REVOKE INSERT, UPDATE, DELETE ON public.listing_views FROM authenticated, anon;
DROP POLICY IF EXISTS "Own views" ON public.listing_views;
CREATE POLICY "Own views read" ON public.listing_views FOR SELECT TO authenticated USING (auth.uid() = user_id);
GRANT ALL ON public.listing_views TO service_role;

-- listings: server-only reads
DROP POLICY IF EXISTS "Anyone can read active listings" ON public.listings;
REVOKE ALL ON public.listings FROM anon, authenticated;
GRANT ALL ON public.listings TO service_role;

-- 4 + 2. rate-limit attempts (admin passcode, demo code)
CREATE TABLE public.auth_attempts (
  id bigserial PRIMARY KEY,
  kind text NOT NULL,
  subject text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.auth_attempts TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.auth_attempts_id_seq TO service_role;
ALTER TABLE public.auth_attempts ENABLE ROW LEVEL SECURITY;
CREATE INDEX auth_attempts_lookup ON public.auth_attempts (kind, subject, created_at DESC);

-- 6. events
CREATE TABLE public.events (
  id bigserial PRIMARY KEY,
  user_id uuid,
  name text NOT NULL,
  props jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.events TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.events_id_seq TO service_role;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
CREATE INDEX events_name_created ON public.events (name, created_at DESC);